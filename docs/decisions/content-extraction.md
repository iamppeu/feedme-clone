# 웹 페이지 본문 추출

## Decisions

- 웹 페이지의 본문 추출과 Markdown 변환은 defuddle로 합니다. 사용자가 정한 필수 라이브러리입니다.
- 페이지는 브라우저가 아니라 서버에서 가져옵니다. 추출에는 `defuddle/node`에 `linkedom`으로 만든 Document를 넘기고, `{ markdown: true }` 옵션을 씁니다.
- 제목, 저자, 날짜는 defuddle이 돌려준 값을 그대로 씁니다. 저자나 날짜가 비어 있으면 화면에서 그 자리를 감춥니다.

## Boundaries

- JavaScript로만 내용을 그리는 페이지(SPA)나 로그인이 필요한 페이지는 가져온 HTML로 추출할 수 있는 만큼만 다룹니다. 헤드리스 브라우저로 렌더링한 뒤 추출하는 방식은 이 결정의 범위 밖입니다.
- 제목에 붙는 사이트 접미사(예: "- 위키백과, 우리 모두의 백과사전")를 따로 다듬지 않습니다.

## Why

다른 사이트의 페이지를 브라우저에서 직접 가져오면 CORS에 막힙니다. 그래서 가져오기와 추출을 서버에서 합니다.

defuddle은 저자를 찾지 못하는 페이지가 많습니다. 저자 칸을 비워 두면 빈 줄처럼 보이므로 감춥니다.

## Reconsider when

- defuddle이 메이저 버전을 올리면서 `defuddle/node` 진입점이나 `markdown` 옵션을 바꿀 때

## Evidence worth preserving

- 2026-12-09, defuddle 0.19.13과 linkedom 0.18.15로 실제 페이지 다섯 곳(stephango.com, 한국어 위키백과, react.dev, example.com, Hacker News)을 확인했습니다. 다섯 곳 모두 제목과 Markdown이 나왔고, 저자는 stephango.com과 위키백과 두 곳에서만 나왔습니다.
- defuddle README에는 `defuddle/node`를 쓰려면 `package.json`이 `"type": "module"`이어야 한다고 적혀 있습니다. 하지만 Next(Turbopack) 번들 안에서는 이 설정 없이도 동작했으므로 `package.json`을 바꾸지 않았습니다.
- 한국어 위키백과 문서 하나의 Markdown은 약 3만 자였습니다. 인코딩된 링크 주소가 길이의 대부분을 차지합니다.
