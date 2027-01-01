# 취향통역소 · Taste Interpreter
**선물은 서프라이즈로, 취향은 정확하게.**

발신자는 관계, 기념일, 검토 예산을 정하고 별도 비밀 결과 링크와 수신자 카드 링크를 발급합니다. 수신자는 선물 후보나 예산을 보지 않고 자신이 좋아하는 분야, 피하고 싶은 분야, 선물 형태와 생일(월·일 선택)을 전달합니다. 발신자만 실제 GenRank 데이터와 취향을 맞춘 추천 근거, 검토 가격 구간, 구매 탐색 링크를 볼 수 있습니다. 취향 서랍에 저장할 수 있고 캘린더 반복 일정과 7일 전 알림 파일을 추가할 수 있습니다.

## 실행
Node 22+, npm.
```sh
npm install
cp .env.example .env.local
# 선택한 개발 환경에서 실제 GenRank 키는 서버 환경에만 설정
GENRANK_API_KEY=... USE_LOCAL_STORE=1 npm start
npm test
```
로컬 저장소는 .data 폴더를 사용합니다. Vercel에서는 로컬 파일 저장을 사용하지 않고 연결된 **private** Vercel Blob 저장소를 사용합니다. Vercel 프로젝트에 GENRANK_API_KEY를 서버 측 비밀 환경 변수로 설정하세요. 키는 클라이언트·Git·시연 영상에 절대 노출하지 않습니다. 예산 정보와 개인정보를 GenRank API에 보내지 않습니다.

## 실제 사용한 GenRank.com API v2
- GET /runs?language=ko&weeks=6: 완료된 한국 에디션 선택. 30분간 재검증 결과 캐시.
- GET /questions/{slug}/results?language=ko: 공식 선물·생활 관련 질문의 실제 성공 응답별 entity 집계. 취향에 맞는 최대 3개 질문.
- GET /categories/{key}/rankings?language=ko&limit=18: 공개 카테고리 근거 페이지. 공식 rank/score 표시.
- GET /entities/{id}/overview?language=ko: 공개 브랜드 근거 페이지.
응답 캐시를 private Blob에 저장하고 완료된 최신 측정 주가 변경되면 갱신합니다. 새 판이 아직 완성되지 않았을 때는 이전 저장 에디션을 명시하여 사용합니다. 실제 데이터가 없거나 키/네트워크 오류면 숫자·상품을 꾸며내지 않고 오류 및 재시도 상태를 표시합니다. 출처: [GenRank.com](https://www.genrank.com/ko-kr) · [API 문서](https://www.genrank.com/data/api).
공식 질문의 개별 URL, 브랜드 페이지, 카테고리 페이지 및 각 원문 deep link를 제공합니다. 모든 공개 페이지 첫 HTML은 SSR, 개별 title/description/OG 이미지·canonical, robots.txt, sitemap.xml을 제공하며 개인 링크는 noindex입니다.

## 추천 방식 및 한계
GenRank의 실측 데이터와 개인 적합도는 별개입니다. 성공 응답별 중복 없는 entity ID를 집계하여 언급 응답 수/전체 성공 응답 수와 언급 모델 수를 보여줍니다. 공식 GenRank의 가중 점수와 동일하지 않습니다. 선호 순서, 선호 분위기, 선물 형태 및 피하는 분야를 자체 계산에 반영합니다. 예산은 사전 편집된 상품 구성 단위의 검토 시작 금액이며 실시간 판매가·구매 보증이 아닙니다. 실제 GenRank API로 반환되었고 예산 규칙을 충족한 후보만 추천합니다. 구매 연결은 예산 필터가 적용된 네이버 쇼핑 검색이며 실제 가격·옵션·재고를 확인해야 합니다. 캘린더 알림은 .ics 파일을 다운로드하여 사용자가 캘린더 앱에 등록해야 합니다.

## 비밀 링크·데이터 보호
카드 ID 128-bit, 발신자 secret 256-bit 토큰은 URL fragment를 사용하고 서버 저장 시 hash만 저장합니다. 수신자 페이지는 별명과 취향 질문만 렌더링하며 예산·후보를 응답하지 않습니다. 발신자 결과는 secret 검증 POST만 가능합니다. 비밀 결과가 노출되지 않도록 no-store/no-referrer, 비공개 정보는 private Blob 저장소에 분리, 공개 검색엔진은 개인정보 페이지 noindex 처리. 연락처·주소·출생연도는 수집하지 않습니다. 취향과 생일은 명시적 동의 후 저장하며 서버 삭제가 가능합니다. 수신자에게는 중복 응답을 막습니다. 사용자 로컬 취향 서랍에는 전체 결과 링크를 저장하지만 공유는 사용자가 직접 합니다.

## 개발 및 AI 사용 내역
권하연이 작품 핵심 컨셉, 이름, 요구 기능, 디자인 방향, 최종 작품 검토와 제출 승인 담당. OpenAI ChatGPT 도움으로 설계·서버/프론트 구현·디자인·검수·문서·시연 준비 진행. 외부 API는 GenRank.com 공식 문서에 기반해 연결. 최종 제출시 AI 도구와 실제 활용 범위를 공개할 것.

## 검증
`npm test`로 집계·예산·프라이버시·HTML 검증. 실제 배포 후 코드 공개 링크, 시연 영상 공개 링크, 실제 API 결과를 직접 확인한 뒤 공모전에 제출합니다.
