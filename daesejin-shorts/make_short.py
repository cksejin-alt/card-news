#!/usr/bin/env python3
"""대세진 쇼츠 편집 템플릿.

촬영본 하나를 대세진 채널 틀(1080x1920)에 맞춰 편집한다.
  - 위: 제목 2줄 (1줄째 색 박스 + 2줄째 흰 글씨)
  - 가운데: 영상 16:9 (y=656~1264)
  - 아래: 대세진 로고
  - 영상 하단: 반투명 검정 박스 자막 (SRT), [노랑]강조[/노랑] [빨강]강조[/빨강] 지원
  - 컷편집: 말 없는 구간(무음)을 자동으로 잘라 템포를 올림 (--no-jumpcut 로 끔)
  - 효과음: --sfx 2.5:assets/sfx/ding.wav 처럼 시점:파일 (여러 개 가능)
  - 배경음: --bgm 파일 (목소리 아래로 작게 깔림)

사용 예:
  python3 make_short.py 촬영본.mp4 out.mp4 \
      --title1 "로또 1등 명당에서 100장 사면" --color red \
      --title2 "과연 얼마나 당첨 될까?" --srt 자막.srt
"""
import argparse, os, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1080, 1920
VID_Y, VID_H = 656, 608                      # 채널 영상 실측값
TITLE_FONT = os.path.join(HERE, "fonts", "BlackHanSans-Regular.ttf")
SUB_FONT_NAME = "NanumGothic ExtraBold"
FONTS_DIR = os.path.join(HERE, "fonts")
BOX = {  # 1줄째 박스 색 (배경, 글자) — 채널에서 쓰는 3가지
    "white": ((255, 255, 255), (0, 0, 0)),
    "red": ((231, 1, 4), (255, 255, 255)),
    "yellow": ((240, 210, 28), (0, 0, 0)),
    "none": (None, (255, 255, 255)),
}


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, text=True, **kw)


def fit_font(text, max_w, start):
    size = start
    while size > 30:
        f = ImageFont.truetype(TITLE_FONT, size)
        if f.getlength(text) <= max_w:
            return f
        size -= 4
    return ImageFont.truetype(TITLE_FONT, size)


def build_frame(title1, title2, color, logo, path):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    d = ImageDraw.Draw(img)
    bg, fg = BOX[color]
    if title1:
        f = fit_font(title1, 860, 104)
        tw = f.getlength(title1)
        y0, bh = 270, 150                      # 채널 실측: 박스 높이 약 150px
        if bg:
            d.rectangle([W / 2 - tw / 2 - 30, y0, W / 2 + tw / 2 + 30, y0 + bh], fill=bg)
        d.text((W / 2, y0 + bh / 2), title1, font=f, fill=fg, anchor="mm")
    if title2:
        f = fit_font(title2, 1000, 96)
        d.text((W / 2, 515), title2, font=f, fill=(255, 255, 255), anchor="mm")
    if logo and os.path.exists(logo):
        lg = Image.open(logo).convert("RGBA")
        scale = 300 / lg.width
        lg = lg.resize((300, int(lg.height * scale)), Image.LANCZOS)
        img.alpha_composite(lg, ((W - lg.width) // 2, 1370))
    # 영상 자리는 투명으로 뚫어 둔다 (영상 위에 프레임을 덮는 방식)
    d.rectangle([0, VID_Y, W, VID_Y + VID_H - 1], fill=(0, 0, 0, 0))
    img.save(path)


def media_duration(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
              capture_output=True).stdout
    return float(out.strip())


def speech_segments(path, noise="-32dB", min_sil=0.45, pad=0.12):
    """무음 구간을 찾아 말하는 구간 목록을 돌려준다."""
    dur = media_duration(path)
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af",
                          f"silencedetect=noise={noise}:d={min_sil}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    segs, cur = [], 0.0
    for s, e in zip(starts, ends + [dur] * (len(starts) - len(ends))):
        if s - cur > 0.2:
            segs.append((max(0, cur - pad), min(dur, s + pad)))
        cur = e
    if dur - cur > 0.2:
        segs.append((max(0, cur - pad), dur))
    return segs or [(0, dur)]


def remap(t, segs):
    """원본 시각 t → 컷편집 후 시각 (잘린 구간이면 None)."""
    acc = 0.0
    for a, b in segs:
        if a <= t <= b:
            return acc + (t - a)
        acc += b - a
    return None


def srt_to_ass(srt_path, ass_path, segs=None):
    txt = open(srt_path, encoding="utf-8-sig").read()
    blocks = re.split(r"\n\s*\n", txt.strip())
    ts = lambda s: sum(float(x) * m for x, m in zip(s.replace(",", ".").split(":"), (3600, 60, 1)))
    fmt = lambda t: "%d:%02d:%05.2f" % (t // 3600, t % 3600 // 60, t % 60)
    tag = {"노랑": r"{\c&H1CD2F0&}", "빨강": r"{\c&H0401E7&}"}
    lines = []
    for b in blocks:
        rows = b.splitlines()
        m = next((r for r in rows if "-->" in r), None)
        if not m:
            continue
        a, z = [ts(x.strip()) for x in m.split("-->")]
        if segs:
            a2, z2 = remap(a, segs), remap(z, segs)
            if a2 is None and z2 is None:
                continue
            a = a2 if a2 is not None else remap(next(s for s, e in segs if s >= a), segs)
            z = z2 if z2 is not None else remap(max(e for s, e in segs if e <= z), segs)
        body = r"\N".join(rows[rows.index(m) + 1:])
        for k, v in tag.items():
            body = body.replace(f"[{k}]", v).replace(f"[/{k}]", r"{\c&HFFFFFF&}")
        lines.append(f"Dialogue: 0,{fmt(a)},{fmt(z)},Sub,,0,0,0,,{body}")
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,{SUB_FONT_NAME},44,&H00FFFFFF,&H00FFFFFF,&H33000000,&H33000000,0,0,0,0,100,100,0,0,3,14,0,2,60,60,{H - 1235},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    open(ass_path, "w", encoding="utf-8").write(head + "\n".join(lines) + "\n")


def main():
    p = argparse.ArgumentParser(description="대세진 쇼츠 편집 템플릿")
    p.add_argument("input"); p.add_argument("output")
    p.add_argument("--title1", default=""); p.add_argument("--title2", default="")
    p.add_argument("--color", choices=list(BOX), default="yellow")
    p.add_argument("--srt"); p.add_argument("--bgm"); p.add_argument("--bgm-volume", type=float, default=0.12)
    p.add_argument("--sfx", action="append", default=[], help="시점(초, 컷편집 후 기준):파일")
    p.add_argument("--logo", default=os.path.join(HERE, "assets", "logo.png"))
    p.add_argument("--no-jumpcut", action="store_true")
    p.add_argument("--max-sec", type=float, default=59.0, help="쇼츠 길이 상한")
    a = p.parse_args()
    if not os.path.exists(a.logo):
        a.logo = os.path.join(HERE, "assets", "logo_placeholder.png")

    tmp = tempfile.mkdtemp()
    frame = os.path.join(tmp, "frame.png")
    build_frame(a.title1, a.title2, a.color, a.logo, frame)

    segs = None if a.no_jumpcut else speech_segments(a.input)
    ins = ["-i", a.input, "-i", frame]
    fc = []
    if segs:
        sel = "+".join(f"between(t,{s:.3f},{e:.3f})" for s, e in segs)
        fc.append(f"[0:v]select='{sel}',setpts=N/FRAME_RATE/TB[v0]")
        fc.append(f"[0:a]aselect='{sel}',asetpts=N/SR/TB[a0]")
    else:
        fc.append("[0:v]null[v0]"); fc.append("[0:a]anull[a0]")
    fc.append(f"[v0]scale={W}:{VID_H}:force_original_aspect_ratio=increase,crop={W}:{VID_H},setsar=1,"
              f"pad={W}:{H}:0:{VID_Y}:black[bg]")
    fc.append("[bg][1:v]overlay=0:0:format=auto[vf]")
    last = "vf"
    if a.srt:
        ass = os.path.join(tmp, "sub.ass")
        srt_to_ass(a.srt, ass, segs)
        fc.append(f"[vf]ass={ass}:fontsdir={FONTS_DIR}[vs]"); last = "vs"
    amix = ["[a0]"]; idx = 2
    if a.bgm:
        ins += ["-stream_loop", "-1", "-i", a.bgm]
        fc.append(f"[{idx}:a]volume={a.bgm_volume}[bgm]"); amix.append("[bgm]"); idx += 1
    for k, item in enumerate(a.sfx):
        t, f = item.split(":", 1)
        ins += ["-i", f]
        ms = int(float(t) * 1000)
        fc.append(f"[{idx}:a]adelay={ms}|{ms}[sfx{k}]"); amix.append(f"[sfx{k}]"); idx += 1
    if len(amix) > 1:
        fc.append(f"{''.join(amix)}amix=inputs={len(amix)}:duration=first:normalize=0[aout]")
    else:
        fc.append("[a0]anull[aout]")
    fc.append("[aout]loudnorm=I=-14:TP=-1.5:LRA=11[afin]")
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *ins, "-filter_complex", ";".join(fc),
           "-map", f"[{last}]", "-map", "[afin]", "-t", str(a.max_sec),
           "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-r", "30",
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", a.output]
    run(cmd)
    if segs:
        kept = sum(e - s for s, e in segs)
        print(f"컷편집: {len(segs)}개 구간, {media_duration(a.input):.1f}초 → {kept:.1f}초")
    print("완료:", a.output)


if __name__ == "__main__":
    main()
