#!/usr/bin/env python3
"""대세진 쇼츠 썸네일 생성기 (1080x1920).

2026년 48주차 조회수 상위 10개 채널 썸네일에서 뽑은 두 가지 형식:
  news  : 사진을 크게 + 아래쪽 2줄 큰 글씨(1줄 노랑, 2줄 흰색, 검정 테두리) + 왼쪽 위 말머리 배지
          (MBC·JTBC·YTN·오늘티비 형식. 따옴표로 '대사'를 넣으면 효과가 큼)
  count : 어두운 배경 + 가운데 사진 + 위쪽 숫자 단계(1 → 10 → 100), 마지막 숫자만 초록 강조
          (DoubleBite 형식. 글이 적어서 한눈에 '실험'이 보임)

예:
  python3 make_thumb.py 사진.jpg thumb.jpg --style news --badge "실험" \
      --line1 '"100장 긁어봤습니다"' --line2 "1등 명당의 진실"
  python3 make_thumb.py 사진.jpg thumb.jpg --style count --steps "1장,10장,100장" \
      --line2 "얼마나 당첨될까?"
"""
import argparse, os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
TITLE_FONT = os.path.join(HERE, "fonts", "BlackHanSans-Regular.ttf")
W, H = 1080, 1920
YELLOW, CYAN, GREEN, RED = (255, 222, 0), (0, 230, 255), (60, 230, 90), (231, 1, 4)


def font(size):
    return ImageFont.truetype(TITLE_FONT, size)


def fit(text, max_w, start, minimum=48):
    s = start
    while s > minimum and font(s).getlength(text) > max_w:
        s -= 4
    return font(s)


def cover(img, w, h, focus_y=0.45):
    r = max(w / img.width, h / img.height)
    img = img.resize((int(img.width * r + 1), int(img.height * r + 1)), Image.LANCZOS)
    x = (img.width - w) // 2
    y = int((img.height - h) * focus_y)
    return img.crop((x, y, x + w, y + h))


def stroke_text(d, xy, text, f, fill, stroke=10, anchor="mm"):
    d.text(xy, text, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))


def logo_layer(img, logo):
    if logo and os.path.exists(logo):
        lg = Image.open(logo).convert("RGBA")
        lg = lg.resize((220, int(lg.height * 220 / lg.width)), Image.LANCZOS)
        img.alpha_composite(lg, (W - lg.width - 40, 50))


def news(photo, a):
    img = cover(photo, W, H).convert("RGBA")
    # 아래 절반 어둡게 (글씨 읽히게)
    grad = Image.new("L", (1, H))
    for y in range(H):
        grad.putpixel((0, y), int(max(0, min(1, (y - H * 0.45) / (H * 0.3))) * 230))
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    shade.putalpha(grad.resize((W, H)))
    img.alpha_composite(shade)
    d = ImageDraw.Draw(img)
    if a.badge:
        f = font(54)
        tw = f.getlength(a.badge)
        d.rectangle([40, 60, 40 + tw + 44, 60 + 84], fill=RED)
        d.text((40 + 22 + tw / 2, 60 + 42), a.badge, font=f, fill="white", anchor="mm")
    y = H - 520
    if a.line1:
        stroke_text(d, (W / 2, y), a.line1, fit(a.line1, 1000, 130), YELLOW, 12)
    if a.line2:
        stroke_text(d, (W / 2, y + 170), a.line2, fit(a.line2, 1000, 130), "white", 12)
    if a.sub:
        stroke_text(d, (W / 2, y + 310), a.sub, fit(a.sub, 900, 64), CYAN, 6)
    return img


def count(photo, a):
    bg = cover(photo, W, H).filter(ImageFilter.GaussianBlur(28))
    bg = Image.blend(bg.convert("RGB"), Image.new("RGB", (W, H), (0, 0, 0)), 0.72).convert("RGBA")
    card = cover(photo, 760, 1000)
    bg.alpha_composite(card.convert("RGBA"), ((W - 760) // 2, 520))
    d = ImageDraw.Draw(bg)
    steps = [s.strip() for s in (a.steps or "").split(",") if s.strip()]
    if steps:
        f = fit("   ".join(steps), 960, 110)
        gap = 70
        widths = [f.getlength(s) for s in steps]
        x = (W - (sum(widths) + gap * (len(steps) - 1))) / 2
        for i, s in enumerate(steps):
            col = GREEN if i == len(steps) - 1 else "white"
            stroke_text(d, (x, 380), s, f, col, 8, anchor="lm")
            x += widths[i] + gap
    if a.line1:
        stroke_text(d, (W / 2, 220), a.line1, fit(a.line1, 1000, 90), YELLOW, 8)
    if a.line2:
        stroke_text(d, (W / 2, 1640), a.line2, fit(a.line2, 1000, 120), "white", 12)
    return bg


def main():
    p = argparse.ArgumentParser(description="대세진 쇼츠 썸네일 생성기")
    p.add_argument("image"); p.add_argument("output")
    p.add_argument("--style", choices=["news", "count"], default="news")
    p.add_argument("--badge", default=""); p.add_argument("--line1", default="")
    p.add_argument("--line2", default=""); p.add_argument("--sub", default="")
    p.add_argument("--steps", default="", help='count 형식 숫자 단계, 예: "1장,10장,100장"')
    p.add_argument("--logo", default=os.path.join(HERE, "assets", "logo.png"))
    a = p.parse_args()
    if not os.path.exists(a.logo):
        a.logo = os.path.join(HERE, "assets", "logo_placeholder.png")
    photo = Image.open(a.image).convert("RGB")
    img = news(photo, a) if a.style == "news" else count(photo, a)
    logo_layer(img, a.logo)
    img.convert("RGB").save(a.output, quality=92)
    print("완료:", a.output)


if __name__ == "__main__":
    main()
