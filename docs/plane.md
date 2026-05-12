# OdiTrail 개발 계획

## 1. 서비스 방향

OdiTrail은 혼잡도를 피해 여유로운 여행 코스를 추천하고, 장소별 공식 오디오와 OdiTrail 자체 해설을 들으며, 여행 후 기록과 공유까지 이어지는 오디오 중심 여행 서비스다.

핵심 흐름은 다음과 같다.

```txt
Splash / Onboarding
→ Home
→ 날짜 기반 추천 또는 관광지 직접 선택
→ Result
→ 코스 확정
→ CourseSpotDetail
→ JourneySummary
→ MyTrips
→ 공유
```

현재 MVP의 핵심은 다음 네 가지다.

1. 혼잡도 기반 코스 추천
2. 공식 오디오와 DB 해설 콘텐츠 제공
3. 여행 기록 저장 및 다시 열기
4. 공개 공유 URL과 카카오톡 공유

---

## 2. 현재 MVP 안정화 항목

`road-map.md` 기준으로 단기 안정화가 먼저 필요하다.

### 2.1 코드 위생

- 개발용 `console.log`는 `isDev` 조건으로 제한한다.
- UI에 남은 `anchor` 같은 내부 용어는 사용자 친화적인 표현으로 바꾼다.
- 오디오 URL 처리 로직은 공통 함수로 통합한다.
- 에러 처리는 `withFallback` 계열 유틸을 실제 API 호출부에 연결해 일관되게 처리한다.
- `sessionStorage` / `localStorage` 직접 접근은 `tripStore`와 session 유틸을 통해 정리한다.

### 2.2 Result 화면

- 코스 장소 수, 예상 소요 시간, 공식 오디오 가능 장소 수를 상단 요약에 표시한다.
- "이 코스로 여행할게요" CTA를 명확히 유지한다.
- 코스 생성 로직은 `src/utils/generateCourse.js`에서 관리한다.
- 기존 course item 구조는 유지한다.
- 점심과 휴식은 기본 코스 생성 단계에서 일정 슬롯으로 만들고, 이후 카카오 로컬 API로 실제 식당/카페 장소로 치환한다.
- 카카오 로컬 후보가 없으면 `isLocalSearchFallback` 상태로 남겨 상세 화면에서 직접 확인 안내와 카카오맵 검색 링크를 제공한다.
- Result와 CourseSpotDetail 지도는 관광지, 점심, 휴식 마커 색상을 다르게 표시한다.

### 2.3 여행 진행과 저장

- `currentTrip`, `currentIndex`는 `tripStore`에서 관리한다.
- `CourseSpotDetail`은 현재 코스의 진행률과 현재 장소를 보여준다.
- 마지막 장소에서는 `JourneySummary`로 이동한다.
- `savedTrips`는 새로고침 후에도 유지되게 저장한다.
- 저장된 여행은 `MyTrips`에서 상세 보기와 여행 다시 열기를 지원한다.

---

## 3. 데이터 구조 계획

`docs/oditrail_db.sql` 기준 현재 DB 핵심 테이블은 `experience_contents`다.

### 3.1 experience_contents 역할

```txt
공식 오디오 매칭
OdiTrail 자체 해설
TTS 대본
미션 / 질문
지도 연동용 좌표
앱 표시용 이미지와 태그
```

### 3.2 주요 컬럼

```txt
id
region
title
api_title
odii_tid
odii_tlid
has_official_audio
category
difficulty
duration_min
lat
lng
intro
story
tts_script
tts_rate
tts_pitch
mission
question
tags
thumbnail_url
image_url
sort_order
is_active
```

### 3.3 오디오 콘텐츠 원칙

- 공식 mp3가 있으면 공식 오디오를 먼저 보여준다.
- DB의 `tts_script`가 있으면 TTS는 `story`가 아니라 `tts_script`를 읽는다.
- `tts_script`가 없을 때만 `story`를 fallback으로 사용한다.
- `odii_tid`, `odii_tlid`, `has_official_audio`를 DB에서 관리해 `audioSpots.js` 의존도를 줄인다.
- AI스러운 TTS 문제는 API 교체보다 먼저 대본 품질, 문장 길이, 쉼표, 속도, 피치 조정으로 완화한다.

### 3.4 좌표 데이터

- `lat`, `lng`는 카카오맵 API 적용의 전제 조건이다.
- 실시간 좌표 변환보다 DB에 미리 저장하는 방식을 우선한다.
- 카카오 로컬 API는 좌표 보강용 배치 또는 관리 도구에서 사용한다.

---

## 4. UX 단계별 계획

### 4.1 첫 진입

- Splash에서 `OdiTrail`과 "여유로운 여행을, 당신만의 속도로"를 보여준다.
- Onboarding은 3장으로 구성한다.
- 현재 요구사항 기준으로 접속할 때마다 온보딩을 보여준다.

### 4.2 홈

- 상단 문구는 `OdiTrail`, "여유로운 여행을 시작해보세요"를 사용한다.
- CTA는 두 개로 정리한다.
  - 혼잡도 기반 자동 추천 → DateSearch
  - 원하는 관광지 직접 선택 → RegionSelect

### 4.3 Result

- 추천 근거와 코스 미리보기를 보여준다.
- 사용자가 확정하면 현재 코스를 `currentTrip`으로 저장한다.
- 이후 `/course-spot/0`으로 이동한다.

### 4.4 CourseSpotDetail

- `currentTrip`과 `currentIndex`를 기준으로 현재 장소를 표시한다.
- 진행률은 `2 / 5` 형태로 보여준다.
- 공식 오디오 영역은 유지한다.
- 다음 장소 버튼으로 `currentIndex + 1` 처리한다.
- 마지막 장소에서는 "여행 완료하기"로 `JourneySummary`에 진입한다.

### 4.5 JourneySummary

- "여행이 완료되었습니다"를 보여준다.
- 방문한 관광지 목록과 총 방문 장소 수를 표시한다.
- "나의 여행 기록에 저장하기" 버튼으로 `savedTrips`에 저장한다.
- 공유 버튼은 `shared_trips`에 코스 스냅샷을 저장한 뒤 `/shared/:id` 공개 URL을 만들고 카카오톡 공유를 실행한다.
- 카카오 공유에 실패하면 공유 링크를 클립보드에 복사하는 fallback을 제공한다.

### 4.6 MyTrips

- 저장된 여행 목록을 보여준다.
- 기록이 없으면 "아직 저장된 여행 기록이 없습니다"를 표시한다.
- 각 기록은 상세 보기와 여행 다시 열기를 지원한다.

---

## 5. 하단 탭 구조

하단 탭은 다음 구조로 유지한다.

```txt
홈
탐색
여행
저장
마이
```

역할은 다음과 같다.

| 탭 | 역할 |
|---|---|
| 홈 | 여행 시작 CTA |
| 탐색 | 지역/관광지 탐색, 추후 주변 탐색 |
| 여행 | 현재 진행 중인 코스 이어가기 |
| 저장 | 저장된 여행 기록 |
| 마이 | 설정, 프로필, 추후 확장 |

---

## 6. API 활용 계획

### 6.1 공공데이터 API

활용 영역:

- 관광지 혼잡도 예측
- 관광지 목록
- 연관 관광지
- 공식 오디오 가이드
- 공식 이미지

주의사항:

- 오디오 API는 429 제한이 있으므로 캐싱과 fallback이 필요하다.
- 동일 장소 반복 조회를 줄인다.
- 가능하면 `tid`, `tlid` 기반 조회를 우선한다.
- keyword fallback은 제한적으로만 사용한다.

### 6.2 Supabase DB

활용 영역:

- OdiTrail 자체 해설
- TTS 대본
- 미션과 질문
- 공식 오디오 매칭 정보
- 지도 연동용 좌표

현재 우선순위:

1. `experience_contents` 데이터 품질 보강
2. `tts_script` 문장 자연스러움 개선
3. `odii_tid`, `odii_tlid`, `has_official_audio` 매칭 보강
4. `lat`, `lng` 좌표 보강

### 6.3 카카오공유 API

활용 목적:

- 사용자가 생성한 코스나 여행 완료 기록을 카카오톡으로 공유한다.

적용 위치:

```txt
JourneySummary
MyTrips
```

구현 포인트:

- 공유 제목
- 코스 설명
- 대표 이미지
- 서비스 링크
- 공유받은 사용자가 열 수 있는 공개 URL

현재 구현 상태:

- `shared_trips` 테이블 구조와 RLS 정책은 `docs/oditrail_db.sql`에 추가되어 있다.
- JourneySummary와 SavedTripDetail에서 공유 버튼을 제공한다.
- 공유 시 `shared_trips`에 코스 스냅샷을 저장하고 `/shared/:id` URL을 생성한다.
- `/shared/:id`는 공유받은 사용자가 공개 코스를 확인하는 페이지다.
- 공유 이미지는 `VITE_PUBLIC_SITE_URL` 기준 절대 URL로 보정한다.
- `shared_trips` anon select 권한과 공개 대표 이미지 접근은 확인했다.

남은 확인:

- 실제 공유 버튼 클릭으로 insert, 카카오톡 공유 팝업, 수신 URL 열림을 E2E로 확인한다.
- 테스트 insert 후 불필요한 테스트 row는 정리한다.

주의사항:

- 현재 `savedTrips`는 로컬 저장소 기반이라 다른 사용자가 열 수 없다.
- 카카오 공유에는 공유 가능한 URL이 필요하다.
- 따라서 `shared_trips` 같은 서버 저장 구조가 필요하다.

권장 구조:

```txt
공유 버튼 클릭
→ shared_trips에 코스 스냅샷 저장
→ /shared/:id URL 생성
→ 카카오톡 공유
→ 수신자는 /shared/:id에서 코스 확인
```

우선순위: 구현 완료, 실사용 검증 필요.

공모전 발표에서 효과가 크고 구현 난이도 대비 임팩트가 좋다.

### 6.4 카카오 로컬 API

활용 목적:

- 관광지명 또는 주소를 좌표로 변환한다.
- 주변 식당/카페 검색에 활용한다.

적용 위치:

```txt
좌표 수집
지도 기능
주변 장소 탐색
코스 점심/휴식 슬롯 보강
```

구현 포인트:

- 실시간 호출보다 DB에 좌표를 미리 저장한다.
- `experience_contents.lat`, `experience_contents.lng`를 채운다.
- 클라이언트에서 직접 호출하지 말고 서버 또는 Edge Function을 통해 호출한다.
- 현재 MVP에서는 클라이언트에서 카카오 로컬 REST API를 호출해 좌표와 주변 식당/카페를 보강한다.
- 점심은 `FD6` 음식점 카테고리를 우선 검색하되 카페, 디저트, 베이커리, 아이스크림, 편의점, 식품판매 계열을 제외한다.
- 휴식은 `CE7` 카페 카테고리를 우선 검색하되 편의점, 마트, 주류 등은 제외한다.
- 기본 반경은 1200m, 적절한 후보가 없으면 2500m까지 fallback 검색한다.

우선순위: MVP 구현 완료, 후보 품질 실사용 튜닝 필요.

카카오맵 API를 제대로 쓰기 위한 선행 작업이다.

### 6.5 카카오맵 API

활용 목적:

- 추천 코스를 지도 위에 시각적으로 보여준다.

적용 위치:

```txt
Result
CourseSpotDetail
```

주요 기능:

- 코스 장소 마커 표시
- 방문 순서 표시
- 현재 방문 장소 표시
- 지도 범위 자동 조정
- 관광지, 점심, 휴식, 선택 장소의 마커 색상 구분
- 지도 상단 범례 표시

구현 포인트:

- 관광지별 `lat`, `lng`가 필요하다.
- 마커에 방문 순서를 표시한다.
- 좌표가 부족한 상태에서는 지도보다 좌표 보강이 먼저다.

우선순위: MVP 구현 완료, 모바일 실사용 화면 검증 필요.

---

## 7. 구현 우선순위

### 7.1 단기

1. 경주, 안동, 구미에서 코스 생성 실사용 테스트
2. 점심/휴식 카카오 로컬 후보 품질 튜닝
3. 공유 insert, 카카오 공유 팝업, `/shared/:id` 수신 페이지 E2E 확인
4. `npm run lint`, `npm run build` 통과 유지
5. DB `experience_contents`와 앱 매칭 점검
6. TTS 대본 품질 개선

### 7.2 공모전 발표용

1. 카카오 앱 등록과 Web 도메인 설정 최종 확인
2. 실제 기기에서 JourneySummary/SavedTripDetail 공유 버튼 테스트
3. 공유 수신용 `/shared/:id` 페이지 화면 polish
4. 대표 이미지와 코스 요약이 포함된 공유 메시지 최종 문구 점검
5. 발표용 시나리오: 코스 생성 → 여행 진행 → 기록 저장 → 카카오 공유

### 7.3 지도 확장

1. 카카오 로컬 API로 부족한 관광지 좌표 보강
2. DB에 `lat`, `lng` 저장
3. Result/CourseSpotDetail 지도 모바일 표시 검증
4. 코스 전체 동선이 과하게 돌아가지 않는지 점검
5. 장기적으로 이동 시간 기반 경로 최적화 검토

---

## 8. 권장 DB 확장

카카오공유 API까지 연결하려면 로컬 저장만으로는 부족하다.

추가를 고려할 테이블:

```txt
shared_trips
saved_trips
trip_answers
trip_reviews
```

우선 필요한 것은 `shared_trips`다.

예상 구조:

```sql
create table shared_trips (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date text,
  region text,
  spots jsonb not null,
  course jsonb not null,
  thumbnail_url text,
  created_at timestamptz default now()
);
```

MVP에서는 로그인 없이 공유 URL만 열 수 있는 구조가 가장 단순하다.

---

## 9. 지금은 하지 않을 것

- 실시간 위치 추적
- 자동 도착 감지
- 실시간 경로 재추천
- 이동시간 기반 경로 최적화
- 로그인 기반 마이페이지

이 기능들은 좌표, 권한, 서버 저장, 사용자 식별이 함께 필요하므로 현재 MVP의 코스 생성, 공유, 지도 흐름을 안정화한 뒤 진행한다.

---

## 10. 현재 진행 상태

완료된 주요 작업:

- 점심/휴식 슬롯을 일정 슬롯로 고정하고 카카오 로컬에서 실제 식당/카페로 치환한다.
- 점심 후보에서 카페, 디저트, 베이커리, 아이스크림, 편의점, 식품판매 계열을 제외한다.
- 후보가 없으면 직접 확인 안내와 카카오맵 검색 링크를 제공한다.
- 지도 마커를 관광지, 점심, 휴식, 선택 장소 색상으로 구분한다.
- `shared_trips` 기반 공유 저장 구조와 `/shared/:id` 수신 페이지를 추가했다.
- 카카오 공유 이미지는 공개 절대 URL로 보정한다.
- `npm run lint`, `npm run build` 통과 상태를 유지한다.

다음 방향:

OdiTrail의 다음 방향은 "공식 오디오와 DB 해설이 안정적으로 붙고, 점심/휴식 장소와 지도까지 자연스럽게 이어지는 코스 추천 앱"을 실사용 테스트로 안정화한 뒤, 카카오공유 E2E 검증과 DB 콘텐츠 품질 보강을 마무리하는 것이다.
