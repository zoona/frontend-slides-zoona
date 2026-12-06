# 움직임 장면 라이브러리

키 한 번에 비트 하나가 재생되는 장면. 코드를 새로 쓰지 않고 데이터만 넣는다.

## 언제 쓰나

| 장의 내용 | 장면 |
|---|---|
| 기간별 항목, 한 일 정리 | `timeline` |
| 분류표, 커버리지, 등급 현황 | `map` |
| 구조도, 절차, 업무 흐름, 개선 전후 | `flow` |
| 사례 나열, 후보 비교, 결과 공개 | `cards` |
| 큰 숫자의 규모 설명 | `dots` |
| 확률, 점수, 학습 진행처럼 값이 바뀌는 비교 | `bars` |
| 거리, 가까움, 묶음(임베딩 공간 등) | `space` |
| 동작 원리: 크기 비율, 칸 격자, 합쳐지고 줄어드는 과정 | `morph` |
| 깊이가 뜻을 갖는 구조: 층 쌓기, 3차원 텐서 모양 | `solid` |
| 처음부터 끝까지 컷 없이 이어지는 과정 설명, 자동 재생 영상 | `canvas` |
| 실제 데이터의 그래프(산점도, 곡선, 시계열), 조건을 바꾸면 결과가 달라지는 모의 실험, 위 장면으로 그리면 상자와 숫자만 남는 내용 | 전용 그림 장면(`register`, 아래 "전용 그림 장면") |
| 문장 위주 | 일반 슬라이드 |

모션 덱은 대부분 장이 장면이고 morph가 절반 이상이다(기준 덱과 요건은 SKILL.md "덱 종류 둘"). `carousel`과 `dots`는 덱당 한 번 정도.

장면 종류는 그리는 도구다. 장마다 먼저 **설명 방식**(같은 장면 두 번, 따라가기, 폭증, 나란히 경주 등)을 [MOTION_WAYS.md](MOTION_WAYS.md)에서 고르고, 그 방식에 맞는 장면과 아래 "표현 기능"을 조합한다.

**고르는 기준.** 상자와 선(`flow`)은 "무엇이 어디로 가나"를 보여 준다. 원리 설명에서 청중이 막히는 곳은 대개 "그 안에서 숫자가 어떻게 바뀌나"다. 값이 바뀌면 `bars`, 위치와 거리가 바뀌면 `space`, 크기나 모양이 바뀌면 `morph`로 그린다. 3D(`solid`)는 깊이 방향이 실제 뜻(층 수, 텐서의 셋째 차원)을 가질 때만 쓴다. 행렬 비율, 막대 값, 2차원 거리는 평면이 더 정확하게 읽히므로 3D로 세우지 않는다. 같은 장면의 상자가 다음 비트에서 줄거나 합쳐지는 것이 핵심이라 상자를 새로 그리지 말고 같은 id의 상태를 바꾼다.

## 덱 뼈대

```html
<style>/*DM-BASE-CSS*/ /*DM-CSS*/ (덱 테마) </style>
<div class="deck-viewport"><div class="deck-stage">
  <section class="slide active">일반 슬라이드</section>
  <section class="slide" data-motion="map"><script type="application/json">{데이터}</ script></section>
</div></div>
<script>/*DM-BOOT*/</ script><script>/*DM-JS*/</ script><script>DeckMotion.init();</ script>
```

`DeckMotion.init({look:"mg"})`면 모션그래픽 방식으로 그린다(MOTION_WAYS.md "모션그래픽 방식"). 인자가 없으면 종전 방식.

위 `</ script>`의 공백은 이 문서 표기용이므로 실제 덱에서는 뺀다. 작성 후 `python3 scripts/inline-motion.py 입력.html 출력.html`로 단일 파일을 만든다. 예시 전체는 `examples/motion-demo.src.html`.

## 공통 필드

| 필드 | 뜻 |
|---|---|
| `kicker` | 제목 위 작은 분류명 |
| `title`, `sub` | 제목과 부제 |
| `badge` | 우상단 표시. 기본으로 그리지 않음(2026-11-16 소유자: 우상단에 불필요한 정보가 자주 보임). 덱 전체가 검토 전 초안일 때만 `badgeShow:true`와 함께 씀. 실제 수치는 출처를 화면 하단 글로 적고, 실측처럼 보이는 그래프에 지어낸 값을 넣었을 때만 그 그래프 옆에 "값은 예시"를 화면 글로 적음 |
| `beats` | 비트별 `{title, sub}`. 비트마다 제목을 바꿀 때 사용 |

## 장면별 데이터

**timeline** — 축과 항목, 이어진 일, 종류별 재배열 순서. `links`가 없으면 그 비트를 건너뜀. `regroup:false`로 재배열 생략.
```json
{"periods":["1월","2월"],"groups":[{"name":"제품"}],
 "items":[{"id":1,"period":0,"group":0}],
 "links":[{"name":"한 줄기","tone":"accent","items":[1,5,9]}],
 "marks":[{"period":0,"label":"착수"}]}
```

**map** — 칸, 등급 채움, 바깥 항목, 투표 순서. `outside`, `votes`는 있을 때만. `levels` 순서가 진함 순서.
```json
{"levels":[{"key":"운영","label":"운영","tone":"c1"},{"key":"실증","label":"실증","tone":"c1"}],
 "columns":[{"name":"서빙","cells":[{"name":"양자화","level":"실증"}]}],
 "outside":{"title":"지도 밖","items":["NPU"]},"votes":{"양자화":6}}
```

**flow** — `col`로 열, 같은 열 안 순서로 행을 자동 배치. 비트별로 `nodes`, `edges`(`"a>b"`)를 추가하고 `hide`로 지움. `particles:true`면 입자가 흐름(선 길이 220px마다 하나씩 고르게, 초당 150px로 같은 속도. `w`가 굵으면 간격이 좁아짐). `note`는 큰 숫자 표시. `style:"sketch"`면 손그림 화풍.
```json
{"nodes":[{"id":"a","label":"요청","col":0},{"id":"b","label":"기록","col":1,"tone":"warn"}],
 "edges":[{"from":"a","to":"b","w":3}],
 "beats":[{"title":"경로","nodes":["a","b"],"edges":["a>b"]},
          {"title":"흐름","particles":true,"note":{"big":"38%","text":"설명"}}]}
```

**cards** — `mode:"row"`는 키마다 한 장씩(`perBeat:false`면 한 번에), `mode:"carousel"`은 카드 줄을 넘기고 `reveal`을 뒤집어 공개.
```json
{"mode":"row","cards":[{"tag":"분류","title":"제목","text":"설명"}]}
```

**dots** — 격자 점 채움, 윗줄 강조, 다른 단위로 모음. `steps`는 비트별 큰 숫자.
```json
{"cols":52,"rows":40,"highlightRows":10,"gatherPerCol":8,
 "steps":[{"big":"2,080시간","sub":"설명"},{"big":"520시간"},{"big":"65근무일"}]}
```

**morph** — 상태 보간. 요소(`els`)를 정의하고 비트마다 `set`으로 상태를 주면 앞 비트 상태에서 이어 그린다. 숫자 값(`v`)은 세면서 바뀌고, 위치와 크기는 옮겨 가며 바뀐다. 처음 `set`에 나온 요소는 나타나고 `hide`에 넣으면 사라진다. 글자와 색은 이동 중간에 바뀐다.
```json
{"els":[{"id":"W","type":"box","tone":"mut","fill":.18},
        {"id":"g","type":"box","rows":2,"cols":8,"cellTone":"accent"},
        {"id":"n","type":"text","x":300,"y":860,"size":34,"suf":"개"},
        {"id":"p","type":"dot","r":14},{"id":"L","type":"link","from":"p","to":"W","arrow":true}],
 "beats":[{"title":"원래 크기","set":{"W":{"x":300,"y":330,"w":440,"h":440,"label":"W"},"n":{"v":1048576}}},
          {"title":"줄어듦","set":{"W":{"w":8,"tone":"warn"},"n":{"v":32768}}},
          {"title":"칸 값","set":{"g":{"x":900,"y":400,"w":800,"h":200,"vals":[0,.5,1]}},"hide":["n"]}]}
```
| type | 상태 |
|---|---|
| `box` | `x,y`(왼쪽 위) `w,h` `fill`(채움 진하기) `lw`(테두리) `label` `sub` `lp`(in, top, bottom, left, right) `ltone`. `rows`,`cols`를 주면 칸 격자가 되고 `vals`(0~1)가 칸 진하기 |
| `dot`, `ring` | `x,y`(중심) `r` `label`. dot은 `lp:"left"`로 글자를 왼쪽에 |
| `text` | `x,y` `s`(글) 또는 `v`(숫자) `d`(소수 자리) `pre` `suf` `size` `anchor` |
| `link` | `from`, `to`(요소 id) `arrow`. 양 끝 요소를 따라 움직임 |

공통 상태는 `a`(투명도)와 `tone`. 요소별 `_d`로 그 비트 안에서 늦게 시작한다. 비트마다 `note`를 쓸 수 있다.

**bars** — 행마다 계열별 막대. 비트의 `values`에 값을 주면 길이와 숫자가 함께 바뀐다. `kind:"mark"` 계열은 목표선. `pick`은 한 행을 강조하고 나머지를 흐리게, `tags`는 행 오른쪽 글.
```json
{"rows":[{"label":"A","sub":"설명"}],"series":[{"key":"p","label":"확률"},{"key":"t","label":"정답","kind":"mark","markLabel":"정답"}],
 "beats":[{"title":"예측","values":{"p":[.5]}},{"values":{"t":[1]},"tags":["오차 0.50"]},{"values":{"p":[.9]},"pick":0}]}
```

**space** — 2차원 평면의 점. 비트의 `pos`는 영역 안 0~1 좌표. `links`는 두 점을 잇는 선, `rings`는 묶음 원(`at`, `r`은 영역 너비 대비), `hide`로 지움. 실제 차원을 줄여 그린 그림이면 그 사실을 화면에 적는다.
```json
{"area":[110,300,1810,870],"points":[{"id":"a","label":"문장 1"},{"id":"b","label":"문장 2","lp":"left"}],
 "beats":[{"pos":{"a":[.1,.2],"b":[.7,.6]}},{"pos":{"b":[.2,.3]},"links":[{"from":"a","to":"b"}]},
          {"hide":["a>b"],"rings":[{"id":"r1","at":[.15,.25],"r":.1,"label":"묶음"}]}]}
```
**solid** — 3D 좌표 요소를 카메라로 투영. 비트마다 `cam`(`yaw`, `pitch` 도, `zoom`, `ox`,`oy` 화면 중심, `cx`,`cy`,`cz` 회전 중심, `f` 원근 거리)을 주면 앞 비트 시점에서 돌아가며 바뀐다(`camMove`초). 요소 상태는 `morph`와 같은 `set`, `hide`, `_d` 규칙. 글자는 기울이지 않고 투영된 자리에 화면 기준으로 세워 읽기 쉽게 둔다. 판은 깊이 순서로 다시 쌓는다. 첫 비트는 정면(`yaw:0`)으로 시작해 평면 그림과 이어지게 하고, 돌린 뒤 마지막에 정면으로 돌아와 다음 장과 잇는 흐름을 권장.
```json
{"cam":{"yaw":0,"ox":1040,"oy":600},
 "els":[{"id":"L0","type":"sheet","x":-410,"y":-170,"z":0,"w":820,"h":340,"rows":4,"cols":20,"vals":[],"rowLabels":["a","b","c","d"]},
        {"id":"L1","type":"sheet","x":-410,"y":-170,"z":56,"w":820,"h":340,"rows":4,"cols":20,"vals":[]}],
 "beats":[{"set":{"L0":{"label":"입력","lp":"top"}}},
          {"cam":{"yaw":56,"pitch":16,"zoom":.9,"cz":600},"set":{"L1":{"_d":.6,"cellA":.3}}}]}
```

| type | 상태 |
| --- | --- |
| `sheet` | `x,y`(왼쪽 위) `z`(깊이) `w,h` `rows`,`cols`,`vals` 칸 격자 `cellA`(칸 진하기 배수) `fill` `lw` `label` `lp`(top, bottom, left, right) `ltone` `rowLabels`(행 이름) `rowA` |
| `dot` | `x,y,z` `r`(원근으로 크기 변함) `label` `lp` |
| `line` | `x,y,z`에서 `x2,y2,z2`까지 `arrow` `dash` `label` `lat`(글자 위치 0~1) `lp` |
| `text` | 화면 좌표 `x,y`. `world:true`면 `x,y,z`를 투영한 자리 |

판이 20장을 넘으면 가운데 판은 `cellA`를 0.3 안팎으로 낮춰야 겹쳐도 읽힌다. 깊이 축을 표시하는 `line`은 판 위쪽 모서리 바깥에 두면 판을 가로지르지 않는다.

**canvas** — 화면보다 넓은 캔버스에 부품을 놓고 카메라가 옮겨 다니는 장면. 제목 줄 없이 화면 전체를 쓰고, 한 장 안에서 컷 없이 이어진다. 좌표는 캔버스 좌표이고 `x,y`가 요소 중심. 예시는 `examples/motion-canvas.src.html`(생성 `examples/build-motion-canvas.py`).
```json
{"steps":["Encoder","Pooling"],
 "els":[{"id":"q","type":"pill","x":0,"y":0,"w":760,"h":96,"text":"질문","typed":true,"button":true,"parts":["토큰1","토큰2"]},
        {"id":"m","type":"card","x":1280,"y":170,"w":640,"h":220,"t":"모델","sub":"정답 확률","v":0.4,"d":2,"max":1},
        {"id":"w","type":"wire","from":"q","to":"m"},{"id":"tg","type":"toggle","x":1390,"y":-14,"label":"비용 반영"}],
 "beats":[{"cam":[0,0,1.6],"set":{"q":{}},"cap":"질문이 들어옴"},
          {"click":"q","clickAt":0.7,"cam":[0,74,1.2],"set":{"q":{"split":1}},"step":0},
          {"cam":[645,448,0.88],"set":{"w":{},"m":{}},"step":1},
          {"click":"tg","set":{"tg":{"on":1},"m":{"v":0.38,"sub":"점수"}}}]}
```
| type | 상태 |
|---|---|
| `pill` | 알약 모양 입력창. `text`, `typed:true`면 한 글자씩 입력되며 등장, `button`은 보내기 버튼, `parts`와 `split`(0~1)로 여러 칩으로 갈라졌다 다시 붙음(`partW`, `gap`) |
| `card` | 흰 카드. `t` 제목, `note` 제목 오른쪽 글, `sub` 작은 글(바뀔 때 짧게 흐려짐), `v`와 `d`, `max`면 큰 숫자와 막대(등장할 때 0에서 셈), `bars:[0~1...]`면 막대 줄, `on`(0~1)은 강조색으로 채움 |
| `chip` | 알약 글. `s`, `tone`: `ink`(기본) `accent` `line`(테두리) `white` |
| `toggle` | `label`, `on`(0~1) |
| `wire` | `from`, `to` 요소를 잇는 곡선. 등장할 때 그려지고 `hot`(0~1)이면 강조색 |
| `text` | `s` 작은 글 |

공통 상태는 `x,y,w,h,a,fs`와 `_d`. 비트 키는 `cam:[중심 x, 중심 y, 배율]`(다음 비트까지 이어지고 머무는 동안 초당 1.2%씩 다가감, `push`로 바꿈), `camMove`, `set`, `hide`, `stagger`, `move`, `cap`(왼쪽 아래 자막), `step`(오른쪽 아래 단계 칩 번호, `null`이면 끔), `click`(커서가 그 요소를 누른 뒤 이 비트의 변화가 시작됨, `clickAt` 초, 누를 자리는 `clickDx`,`clickDy`).

- 카메라 배율이 커서 카드가 화면 밖으로 잘리는 것은 의도라 겹침 검사 대상에서 빠짐. `motion-check.mjs --mid`의 모음 화면을 눈으로 확인
- 단계 칩과 자막이 아래 줄을 쓰므로 카메라를 잡을 때 부품이 화면 아래 130px 안에 오래 머물지 않게 함
- 뜻 없는 배경 장식 숫자, 우상단 글은 넣지 않음

**자동 재생** — `DeckMotion.init({auto:true})`, 주소 끝 `?auto=1`, 또는 `P` 키. 비트가 끝나면 다음으로 넘어가고 canvas 장면 안의 비트는 멈춤 없이 이어짐. 다른 장면은 비트 사이 `hold`(기본 0.9초), 일반 장은 `plainHold`(기본 2.6초)만큼 머묾. 키로 넘기는 발표는 그대로 가능.

**장 사이 줌 전환(시험)** — 구조도 장의 칸으로 들어가고 나오는 전환. 단계별 장의 JSON에 `"zoom":{"hub":3,"rect":[x,y,w,h]}`(구조도 장 번호와 그 장에서 해당 칸의 위치)를 넣으면, 구조도에서 다음 장으로 갈 때 그 칸으로 확대해 들어가고 거꾸로 가면 나온다. 칸이 다른 두 장 사이는 구조도로 나왔다가 옆 칸으로 들어간다. 같은 칸끼리는 일반 전환. 들어가는 장의 첫 비트는 줌이 거의 끝나 그 장이 읽을 크기가 된 뒤에 시작함. 캡처와 검사(즉시 이동)에서는 꺼짐.

**FPV(시험)** — `solid`의 `cam`에서 `f`를 줄이고(700~1100) `cz`를 깊이 방향으로 옮기면 카메라가 판 사이를 지나간다. 가까워진 판은 저절로 흐려지고, `fog`를 주면 그보다 먼 판도 흐려져 앞쪽 몇 장만 보인다. 판이 많으면 한 줄만 값을 남기고(`vals`의 나머지 0) 그 줄을 따라가게 해야 읽힌다.

## 표현 기능

설명 방식(MOTION_WAYS.md)을 그리는 재료. 예시는 `examples/motion-gallery.src.html`.

### 비트 공통 효과

비트 객체에 키를 넣는다. `morph`, `bars`, `space`, `flow`, `solid`는 `beats[i]`에, `timeline`, `map`, `dots`는 비트 순서대로 `"fx":[{...},{...}]`에.

| 키 | 뜻 |
|---|---|
| `cap`, `em`, `emTone` | 하단 가운데 자막 한 줄과 강조할 말(문자열 또는 배열). 같은 자막이 이어지면 다시 나타나지 않음 |
| `spot:[x,y,w,h]` | 그 영역 바깥을 어둡게(화면 좌표). 다음 비트의 spot으로 옮겨 가고 `null`이면 걷힘 |
| `focus:[id...]`, `focusA` | 그 요소만 남기고 나머지를 흐리게(기본 0.18). morph 계열만 |
| `cam:[x,y,w,h]`, `camMove` | 그 영역을 화면(제목 아래 [60,230,1800,820], 장 JSON `camView`로 바꿈)에 채움. 장면 그룹만 움직이고 제목, 자막, note는 고정. `null`이면 원래 구도. morph 계열과 flow |
| `bg`, `bgA`, `bgMove` | 바탕을 그 색으로 물들임(기본 진하기 0.22). 다음 비트까지 이어짐 |
| `flash` | 비트 시작 섬광. `true` 흰색, `"black"` 검은 화면 컷, 톤 이름이면 그 색 |
| `retone:{톤:[id...]}` | 여러 요소 색을 한 번에 바꿈 |
| `cut:true` | 이 비트의 바뀜을 즉시 적용(되돌리기, 장면 재시작) |
| `move` | 이 비트의 움직임 시간(초). 느린 재생에 씀 |
| 요소 `set`의 `move` | 그 요소만 다른 움직임 시간(초). 그 비트에만 적용. 긴 이동과 짧은 변화를 한 비트에 같이 둘 때 씀 (morph) |
| `again:{from,to,speed,keepTitle}` | 앞 비트 `from`~`to`를 다시 재생. `from` 직전 상태로 즉시 되돌린 비트 하나와 재생 비트가 생김. `speed:.45`면 두 배 넘게 느림. 이 비트의 `cap`은 되돌린 화면에 붙음 |

### morph 요소 추가 상태

| 키 | 뜻 |
|---|---|
| `enter` | 처음 나타날 때 방향: `left` `right` `up` `down` `drop`(위에서 떨어지며 튐) `pop`(크기 0에서) |
| `exit` | `hide`될 때: `left` `right` `up` `down` `scatter`(흩어짐) `shrink` |
| `path:[[x,y]...]`, `u`, `trail` | 요소 정의에 경로를 주면 `u`(0~1)가 경로 위 위치. 처음 나타날 때 0에서 출발. `trail:true`면 지나온 선을 그림 |
| `v0`, `frac0`, `u0`, `p0` | 처음 나타날 때 시작값(숫자가 0부터 세며 등장) |
| `vease`, `vdur`, `vsteps` | 숫자 변화 곡선과 시간. `io`(기본) `lin` `accel` `exp` `double` `step`. 그 비트에만 적용 |
| `ease` | 위치와 크기 움직임 곡선. `io` `out` `lin` `accel` `back` |
| `write:true` | text가 바뀔 때 지우고 다시 씀 |
| `em`, `emTone` | text 안 한 단어 강조 |

| 새 type | 상태 |
|---|---|
| `icon` | `x,y`(중심) `w`(크기) `shape` `label` `lp`(bottom, top, left, right) `fill` `lw`. shape: server db doc user cpu gpu cloud lock mail packet plane gear globe phone box bolt check cross clock atom hex queue chat search car chart. 비트 중간에 `shape`를 바꾸면 모양이 바뀜 |
| `burst` | `x,y` `r`(퍼지는 반경) `n`(개수) `pr`(점 크기) `p`(0~1 퍼진 정도) `keep`(끝에 남김) |
| `gauge` | `x,y,r,lw` `frac`(0~1 호) `v`,`pre`,`suf`,`d` 가운데 숫자 `label` 아래 글 |

### 장 사이 전환

장 JSON에 `"enter":"blur"`(일반 장은 `data-enter="blur"`). `flash` `black` `wipe`(위아래 띠가 닫혔다 열림) `blur` `pixel`(칸 단위로 드러남). 앞으로 넘어갈 때만 재생, 캡처와 검사에서는 꺼짐. 줌 허브가 걸린 장은 줌이 우선.

### 칸이 하나씩 차는 효과

칸마다 box 요소를 두고 `_d`로 시작 시각을 나눠 준다. 두 배씩 퍼지는 모양은 k번째 칸의 `_d = 전체 시간 × log2(k+1) / log2(칸 수)`. 예시 덱의 "폭증" 장.

`bars`와 `space`는 `morph` 위에 만든 장면이라 `els`와 비트별 `set`으로 요소를 더할 수 있다.

`tone` 값: `fg mut dim accent warn on c1 c2 c3 c4 c5`. 색은 전부 테마 변수(`--dm-*`)를 따른다.

## 전용 그림 장면

장면 종류에 없는 그림을 그 장 하나를 위해 코드로 그린다. `DeckMotion.register('name',(slide,data,kit)=>({beats:[초...],draw(t){...}}))`로 등록하고 `<section data-motion="name">`으로 쓴다. 예시는 `examples/motion-custom.src.html`(재시도로 부하가 두 배씩 느는 과정과 재시도 조건을 바꾼 결과).

**쓰는 경우** (2026-12-01 소유자 확인). 같은 내용을 morph로 만든 장(예시 덱 "폭증": 숫자 하나와 칸 128개)과 전용 그림으로 만든 장을 나란히 놓고 비교했다. 움직임은 비슷했고 차이는 무엇을 그렸느냐에서 났다. 장을 짤 때 "이 내용을 morph로 그리면 화면에 무엇이 남는가"를 먼저 적어 보고, 답이 상자와 숫자뿐이면 전용 그림으로 간다.

- 값이 실제 데이터나 계산에서 나오는 그래프: 점들과 맞춘 선, 확률 곡선, 초 단위 부하
- 조건 하나를 바꾸면 여러 요소가 같이 바뀌는 내용: 기준선을 옮기면 점 색, 영역, 집계가 함께 바뀜
- 원인이 화면에 보여야 하는 내용: "왜 늘어나는가"를 자막이 아니라 그림이 설명해야 할 때

**그리는 기준**

- 숫자는 적어 넣지 않고 계산한다. 덱 안에서 모델을 맞추거나 모의 실험을 돌려 그 결과로 그린다. 가정(요청 수, 한도, 재시도 조건)은 장 JSON에 두고 화면에 작은 글로 적는다
- 그림이 무대를 채운다. 그래프 영역은 가로 1600px 안팎, 세로는 제목 아래부터 자막 위까지. 작은 요소 서너 개와 빈 바탕으로 두지 않는다
- 요소를 연결한다. 한 값이 바뀌면 그 값에 달린 선, 색, 숫자가 같은 `t`에서 함께 바뀐다
- 눈금을 값에 맞춰 움직인다. 값이 커지면 세로 눈금이 줄어 기준선이 내려가는 식으로, 크기 변화를 화면 전체로 보인다
- 앞 비트의 그림을 지우지 않고 흐리게 남긴 뒤 다음 조건의 결과를 같은 좌표에 겹친다
- 화면 방식은 덱과 같게 둔다. 색은 `getComputedStyle(slide)`로 `--dm-fg`, `--dm-mut`, `--dm-accent`, `--dm-warn`을 읽는다. 그래야 밝은 방식과 어두운 방식(`palette:"dark"`)에서 같은 코드가 돈다. 그라디언트는 넣지 않는다. 빛 번짐은 어두운 방식일 때만(`document.documentElement.classList.contains('dm-dark')`) 강조색 막대, 켜진 칸, 출력 점에 `shadowBlur` 16~30으로 넣고 밝은 방식에는 넣지 않는다(2026-12-06 소유자 결정). 제목은 `Head`, 큰 숫자와 글은 `kit.text`, 자막은 화면 아래 가운데 한 줄(기준선 1008)에 강조 한 단어

**코드 규칙**

- `draw(t)`는 `t`만 보고 그린다. `Date.now`, `requestAnimationFrame`, 시드 없는 난수 금지. 그래야 검사, PDF, 영상 캡처가 같은 화면을 얻는다
- 그래프 본체는 캔버스(`dm-canvas`, `slide.insertBefore(cv,kit.svg)`)에 그리고, 검사 대상이 되는 글자는 `kit.text`로 만든다
- 도구는 `DeckMotion.kit`의 `seg, eo, eio, lerp, hash, Head, starts`. 비트 시작 시각은 `starts(beats)`
- 비트 끝에서 멈춰 있는 동안에도 자막과 그림이 남아 있어야 한다(`t`가 비트 끝 시각과 같을 때 지우지 않는다)
- 장면 코드는 덱 생성 스크립트 옆 파일로 두고 `.src.html`에 넣는다. 다른 덱에서 다시 쓰이면 그때 런타임 장면으로 옮긴다

**3D로 그릴 때** (2026-12-06 소유자 요청). 예시는 `examples/motion-custom.src.html` 둘째 장(판 네 장으로 쌓은 신경망에 점을 넣으면 층마다 켜지는 칸이 달라짐, 값은 덱 안에서 학습시킨 모델의 것).

`solid`와 나누는 기준: `solid`는 판과 상자를 데이터로 놓고 카메라를 돌리는 장면이다. 판 위의 칸마다 계산값을 올리거나, 층 사이를 잇는 선의 굵기가 값이거나, 입력을 바꾸면 켜지는 경로가 달라지는 내용은 전용 그림으로 그린다. 깊이 방향에 실제 뜻이 없으면 3D로 세우지 않는다는 기준은 그대로다.

- 라이브러리 없이 투영 함수 하나로 그린다. 점 `(x,y,z)`를 yaw로 돌리고 pitch로 기울인 뒤 `k=DIST/(DIST+깊이)`를 곱해 화면 좌표를 얻고, 판과 칸은 네 꼭짓점을 투영해 채운다. 캔버스 2D라서 검사, PDF, 영상 캡처가 다른 장과 같은 방식으로 된다
- 이 방식이 맞는 것은 평평한 도형(판, 칸, 선, 점)을 쌓고 카메라가 위에서 내려다보는 구도다. 아래 판부터 차례로 그리면 가림 순서가 맞는다. 카메라가 판 아래로 내려가거나 입체가 서로 뚫고 지나가는 구도, 곡면, 재질과 조명은 이 방식으로 그리지 않는다(필요하면 만들기 전에 소유자에게 알림)
- 카메라는 `t`의 함수로 천천히 돈다(예시는 초당 0.042라디안, pitch 0.5 고정). 비트 끝에서 멈춰 있을 때는 같이 멈춘다. 과정을 보일 때 층 간격을 벌리고 끝나면 좁힌다
- 판은 덱의 카드 색을 약간 비치게(0.88) 채워 아래 판이 가려지게 한다. 켜진 칸은 값만큼 판 위로 띄운다. 빛 번짐은 어두운 방식에서만 켜진 칸에 넣는다
- 판 이름 같은 글자는 기울이지 않고 투영된 모서리 옆에 화면 기준으로 쓴다. 큰 숫자는 3D 안에 띄우지 않고 무대 오른쪽 위 고정 자리에 `kit.text`로 둔다
- 가장 아래 판의 아래 모서리가 자막 줄(기준선 1008)에 닿지 않게 중심을 잡는다. 층 간격을 벌린 상태로 확인한다

## 글자 길이 한계

장면마다 글자 자리가 고정돼 있어 길면 겹친다. 검사가 잡지만, 처음부터 아래 안에서 쓴다.

| 자리 | 한계 | 이유 |
|---|---|---|
| `sub`와 비트 `sub` (범례가 있는 timeline, map, bars) | 30자 안팎 | 범례가 제목 줄 오른쪽(x 1010 이후)에 그려져 긴 부제와 겹침 |
| timeline `groups[].name` | 4자 | 범례와 재배열 행 이름이 건수 숫자와 겹침 |
| map `levels[].label` | 4자 | 범례 라벨 오른쪽 100px에 건수가 붙음 |
| cards 한 줄 | 4장까지, 카드당 제목 한 줄과 본문 3줄 | 5장이면 칸이 좁아 단어가 끊김 |
| flow 선 | 이웃 열끼리 | 열을 건너뛰는 선은 가운데 노드를 가로지름 |

## 검증과 출력

보여 주기 전 점검(gstack 없이, Chrome만):
```bash
node scripts/motion-check.mjs <덱.html 절대경로> <출력 폴더>   # NN-장.비트.png, check.json, sheet.png
```
검사 0건이어도 `sheet.png`(멈춤 지점 전부를 한 장에 모음)를 눈으로 본다. 문제가 있으면 종료 코드 1. `--mid`를 붙이면 비트 중간 화면도 모음에 들어가 움직이는 도중(경로 이동, 세는 숫자, 전환)을 확인할 수 있다. 카메라로 화면 밖에 완전히 나간 글자는 검사하지 않는다.

표현 다양성 점검: `python3 scripts/motion-variety.py <덱.src.html>` (기준은 MOTION_WAYS.md "덱 구성표").

PDF와 영상까지:

```bash
scripts/motion-capture.sh <덱 URL> <출력 폴더> --pdf 덱.pdf --video 덱.mp4 --fps 30
```

- 모든 멈춤 지점에서 글자 겹침, 화면 밖, 카드 넘침을 검사해 `check.json`에 남김. 0건이어도 멈춤 지점 PNG를 눈으로 확인
- `carousel`은 겹침이 의도된 장면이라 검사 제외
- 영상에는 소리가 없음

브라우저 콘솔에서 `deckMotion.check()`, `deckMotion.goStop(n)`, `deckMotion.seek(초)` 사용 가능. 주소의 `#3.2`는 3번 슬라이드 2번 비트.

## 발표 전 점검

- 글꼴을 CDN으로 불러오면 인터넷이 끊길 때 시스템 글꼴로 바뀜. 현장이 불확실하면 글꼴을 덱과 같은 폴더에 둠
- 대체 자료로 PDF를 함께 준비
