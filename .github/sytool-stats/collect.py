"""스영툴 사용 기록 수집기 (GitHub Actions 가 1시간마다 실행)

1) GoatCounter 내보내기(export) API 로 지난번 이후 새 기록을 받는다
2) 한 줄 한 줄을 정해진 칸으로 풀어 raw/YYYY-MM.csv 에 덧붙인다 (원본 보관 → 나중에 어떤 분석이든 다시 할 수 있게)
3) raw 전체로 대시보드용 summary.json 을 새로 만든다

필요한 것: 환경변수 GOATCOUNTER_TOKEN (GoatCounter API 토큰: 통계 읽기 + 내보내기 권한)
실행: python collect.py <데이터 폴더>
"""
import csv
import gzip
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone

SITE = "https://moneyweekly.goatcounter.com"
KST = timezone(timedelta(hours=9))
TOOL_NAMES = {"0": "스영툴 첫 화면", "1": "보장 제안서", "2": "돈되는 정보", "3": "간병인보험 제안서", "4": "수수료 계산기",
              "5": "미팅 장소 추천", "6": "운전자보험 제안서", "7": "수술비 제안서", "8": "모임 코스 짜기"}
# 원본 보관 칸 (순서 고정 — 바꾸지 말고 필요하면 뒤에만 덧붙일 것)
COLUMNS = ["time_kst", "date", "hour", "weekday", "kind", "tool", "role", "lang", "act", "label",
           "path", "title", "session", "first_visit", "browser", "system", "screen", "location", "referrer"]
WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"]


def api(method, path, body=None, raw=False):
    req = urllib.request.Request(SITE + "/api/v0" + path, method=method,
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Authorization": "Bearer " + os.environ["GOATCOUNTER_TOKEN"],
                                          "Content-Type": "application/json"})
    for attempt in range(6):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
                return data if raw else json.loads(data or b"{}")
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 5:  # 너무 자주 부르면 잠깐 쉬었다가
                time.sleep(int(e.headers.get("X-Rate-Limit-Reset", "5")) + 1)
                continue
            body = " ".join(e.read()[:400].decode("utf-8", "replace").split())
            raise SystemExit(f"::error::GoatCounter API 오류 {e.code} {method} {path}: {body}")


def classify(path, event):
    """path → (kind, tool, role, lang, act, label). 규칙은 track/sytrack.js 머리말과 같다"""
    if event and path.startswith("sy") and path.count("/") >= 4:
        tool, role, lang, act, label = path.split("/", 4)
        if tool[2:].isdigit():
            return ("open" if act == "open" else "action"), tool[2:], role, lang, act, label
    if event and path.startswith("sytool-click-"):
        n = path.rsplit("-", 1)[-1]
        return "hub_click", "0", "fc", "", "card", n + " " + TOOL_NAMES.get(n, "")
    if event and path.startswith("sytool-lang-"):
        return "hub_lang", "0", "fc", path.rsplit("-", 1)[-1], "lang", path.rsplit("-", 1)[-1]
    if event:
        return "other_event", "", "", "", "", path
    p = path.split("?")[0]
    if p in ("/card-news/", "/card-news/index.html"):
        return "pageview", "0", "fc", "", "visit", "스영툴 첫 화면"
    return "pageview", "", "", "", "visit", p


def to_row(rec):
    path, title, event = rec["Path"], rec.get("Title", ""), str(rec.get("Event", "")).lower() in ("true", "1")
    when = datetime.fromisoformat(rec["Date"].replace("Z", "+00:00")).astimezone(KST)
    kind, tool, role, lang, act, label = classify(path, event)
    return {"time_kst": when.strftime("%Y-%m-%d %H:%M:%S"), "date": when.strftime("%Y-%m-%d"),
            "hour": when.hour, "weekday": WEEKDAYS[when.weekday()], "kind": kind, "tool": tool, "role": role,
            "lang": lang, "act": act, "label": label, "path": path, "title": title, "session": rec.get("Session", ""),
            "first_visit": rec.get("FirstVisit", ""), "browser": rec.get("Browser", ""), "system": rec.get("System", ""),
            "screen": rec.get("Screen size", ""), "location": rec.get("Location", ""), "referrer": rec.get("Referrer", "")}


def fetch_new(state):
    start = state.get("last_hit_id", 0) + 1
    job = api("POST", "/export", {"format": "csv", "start_from_hit_id": start})
    for _ in range(60):
        info = api("GET", f"/export/{job['id']}")
        if info.get("finished_at"):
            break
        time.sleep(5)
    else:
        raise SystemExit("내보내기가 5분 안에 끝나지 않음")
    print("::notice::내보내기 결과: " + json.dumps({k: info.get(k) for k in ("id", "start_from_hit_id", "last_hit_id", "num_rows", "size", "error", "finished_at")}), flush=True)
    if info.get("error"):
        raise SystemExit("::error::내보내기 오류: " + str(info["error"]))
    last = int(info.get("last_hit_id") or state.get("last_hit_id", 0))
    if not info.get("num_rows"):
        return [], last
    blob = api("GET", f"/export/{job['id']}/download", raw=True)
    text = gzip.decompress(blob).decode("utf-8") if blob[:2] == b"\x1f\x8b" else blob.decode("utf-8")
    reader = csv.reader(io.StringIO(text))
    header = next(reader)
    header[0] = re.sub(r"^\d+,?", "", header[0]) or "Path"  # 첫 칸 앞에 붙은 형식 번호(예: 2Path) 떼기
    print("::notice::내보내기 칸: " + ",".join(header), flush=True)
    rows = []
    for vals in reader:
        rec = dict(zip(header, vals))
        if not rec.get("Path") or (rec.get("Bot") or "0") not in ("0", ""):
            continue  # 빈 줄·로봇 방문 제외
        rows.append(to_row(rec))
    return rows, last


def append_raw(folder, rows):
    by_month = defaultdict(list)
    for r in rows:
        by_month[r["date"][:7]].append(r)
    for month, items in by_month.items():
        path = os.path.join(folder, "raw", month + ".csv")
        os.makedirs(os.path.dirname(path), exist_ok=True)
        new = not os.path.exists(path)
        with open(path, "a", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, fieldnames=COLUMNS, extrasaction="ignore")
            if new:
                w.writeheader()
            w.writerows(items)


def load_raw(folder):
    rows = []
    raw = os.path.join(folder, "raw")
    for name in sorted(os.listdir(raw)) if os.path.isdir(raw) else []:
        with open(os.path.join(raw, name), encoding="utf-8") as f:
            rows.extend(csv.DictReader(f))
    return rows


def summarize(rows):
    days = defaultdict(Counter)
    hours, weekdays, months, langs, roles, hub_cards = Counter(), Counter(), Counter(), Counter(), Counter(), Counter()
    tools = {k: {"opens": 0, "actions": 0, "roles": Counter(), "acts": Counter(), "top": Counter(), "days": Counter(), "people": set()}
             for k in TOOL_NAMES}
    people = set()
    for r in rows:
        k, t, d = r["kind"], r["tool"], r["date"]
        if k == "pageview" and t == "0":
            days[d]["hub_visits"] += 1
            if r["session"]:
                people.add(r["session"])
            continue
        if k == "hub_click":
            hub_cards[r["label"]] += 1
            days[d]["hub_clicks"] += 1
            continue
        if k not in ("open", "action") or t not in tools:
            continue
        T = tools[t]
        if r["session"]:
            T["people"].add(r["session"])
            people.add(r["session"])
        if k == "open":
            T["opens"] += 1
            days[d]["opens"] += 1
        else:
            T["actions"] += 1
            T["acts"][r["act"]] += 1
            T["top"][(r["role"], r["act"], r["label"])] += 1
            days[d]["actions"] += 1
            hours[int(r["hour"])] += 1
            weekdays[r["weekday"]] += 1
            months[d[:7]] += 1
        T["roles"][r["role"]] += 1
        T["days"][d] += 1
        roles[r["role"]] += 1
        if r["lang"]:
            langs[r["lang"]] += 1
    all_days = sorted(days)
    return {
        "updated": datetime.now(KST).strftime("%Y-%m-%d %H:%M"),
        "since": all_days[0] if all_days else None,
        "note": "숫자는 사람 수가 아니라 화면 열기·버튼 누름 건수. people 은 GoatCounter 세션 수(같은 기기 기준 대략값)",
        "totals": {"opens": sum(T["opens"] for T in tools.values()), "actions": sum(T["actions"] for T in tools.values()),
                   "hub_visits": sum(days[d]["hub_visits"] for d in days), "hub_clicks": sum(hub_cards.values()),
                   "people": len(people)},
        "days": [{"d": d, **{k: days[d][k] for k in ("opens", "actions", "hub_visits", "hub_clicks")}} for d in all_days],
        "hours": [hours[h] for h in range(24)],
        "weekdays": [weekdays[w] for w in WEEKDAYS],
        "months": dict(sorted(months.items())),
        "langs": dict(langs.most_common()),
        "roles": dict(roles),
        "hub_cards": dict(hub_cards.most_common()),
        "tools": {k: {"name": TOOL_NAMES[k], "opens": T["opens"], "actions": T["actions"], "people": len(T["people"]),
                      "roles": dict(T["roles"]), "acts": dict(T["acts"].most_common()),
                      "top": [[role, act, label, n] for (role, act, label), n in T["top"].most_common(40)],
                      "days": dict(sorted(T["days"].items()))} for k, T in tools.items() if k != "0"},
    }


def main():
    folder = sys.argv[1] if len(sys.argv) > 1 else "."
    state_path = os.path.join(folder, "state.json")
    state = json.load(open(state_path, encoding="utf-8")) if os.path.exists(state_path) else {}
    if os.environ.get("GOATCOUNTER_TOKEN"):
        rows, last = fetch_new(state)
        if rows:
            append_raw(folder, rows)
        state["last_hit_id"] = max(last, state.get("last_hit_id", 0))
        state["last_run"] = datetime.now(KST).strftime("%Y-%m-%d %H:%M")
        json.dump(state, open(state_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    else:
        rows = []
        print("GOATCOUNTER_TOKEN 없음 → 새 기록은 받지 않고 요약만 다시 만듦")
    summary = summarize(load_raw(folder))
    json.dump(summary, open(os.path.join(folder, "summary.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"새 기록 {len(rows)}줄 · 화면 열기 {summary['totals']['opens']} · 누름 {summary['totals']['actions']}")


if __name__ == "__main__":
    try:
        main()
    except SystemExit as e:
        if e.code not in (0, None):
            print(e.code if str(e.code).startswith("::error::") else f"::error::{e.code}", flush=True)
        raise
    except Exception as e:  # 실패 이유를 Actions 화면 표시(annotation)로 남김 — 로그인 없이도 보임
        import traceback
        tb = traceback.format_exc().strip().splitlines()
        print(f"::error::{type(e).__name__}: {e} | {' / '.join(l.strip() for l in tb[-4:])}", flush=True)
        raise SystemExit(1)
