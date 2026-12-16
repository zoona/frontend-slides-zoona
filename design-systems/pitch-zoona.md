---
version: alpha
name: Pitch Zoona
description: "밝은 바탕 색 테마. 회청색 바탕, 짙은 남회색 글자, 주홍 강조 하나. 개인 사이트 zoona.com(AI 전시실 색)의 배색을 옮긴 자체 테마이며 색만 정의함."

colors:
  primary: "#d24a1f"
  on-primary: "#ffffff"
  accent-2: "#9b3e22"
  accent-soft: "#c7afaa"
  ink: "#1a2229"
  ink-muted: "#5b6269"
  canvas: "#c4cbd1"
  surface: "#b4bcc4"
  hairline: "#a9b0b6"

typography:
  display:
    fontFamily: Instrument Serif
    fontWeight: 400
  body:
    fontFamily: Pretendard
    fontWeight: 400
---

# Pitch Zoona

회청색 바탕에 짙은 남회색 글자, 주홍 강조 하나. zoona.com 첫 화면과 AI 전시실의 배색.

- 구분: 밝은 바탕
- 출처: zoona.com `static/base.css`의 `--bg`, `--plate`, `--ink`, `--accent`. `ink-muted`, `hairline`, `accent-soft`, `accent-2`는 그 네 값을 섞어 만든 값
- 범위: 색만 정의. 사이트 글꼴(제목 Instrument Serif, 본문 Pretendard)은 참고로 적었고 덱은 기본 글꼴을 따름
- 어두운 바탕 짝: `pitch-zoona-night`

## 색 역할

| 토큰 | 값 | 쓰는 자리 |
| --- | --- | --- |
| `canvas` | `#c4cbd1` | 슬라이드 바탕 (사이트 `--bg`) |
| `surface` | `#b4bcc4` | 카드, 표 줄무늬 (사이트 `--plate`) |
| `ink` | `#1a2229` | 제목과 본문 글자 (사이트 `--ink`) |
| `ink-muted` | `#5b6269` | 보조 글자, 캡션 |
| `primary` | `#d24a1f` | 강조색 (사이트 `--accent`) |
| `on-primary` | `#ffffff` | 강조색 면 위 글자 |
| `accent-2` | `#9b3e22` | 두 번째 강조색 |
| `accent-soft` | `#c7afaa` | 옅은 강조 면 |
| `hairline` | `#a9b0b6` | 구분선, 테두리 |

## 사용 요령

- 바탕이 회색이라 흰 카드 대신 `surface`(한 단계 짙은 판)로 면을 나눔
- 주홍은 한 장에 한두 곳만. 넓은 면은 `accent-soft`
- 사이트 첫 화면은 전시실마다 바탕을 바꾸지만(쑥, 모래, 미색 등 일곱 가지) 덱은 한 테마로 통일
