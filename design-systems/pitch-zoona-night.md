---
version: alpha
name: Pitch Zoona Night
description: "어두운 바탕 색 테마. 짙은 남회색 바탕, 밝은 회청 글자, 주황 강조 하나. 개인 사이트 zoona.com 어두운 화면의 배색을 옮긴 자체 테마이며 색만 정의함."

colors:
  primary: "#ff6b3d"
  on-primary: "#181d23"
  accent-2: "#c9522b"
  accent-soft: "#4b2e29"
  ink: "#dce3ea"
  ink-muted: "#92989e"
  canvas: "#181d23"
  surface: "#212830"
  hairline: "#373d43"

typography:
  display:
    fontFamily: Instrument Serif
    fontWeight: 400
  body:
    fontFamily: Pretendard
    fontWeight: 400
---

# Pitch Zoona Night

짙은 남회색 바탕에 밝은 회청 글자, 주황 강조 하나. zoona.com 어두운 화면의 배색.

- 구분: 어두운 바탕
- 출처: zoona.com `static/base.css`의 `[data-theme="dark"]` 값. `ink-muted`, `hairline`, `accent-soft`, `accent-2`는 섞어 만든 값
- 범위: 색만 정의
- 밝은 바탕 짝: `pitch-zoona`

## 색 역할

| 토큰 | 값 | 쓰는 자리 |
| --- | --- | --- |
| `canvas` | `#181d23` | 슬라이드 바탕 |
| `surface` | `#212830` | 카드, 표 줄무늬 |
| `ink` | `#dce3ea` | 제목과 본문 글자 |
| `ink-muted` | `#92989e` | 보조 글자, 캡션 |
| `primary` | `#ff6b3d` | 강조색 |
| `on-primary` | `#181d23` | 강조색 면 위 글자 |
| `accent-2` | `#c9522b` | 두 번째 강조색 |
| `accent-soft` | `#4b2e29` | 옅은 강조 면 |
| `hairline` | `#373d43` | 구분선, 테두리 |

## 사용 요령

- 주황은 한 장에 한두 곳만. 넓은 면은 `accent-soft`
