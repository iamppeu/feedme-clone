# 저장한 글의 글자 수가 목록과 상세에서 다르게 나올 수 있음

- 증상: 이모지처럼 서로게이트 쌍이 있는 본문은 목록의 "N자"와 상세 배지의 글자 수가 다르다.
- 근거: `code-review low` 지적(2026-12-10). 테스트한 글(stephango.com, example.com)에는 차이가 없었다.
- 추정 원인: 목록은 `saved_articles.markdown_length`(`char_length`, 코드 포인트)를 쓰고, 상세는 `features/converter/article-card.tsx`의 `markdown.length`(UTF-16)를 쓴다.
- 시도한 것: 없음.
- 다음 단계: 두 화면의 세는 기준을 하나로 맞춘다. 결과 카드를 `[...markdown].length`로 바꾸면 변환기 화면 숫자도 함께 바뀐다는 점을 확인한다.
