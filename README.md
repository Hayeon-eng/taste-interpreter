# 취향통역소 · Taste Interpreter
**선물은 서프라이즈로, 취향은 정확하게.**

## V3 심사 개선판 — 데이터부터 바로 확인

**실제 브라우저 캡처** (2027-01-01, 측정 주 2026-12-27)

| 데스크톱 1440×900 | 모바일 390×844 |
|---|---|
| ![데스크톱 실제 추천과 제외 비교](desktop-1440.jpg) | ![모바일 실제 추천과 제외 비교](mobile-390.jpg) |

- **[V3 서비스 시연 영상](https://taste-interpreter.vercel.app/video.html)** — 비교·취향 링크·예산 조작·6개 AI 근거를 확인.
- **[실제 첫 화면](https://taste-interpreter.vercel.app/)** — 가입 없이 예시 취향·예산을 바꾸면 SSR 실제 결과가 달라집니다.
- **[검증 증빙](https://taste-interpreter.vercel.app/evidence)** — 모바일 390×844 / 데스크톱 1440×900 실시간 viewport 및 실제 데이터 검증 링크.
- **[빈 추천 상태](https://taste-interpreter.vercel.app/?sample=cozy&budget=10000)** — 실제 가격 가이드로 1만원 예산에서 후보가 없는 경우, 임의 추천을 생성하지 않음을 확인.
- 사용자 시나리오: 생일까지 7일 남은 친구나 연인의 선물을 퇴근길에 5만원 예산으로 정할 사람. 취향을 비밀로 받고, 후보는 받는 사람에게 공개하지 않습니다.
- 독창성: GenRank 언급 최상위 후보라도 취향·가격 조건으로 제외될 수 있음을 직접 비교합니다. 2026-12-27 주의 향수 입문 질문에서 Byredo Blanche는 3/6 응답에서 언급되었지만 5만원 예산을 초과하여 제외, CK ONE은 2/6 언급에도 예산·향수 취향을 충족해 추천했습니다. 주얼리 회피를 선택한 경우 4/6 언급 J.Estina도 제외합니다. 각각 상품 자체 시세가 아닌 자체 검토 기준이며 측정 데이터를 조작하지 않았습니다.
- 실제 6개 AI 플랫폼: ChatGPT, 네이버 AI 브리핑, 네이버 AI탭, Claude, Gemini, 구글 AI 개요. 비교 카드의 AI별 언급을 열어 동일 질문에서 실제 모델별 언급 여부를 확인합니다.
- 재방문: 받은 취향 링크 보관, 7일 전 캘린더 알림, 새 완료 측정 주 확인 시 실시간 다시 추천. 별도 로그인이나 구독 서비스 필요 없음.

### 개별 SSR 메타데이터와 공식 원문
1. [질문](https://taste-interpreter.vercel.app/question/perfumes-someone-buying-first-fragrance-ko) — [GenRank 질문 원문](https://www.genrank.com/ko-kr/q/perfumes-someone-buying-first-fragrance-ko)
2. [브랜드](https://taste-interpreter.vercel.app/brand/ck-one) — [GenRank 엔터티 원문](https://www.genrank.com/ko-kr/e/ck-one)
3. [카테고리](https://taste-interpreter.vercel.app/category/products-beauty-fragrance) — [GenRank 카테고리 원문](https://www.genrank.com/ko-kr/c/products-beauty-fragrance)
4. [사이트맵](https://taste-interpreter.vercel.app/sitemap.xml) 및 페이지별 canonical, title, description, 동적 Korean OG PNG.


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
- GET /questions/{slug}/results?language=ko: 공식 선물·생활 관련 질문의 실제 성공 응답별 entity 집계. 취향에 맞는 최대 3개 질문과 회피 근거 1개를 비교. 회피 질문은 실제 추천에서 제외.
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
