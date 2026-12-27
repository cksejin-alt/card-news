"""스영툴 사용 기록 수집기 (GitHub Actions 가 1시간마다 실행)

GoatCounter 는 모든 기록을 '경로(path) × 날짜 × 시간대' 합계로 항상 보관한다.
(한 건 한 건 원본 내보내기는 계정 설정 '개별 기록 저장'이 꺼져 있으면 비어 있어서 쓰지 않는다)

1) stats/hits API 로 최근 며칠(처음엔 2026-11-01부터)의 경로별·시간대별 횟수를 받는다
2) raw/YYYY-MM.csv 에 '날짜·시각·도구·화면·언어·동작·대상·횟수' 한 줄씩으로 풀어 저장한다
   (받은 날짜의 줄은 새 값으로 바꿔 쓴다 — 늦게 들어온 기록까지 반영)
3) raw 전체로 대시보드용 summary.json 을 새로 만든다

필요한 것: 환경변수 GOATCOUNTER_TOKEN (GoatCounter API 토큰: Read statistics)
실행: python collect.py <데이터 폴더>
"""
import csv
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone

SITE = "https://moneyweekly.goatcounter.com"
KST = timezone(timedelta(hours=9))
FIRST_DAY = date(2026, 11, 1)   # 처음 실행 때 여기서부터 받음
REFETCH_DAYS = 3                # 매번 최근 며칠은 다시 받아 바꿔 씀
TOOL_NAMES = {"0": "스영툴 첫 화면", "1": "플래니", "2": "돈되는 정보", "3": "간병인보험 제안서", "4": "수수료 계산기",
              "5": "미팅 장소 추천", "6": "운전자보험 제안서", "7": "수술비 제안서", "8": "모임 코스 짜기",
              "9": "이달의 전략 제안", "10": "오늘의 운세", "11": "마음 배달 우체통", "12": "1등만 보는 비밀서재",
              "13": "이거 보험금 나와요?", "14": "오늘의 터치 퀘스트", "15": "으쌰으쌰", "16": "동료 초대장",
              "17": "우리 동네 시민안전보험", "18": "승격, 질문해도 돼요!", "19": "자동차보험의 모든것!",
              "20": "재미로 보는 심리 테스트", "21": "실손보험 계산기", "22": "트레이딩 데스크",
              "23": "오늘 연락할 고객", "24": "정통 사주 책", "25": "몸짱대회", "26": "보험 시험 세 바퀴 공부법",
              "27": "보험금 청구 창구", "29": "유병자 예외질환 검색", "30": "질병 통계 그림", "31": "놓친 돈 5분 점검표"}
HUB_PATHS = ("/", "/index.html", "/card-news/", "/card-news/index.html")   # 새 주소 + 옛 깃허브 주소의 첫 화면
WINDOW_DAYS = 7                 # 한 번에 받는 날짜 수 (길면 경로가 많아져 요청 주소가 너무 길어짐)
METHOD = "stats/hits v2 (한국 시간 하루 전체, 31번까지)"   # 이 값이 바뀌면 처음부터 다시 받는다
# raw 칸 (순서 고정 — 바꾸지 말고 필요하면 뒤에만 덧붙일 것). 시각은 GoatCounter 계정 시간대 기준
COLUMNS = ["date", "hour", "weekday", "kind", "tool", "role", "lang", "act", "label", "count", "path", "title"]
WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"]


def api(path, params, allow_404=False):
    url = SITE + "/api/v0" + path + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"Authorization": "Bearer " + os.environ["GOATCOUNTER_TOKEN"],
                                               "Content-Type": "application/json"})
    for attempt in range(6):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read() or b"{}")
        except urllib.error.HTTPError as e:
            if e.code == 404 and allow_404:  # 다음 쪽이 없을 때 GoatCounter 가 404 를 줄 때가 있음 → 끝으로 봄
                return None
            if e.code in (429, 502, 503, 504) and attempt < 5:  # 너무 자주 부르면 잠깐 쉬었다가
                time.sleep(int(e.headers.get("X-Rate-Limit-Reset", "5")) + 1)
                continue
            body = " ".join(e.read()[:400].decode("utf-8", "replace").split())
            raise SystemExit(f"::error::GoatCounter API 오류 {e.code} {path}: {body}")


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
    if p in HUB_PATHS:
        return "pageview", "0", "fc", "", "visit", "스영툴 첫 화면"
    return "pageview", "", "", "", "visit", p


def fetch(start, end):
    """start~end(포함) 날짜를 WINDOW_DAYS 씩 나눠 받은 raw 줄 목록"""
    rows, day = [], start
    while day <= end:
        last = min(day + timedelta(days=WINDOW_DAYS - 1), end)
        rows.extend(fetch_window(day, last))
        day = last + timedelta(days=1)
    return rows


def fetch_window(start, end):
    """start~end(포함) 날짜의 경로별·시간대별 횟수 → raw 줄 목록

    API 는 start·end 를 UTC 자정으로 보므로(한국 오전 9시) 앞뒤로 하루씩 넓게 받고 필요한 날짜만 남긴다
    """
    rows, seen, pages = [], [], 0
    wanted = (start.isoformat(), end.isoformat())
    while True:
        params = {"start": (start - timedelta(days=1)).isoformat(), "end": (end + timedelta(days=1)).isoformat(), "limit": 100}
        if seen:
            params["exclude_paths"] = ",".join(str(i) for i in seen)
        d = api("/stats/hits", params, allow_404=bool(seen))
        if d is None:
            print(f"::notice::{pages + 1}쪽에서 404 → 앞 쪽까지만 사용", flush=True)
            break
        hits = d.get("hits") or []
        for h in hits:
            if h.get("path_id") is not None:
                seen.append(h.get("path_id"))
            path, event, title = h.get("path", ""), bool(h.get("event")), h.get("title", "")
            kind, tool, role, lang, act, label = classify(path, event)
            if kind == "pageview" and tool == "" or kind == "other_event":
                continue  # 스영툴과 상관없는 다른 페이지(돈되는 정보 각 호 등)는 보관하지 않음
            for st in h.get("stats") or []:
                day = st.get("day")
                if not wanted[0] <= day <= wanted[1]:
                    continue
                hourly = st.get("hourly") or []
                wd = WEEKDAYS[date.fromisoformat(day).weekday()]
                if hourly:
                    for hr, n in enumerate(hourly):
                        if n:
                            rows.append({"date": day, "hour": hr, "weekday": wd, "kind": kind, "tool": tool, "role": role, "lang": lang,
                                         "act": act, "label": label, "count": n, "path": path, "title": title})
                elif st.get("daily"):
                    rows.append({"date": day, "hour": "", "weekday": wd, "kind": kind, "tool": tool, "role": role, "lang": lang,
                                 "act": act, "label": label, "count": st["daily"], "path": path, "title": title})
        pages += 1
        if not d.get("more") or not hits:
            break
        if pages >= 50:
            raise SystemExit(f"::error::{wanted[0]}~{wanted[1]} 경로가 너무 많아 다 받지 못함")
    return rows


def write_raw(folder, rows, start, end):
    """start~end 날짜 줄은 새로 받은 값으로 바꾸고, 다른 날짜 줄은 그대로 둔다"""
    months = set()
    d = start
    while d <= end:
        months.add(d.isoformat()[:7])
        d += timedelta(days=1)
    fresh = defaultdict(list)
    for r in rows:
        fresh[r["date"][:7]].append(r)
    for month in sorted(months):
        path = os.path.join(folder, "raw", month + ".csv")
        os.makedirs(os.path.dirname(path), exist_ok=True)
        keep = []
        if os.path.exists(path):
            with open(path, encoding="utf-8") as f:
                keep = [r for r in csv.DictReader(f) if not (start.isoformat() <= r["date"] <= end.isoformat())]
        allrows = sorted(keep + fresh[month], key=lambda r: (r["date"], str(r["hour"]).zfill(2), r["path"]))
        with open(path, "w", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, fieldnames=COLUMNS, extrasaction="ignore")
            w.writeheader()
            w.writerows(allrows)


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
    tools = {k: {"opens": 0, "actions": 0, "roles": Counter(), "acts": Counter(), "top": Counter(), "days": Counter()} for k in TOOL_NAMES}
    for r in rows:
        k, t, d, n = r["kind"], r["tool"], r["date"], int(r.get("count") or 1)
        if k == "pageview" and t == "0":
            days[d]["hub_visits"] += n
            continue
        if k == "hub_click":
            num = r["label"].split(" ")[0]  # 이름이 바뀐 도구의 옛 기록도 지금 이름으로 합침
            hub_cards[(num + " " + TOOL_NAMES[num]) if num in TOOL_NAMES else r["label"]] += n
            days[d]["hub_clicks"] += n
            continue
        if k not in ("open", "action") or t not in tools:
            continue
        T = tools[t]
        if k == "open":
            T["opens"] += n
            days[d]["opens"] += n
        else:
            T["actions"] += n
            T["acts"][r["act"]] += n
            # 플래니로 이름이 바뀌기 전에 누른 단추도 지금 단추 이름으로 합침
            label = r["label"].replace("보장 제안서 만들러", "플래니로 제안서 만들러").replace("보장 제안서", "플래니")
            T["top"][(r["role"], r["act"], label)] += n
            days[d]["actions"] += n
            if str(r["hour"]) != "":
                hours[int(r["hour"])] += n
            weekdays[r["weekday"]] += n
            months[d[:7]] += n
        T["roles"][r["role"]] += n
        T["days"][d] += n
        roles[r["role"]] += n
        if r["lang"]:
            langs[r["lang"]] += n
    all_days = sorted(days)
    return {
        "updated": datetime.now(KST).strftime("%Y-%m-%d %H:%M"),
        "since": all_days[0] if all_days else None,
        "note": "숫자는 사람 수가 아니라 화면 열기·버튼 누름 건수",
        "totals": {"opens": sum(T["opens"] for T in tools.values()), "actions": sum(T["actions"] for T in tools.values()),
                   "hub_visits": sum(days[d]["hub_visits"] for d in days), "hub_clicks": sum(hub_cards.values())},
        "days": [{"d": d, **{k: days[d][k] for k in ("opens", "actions", "hub_visits", "hub_clicks")}} for d in all_days],
        "hours": [hours[h] for h in range(24)],
        "weekdays": [weekdays[w] for w in WEEKDAYS],
        "months": dict(sorted(months.items())),
        "langs": dict(langs.most_common()),
        "roles": dict(roles),
        "hub_cards": dict(hub_cards.most_common()),
        "tools": {k: {"name": TOOL_NAMES[k], "opens": T["opens"], "actions": T["actions"],
                      "roles": dict(T["roles"]), "acts": dict(T["acts"].most_common()),
                      "top": [[role, act, label, n] for (role, act, label), n in T["top"].most_common(40)],
                      "days": dict(sorted(T["days"].items()))} for k, T in tools.items() if k != "0"},
    }


def main():
    folder = sys.argv[1] if len(sys.argv) > 1 else "."
    state_path = os.path.join(folder, "state.json")
    state = json.load(open(state_path, encoding="utf-8")) if os.path.exists(state_path) else {}
    rows = []
    if os.environ.get("GOATCOUNTER_TOKEN"):
        today = datetime.now(KST).date()
        if state.get("synced_until") and state.get("method") == METHOD:
            start = max(FIRST_DAY, date.fromisoformat(state["synced_until"]) - timedelta(days=REFETCH_DAYS))
        else:
            start = FIRST_DAY
        rows = fetch(start, today)
        write_raw(folder, rows, start, today)
        state = {"method": METHOD, "synced_until": today.isoformat(),
                 "last_run": datetime.now(KST).strftime("%Y-%m-%d %H:%M"), "last_window": [start.isoformat(), today.isoformat()]}
        json.dump(state, open(state_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"::notice::{start}~{today} 받은 줄 {len(rows)}", flush=True)
    else:
        print("GOATCOUNTER_TOKEN 없음 → 새 기록은 받지 않고 요약만 다시 만듦")
    summary = summarize(load_raw(folder))
    json.dump(summary, open(os.path.join(folder, "summary.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"::notice::요약 · 화면 열기 {summary['totals']['opens']} · 누름 {summary['totals']['actions']} · 첫 화면 방문 {summary['totals']['hub_visits']} · 카드 클릭 {summary['totals']['hub_clicks']}", flush=True)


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
