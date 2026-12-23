# 지니 HI API 명세 (v1)

- 기본 경로: `/v1` (URI 버전). 인증: `Authorization: Bearer <accessToken>`. 표시가 없으면 로그인 필요.
- 모든 응답은 공통 형식으로 감싸진다.
  ```json
  { "statusCode": 200, "success": true, "message": null, "data": { ... }, "meta": { "page": 1, "limit": 20, "totalPage": 3, "totalCount": 52 } }
  ```
  에러: `{ "statusCode": 400, "success": false, "message": "사람이 읽을 수 있는 한국어 메시지" }`
- 목록 API는 `page`, `limit` 쿼리를 받고, `data`는 배열이며 `meta`에 페이지 정보가 온다.
- 날짜는 ISO 8601 문자열(UTC). 남은 시간은 클라이언트가 `expiresAt - now`로 계산한다.

## 공통 규칙

- **전화번호 해시**: 숫자만 남기고 `+82`/`82`로 시작하면 `0`으로 바꾼다. 그 결과가 `00`으로 시작하면(예: `+82 010-...`) 앞의 `0` 하나를 뺀다. 예: `+82 10-1234-5678`, `+82 010-1234-5678` → `01012345678`. 그 문자열의 SHA-256 소문자 hex가 `telHash`다. 앱은 연락처 원래 번호를 서버로 보내지 않고 해시만 보낸다.
- **1촌**: 나와 상대가 모두 가입했고, 서로의 연락처(동기화된 해시)에 상대 번호가 있는 경우.
- **2촌**: 1촌의 1촌 중 나 자신과 1촌을 뺀 사람.
- **차단**: 내가 차단한 번호의 사용자, 그리고 나를 차단한 사용자와는 질문을 주고받지 않는다.
- **지역**: 질문자가 지역 설정을 켰으면, 받는 사람이 지역 설정에서 정한 위치가 질문자 반경 안에 있을 때만 전달한다. 위치가 없는 사람은 받지 않는다. 꺼져 있으면 제한하지 않는다.
- **질문 답변 기간**: 등록 후 24시간(`expiresAt`). 지나면 답변을 쓸 수 없다.
- **동네 질문** (`scope=LOCAL`): 지인이 아니어도, 질문할 때의 질문자 현재 위치에서 반경(1/3/5km) 안에 지역 설정 위치가 있는 사용자에게 전달한다. 차단 관계·비활성 사용자는 뺀다. 지역 설정 위치가 없는 사용자는 받지 않는다. 동네 사용자의 `degree`는 `0`이다.
- **답변 권한**: 그 질문을 전달받은 사람만 답변할 수 있다. (동네 질문은 질문 뒤에 그 반경 안으로 지역을 설정한 사용자도 답변할 수 있다.) 질문 하나에 한 번만 답변한다. 
- **공개 범위**: 동네 질문만 공개(홈·검색·배너, 상세·답변 누구나 열람). 1촌·2촌 질문은 비공개로, 질문자와 전달받은 사람만 상세·답변을 볼 수 있다(그 밖에는 403 `질문을 전달받은 사람만 볼 수 있어요.`). 받은 질문·내 질문 목록에서만 보인다.
- **익명**: 질문자·답변자의 신원(번호, id)은 어떤 응답에도 내려가지 않는다. 답변자는 질문자 기준 `degree`(1 또는 2)로만 표시한다.

## 카테고리 (`category`)

| 값 | 이름 | 아이콘 파일 |
|---|---|---|
| FOOD | 맛집/카페 | cat_01_food.svg |
| SHOPPING | 쇼핑/구매 | cat_02_shopping.svg |
| HEALTH | 건강/의료 | cat_03_health.svg |
| LIFE | 생활/서비스 | cat_04_life.svg |
| BEAUTY | 뷰티/미용 | cat_05_beauty.svg |
| TRAVEL | 여행/숙박 | cat_06_travel.svg |
| CAR | 자동차/교통 | cat_07_car.svg |
| EDUCATION | 교육/학습 | cat_08_education.svg |
| FINANCE | 금융/재테크 | cat_09_finance.svg |
| HOUSING | 부동산/주거 | cat_10_housing.svg |
| DIGITAL | 디지털/IT | cat_11_digital.svg |
| SPORTS | 스포츠/여가 | cat_12_sports.svg |
| JOB | 직장/취업 | cat_13_job.svg |
| FAMILY | 육아/가족 | cat_14_family.svg |
| LAW | 법률/행정 | cat_15_law.svg |
| BUSINESS | 사업/창업 | cat_16_business.svg |

`GET /v1/question/categories` (로그인 불필요) → `[{ "value": "FOOD", "name": "맛집/카페" }, ...]`

---

## 1. 인증 `auth`

### POST /v1/auth/cert-code/send  (로그인 불필요)
```json
{ "tel": "01012345678", "type": "JOIN" }   // type: JOIN | LOGIN | CHANGE_TEL
```
- JOIN: 이미 가입한 번호면 400 `이미 가입된 번호입니다.`
- LOGIN: 가입하지 않은 번호면 404 `가입되지 않은 번호입니다.`
- CHANGE_TEL: 로그인 필요. 이미 다른 계정이 쓰는 번호면 400.
- 인증번호는 3분간 유효하다. 응답 `data: { "expireAt": "..." }`

### POST /v1/auth/sign-up  (로그인 불필요)
```json
{ "tel": "01012345678", "code": "123456", "agreePush": true }
```
- 03 화면 필수 약관 동의 후 호출한다. `agreePush`는 '새 질문·답변 알림 받기'(선택) 값이고, 새 질문·새 답변 알림 설정의 초기값이 된다.
- 응답: `SignInResponse`

### POST /v1/auth/sign-in  (로그인 불필요)
```json
{ "tel": "01012345678", "code": "123456" }
```
- 응답: `SignInResponse`

```json
// SignInResponse
{ "accessToken": "jwt...", "user": UserMe }
```

### POST /v1/auth/sign-out
```json
{ "fcmToken": "..." }   // 선택. 보내면 해당 기기 토큰을 지운다.
```

### DELETE /v1/auth/withdrawal
회원 탈퇴. 내 질문·답변·연락처·차단·알림·문의를 모두 지우고 계정을 삭제한다.

---

## 2. 사용자 `user`

### GET /v1/user/me → `UserMe`
```json
{
  "id": 1,
  "maskedTel": "010-****-5678",
  "createdAt": "2026-11-03T01:00:00.000Z",
  "region": { "enabled": true, "address": "경기 하남시 덕풍동", "latitude": 37.54, "longitude": 127.2, "radiusKm": 3 },
  "notification": { "service": false, "newQuestion": true, "newAnswer": true },
  "contactsSyncedAt": "2026-11-28T01:00:00.000Z"
}
```
`region.enabled=false`여도 마지막으로 정한 address/위경도/반경은 그대로 내려간다(없으면 null).

### PATCH /v1/user/tel
```json
{ "tel": "01099998888", "code": "123456" }   // CHANGE_TEL 인증번호
```
→ `UserMe`. 번호가 바뀌면 지인망도 새 번호 기준으로 다시 계산된다.

### PATCH /v1/user/region
```json
{ "enabled": true, "address": "경기 하남시 신장동", "latitude": 37.54, "longitude": 127.21, "radiusKm": 3 }
```
- `enabled=false`면 나머지는 생략할 수 있다.
- `radiusKm`: 1~20 정수.
→ `UserMe`

### PATCH /v1/user/notification
```json
{ "service": true, "newQuestion": true, "newAnswer": false }   // 바꿀 항목만 보내도 된다
```
→ `UserMe`

### GET /v1/user/data
```json
{ "questionCount": 4, "answerCount": 12 }
```

### DELETE /v1/user/data
내가 보낸 질문(달린 답변 포함)과 내가 쓴 답변을 모두 지운다. → `{ "questionCount": 0, "answerCount": 0 }`

---

## 3. 연락처·지인망 `contact`

### PUT /v1/contact/sync
```json
{ "telHashes": ["sha256hex", "..."] }   // 최대 10,000개. 내 번호 해시는 서버가 무시한다.
```
- 내 연락처 해시 목록을 통째로 바꾼다. (가입 직후, '지인망 새로 받아오기' 때 호출)
→ `ContactSummary`

### GET /v1/contact/summary → `ContactSummary`
```json
{ "syncedAt": "2026-11-28T01:00:00.000Z", "contactCount": 312, "firstDegreeCount": 23, "secondDegreeCount": 40 }
```

### GET /v1/contact/block
```json
[ { "id": 3, "name": "박지영", "maskedTel": "010-7712-****", "createdAt": "..." } ]
```

### POST /v1/contact/block
```json
{ "telHash": "sha256hex", "name": "박지영", "maskedTel": "010-7712-****" }
```
- 이름과 가린 번호는 앱이 기기 연락처에서 만들어 보낸다(목록 표시용). 같은 해시를 다시 보내면 409.
→ 차단 항목 1개

### DELETE /v1/contact/block/:id
차단을 해제한다.

---

## 4. 질문·답변 `question`

### 질문 객체

```json
// QuestionListItem (홈, 검색, 받은 질문, 내 질문 목록)
{
  "id": 10,
  "category": "FOOD",
  "content": "미사역 근처에 아이랑 가기 좋은 브런치 카페 있을까요?",
  "imageUrls": ["https://..."],
  "createdAt": "...",
  "expiresAt": "...",
  "isExpired": false,
  "viewCount": 3200,
  "answerCount": 7,
  "recipientCount": 63,          // 전달된 사람 수 (관계망 63명에게 전달됨)
  "scope": "NETWORK",            // NETWORK(지인망) | LOCAL(동네 질문)
  "degree": 2,                   // 질문자가 고른 범위 (1촌 / 2촌, 동네 질문은 0)
  "locationName": null,          // 동네 질문 위치 "서울 강동구 암사동". 지인 질문은 null
  "radiusKm": null,              // 동네 질문 반경 (km). 지인 질문은 null
  "myDegree": 1,                 // 받은 질문 목록·상세에서 내가 전달받은 질문일 때: 질문자가 나에게 몇 촌인지(동네 질문은 0). 그 밖에는 null
  "isAnsweredByMe": false,       // 받은 질문 목록에서만 의미 있음
  "newAnswerCount": 2            // 내 질문 목록에서만: 내가 아직 안 읽은 답변 수. 그 밖에는 0
}
```

```json
// QuestionDetail
{
  ...QuestionListItem,
  "isMine": true,
  "canAnswer": false,            // 전달받았고, 아직 답변 안 했고, 기간이 남았을 때 true
  "myAnswer": null,              // 내가 쓴 답변이 있으면 Answer
  "firstDegreeCount": 23,        // 내 질문일 때만. 아니면 null
  "secondDegreeCount": 40,       // 내 질문일 때만. 아니면 null
  "localCount": 0                // 내 질문일 때만: 전달된 동네 사용자 수. 아니면 null
}
```

```json
// Answer
{
  "id": 5,
  "content": "미사호수공원 앞 카페 거리 추천해요!",
  "imageUrls": [],               // 첨부 사진 URL (최대 3장)
  "degree": 1,                   // 질문자 기준 답변자 촌수 → "1촌 지인" (0 이면 "동네 이웃")
  "createdAt": "...",
  "helpfulCount": 0,
  "isHelpfulByMe": false,
  "isNew": true,                 // 질문자가 아직 안 읽은 답변 (질문자가 볼 때만 true일 수 있다)
  "isMine": false
}
```

### POST /v1/question  (multipart/form-data)
| 필드 | 설명 |
|---|---|
| content | 필수, 1~500자 |
| category | 필수, 카테고리 값 |
| scope | 선택, `NETWORK`(기본) 또는 `LOCAL`(동네 질문) |
| degree | `scope=NETWORK`일 때 필수, `1` 또는 `2` |
| latitude, longitude | `scope=LOCAL`일 때 필수, 질문자의 현재 위치 |
| radiusKm | `scope=LOCAL`일 때 선택, `1`·`3`·`5` (기본 3) |
| images | 선택, 이미지 파일 최대 3장 (jpg/jpeg/png) |

- 받을 사람이 0명이어도 질문은 등록된다. 이때 `firstDegreeCount`, `secondDegreeCount`는 0이다.
- 응답:
```json
{ "id": 10, "firstDegreeCount": 23, "secondDegreeCount": 40, "localCount": 0, "locationName": null, "expiresAt": "..." }
```
`degree=1`이면 `secondDegreeCount`는 0이다. 동네 질문은 `localCount`에 전달 수, `locationName`에 서버가 좌표로 찾은 주소가 온다(못 찾으면 null).
- 동네 질문 푸시: 제목 `근처에서 도움을 요청했어요`, 본문 `[암사동] 질문 미리보기`.

### GET /v1/question  (홈·검색, 로그인 불필요)
쿼리: `category`(선택), `keyword`(선택, 내용 검색), `page`, `limit`
- **동네 질문만**, 최신순. 1촌·2촌 질문은 나오지 않는다. 차단 관계와 상관없이 공개한다(익명이므로).
- 로그인했고 지역 설정 위치가 있으면 내 위치가 질문 반경 안에 드는 질문(과 내 질문)만 준다. 그 밖에는 모든 동네 질문.
→ `QuestionListItem[]`

### GET /v1/question/popular  (홈 배너, 로그인 불필요)
- 답변 기간이 남은 동네 질문 중 조회수 상위 3개. 없으면 최근 7일 동네 질문 중 조회수 상위 3개. 위치 조건은 홈 목록과 같다.
→ `QuestionListItem[]`

### GET /v1/question/received
쿼리: `status` = `ALL`(기본) | `UNANSWERED`(기간 남았고 내가 답변 안 함) | `ANSWERED`(내가 답변함) | `EXPIRED`(기간 끝났고 내가 답변 안 함), `category`, `keyword`, `page`, `limit`
- 응답 `meta`에 `unansweredCount`가 추가된다(제목 옆 '4개 미답변').
→ `QuestionListItem[]` (`myDegree`, `isAnsweredByMe` 포함)

### GET /v1/question/mine
쿼리: `status` = `ALL`(기본) | `ACTIVE`(답변 받는 중) | `CLOSED`(종료), `page`, `limit`
→ `QuestionListItem[]` (`newAnswerCount` 포함)

### GET /v1/question/mine/stats
```json
{ "questionCount": 4, "answerCount": 20, "newAnswerCount": 2 }
```

### GET /v1/question/:id  (로그인 불필요, 로그인하면 내 정보가 반영됨)
- 조회수를 1 올린다(질문자 본인은 제외).
→ `QuestionDetail`

### DELETE /v1/question/:id
내 질문만 지울 수 있다.

### GET /v1/question/:id/answers  (로그인 불필요)
쿼리: `sort` = `LATEST`(기본) | `HELPFUL`, `page`, `limit`
- 질문자 본인이 조회하면 그때 받은 답변을 모두 읽음 처리한다(응답에서는 읽기 전 상태대로 `isNew`가 내려간다).
→ `Answer[]`

### POST /v1/question/:id/answers  (multipart/form-data)
| 필드 | 설명 |
|---|---|
| content | 필수, 1~1000자 |
| images | 선택, 이미지 파일 최대 3장 (jpg/jpeg/png) |

- 사진이 없으면 JSON `{ "content": "..." }`으로 보내도 된다(구버전 앱).
- 권한 없음 403 `이 질문에 답변할 수 없어요.` (동네 질문은 `질문한 동네 근처의 지니 사용자만 답변할 수 있어요.`), 기간 끝남 400 `답변 시간이 끝난 질문이에요.`, 이미 답변 409.
→ `Answer`

### DELETE /v1/question/answers/:answerId
내 답변 삭제.

### POST /v1/question/answers/:answerId/helpful
'도움돼요'를 누르거나 취소한다(토글). 자기 답변에는 누를 수 없다.
→ `{ "helpfulCount": 1, "isHelpfulByMe": true }`

---

## 5. 알림 `notification`

### POST /v1/notification/token
```json
{ "token": "fcm token", "platform": "ios" }   // ios | android
```
기기 FCM 토큰을 내 계정에 등록한다. 로그인 직후, 토큰 갱신 시 호출한다.

### DELETE /v1/notification/token
```json
{ "token": "fcm token" }
```

### GET /v1/notification  (알림 목록, 페이지)
```json
[ { "id": 1, "type": "NEW_QUESTION", "title": "새 질문이 도착했어요", "body": "미사역 근처에...", "questionId": 10, "inquiryId": null, "noticeId": null, "isRead": false, "createdAt": "..." } ]
```
`type`: `NEW_QUESTION` | `NEW_ANSWER` | `INQUIRY_REPLY` | `NOTICE`

### GET /v1/notification/unread-count → `{ "count": 3 }`
### PATCH /v1/notification/read-all
### PATCH /v1/notification/:id/read

푸시 `data` 페이로드: `{ "type": "NEW_QUESTION", "questionId": "10" }` (문의 답변은 `{ "type": "INQUIRY_REPLY", "inquiryId": "3" }`, 공지는 `{ "type": "NOTICE", "noticeId": "2" }`)

알림 설정과의 관계: `NEW_QUESTION`은 `notification.newQuestion`, `NEW_ANSWER`는 `newAnswer`, `NOTICE`/`INQUIRY_REPLY`는 `service`가 켜져 있을 때만 푸시를 보낸다. 알림 목록에는 설정과 상관없이 쌓인다.

---

## 6. 지도 `map` (카카오 로컬 API)

### GET /v1/map/search?query=하남시 신장동
```json
[ { "name": "하남시청", "address": "경기 하남시 신장동 520", "latitude": 37.53, "longitude": 127.21 } ]
```
주소·장소 검색. 최대 15개.

### GET /v1/map/reverse-geocode?latitude=37.54&longitude=127.21
```json
{ "address": "경기 하남시 신장동" }
```
행정동 기준 '시도 시군구 동'.

---

## 7. 고객지원

### GET /v1/notice  (로그인 불필요) → `[{ "id", "title", "content", "createdAt" }]` 최신순, 페이지
### GET /v1/notice/:id  (로그인 불필요)

### POST /v1/inquiry  (multipart/form-data)
| 필드 | 설명 |
|---|---|
| content | 필수, 1~1000자 |
| images | 선택, 최대 3장 |

### GET /v1/inquiry  내 문의 목록(최신순, 페이지)
```json
[ { "id": 3, "content": "...", "imageUrls": [], "status": "WAITING", "replyContent": null, "repliedAt": null, "createdAt": "..." } ]
```
`status`: `WAITING`(답변 대기) | `DONE`(답변 완료)

### GET /v1/inquiry/:id  내 문의 상세 (위와 같은 객체)

### 관리자 (role=ADMIN)
- `GET /v1/inquiry/admin/all?status=` 전체 문의
- `PATCH /v1/inquiry/admin/:id/reply` `{ "replyContent": "..." }` → 작성자에게 `INQUIRY_REPLY` 알림
- `POST /v1/notice`, `PATCH /v1/notice/:id`, `DELETE /v1/notice/:id` (공지 등록 시 `notify: true`면 전체 `NOTICE` 알림)
- `GET /v1/user/admin/all` 회원 목록, `PATCH /v1/user/admin/:id` `{ "isActive": false }`
- `DELETE /v1/question/admin/:id` 질문 강제 삭제

## 8. 기타 (기존 유지)
- `GET /v1/terms?type=SERVICE` 약관 내용 `{ "type", "content" }`, `GET /v1/terms/page?type=SERVICE` 약관 HTML(웹뷰용)
  - `type`: `SERVICE`(서비스 이용약관) | `PRIVACY`(개인정보 처리방침) | `CONTACT`(연락처(지인망) 연결 동의)
  - 관리자: `PATCH /v1/terms` `{ "type": "SERVICE", "content": "..." }`
- `GET /v1/version` 앱 버전

---

## 운영 설정 (.env)

| 변수 | 설명 |
|---|---|
| `DATABASE_*` | **지니 HI 전용 DB**를 지정한다. 직할시 DB(jikhalsi)를 가리키면 안 된다. |
| `DATABASE_SYNCHRONIZE` | `true`일 때만 엔티티 구조를 DB에 자동 반영한다. 새 DB를 처음 만들 때만 켜고, 운영에서는 끈다. |
| `JWT_SECRET`, `CIPHER_IV`(16자), `CIPHER_SECRET` | 직할시와 다른 값을 쓴다. CIPHER 값을 바꾸면 저장된 번호를 복호화할 수 없으니 운영 시작 후에는 바꾸지 않는다. |
| `SOLAPI_*` | 인증번호 문자 발송 |
| `TEST_TEL`, `TEST_CODE` | 스토어 심사용 번호. 문자 없이 `TEST_CODE`(기본 `000000`)로 가입·로그인된다. |
| `KAKAO_REST_API_KEY` | 지도 검색·주소 변환 |
| `AWS_*`, `AWS_S3_BUCKET` | 질문·문의 사진 업로드 |
| `GOOGLE_APPLICATION_CREDENTIALS` | 지니 HI Firebase 서비스 계정 JSON 경로 (푸시) |
