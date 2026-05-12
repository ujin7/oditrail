# OdiTrail 발표 대비 코드 이해 가이드

이 문서는 OdiTrail 코드를 발표 전에 빠르게 이해하기 위한 설명서다.  
코드 전체를 외우기보다, 사용자 흐름을 따라가며 어떤 파일이 어떤 책임을 갖는지 이해하는 것을 목표로 한다.

---

## 1. 서비스 전체 흐름

OdiTrail의 핵심 사용자 흐름은 다음과 같다.

```txt
홈
→ 날짜로 추천 또는 지역/관광지 직접 선택
→ Result에서 하루 코스 생성
→ CourseSpotDetail에서 장소별 여행 진행
→ JourneySummary에서 여행 완료/저장/공유
→ Saved 또는 SharedTrip에서 다시 보기
```

라우팅은 `src/App.jsx`에서 관리한다.

주요 경로:

```txt
/result
/course-spot/:index
/journey-summary
/saved
/saved/:id
/shared/:id
```

발표용 설명:

> OdiTrail은 관광지 추천에서 끝나지 않고, 코스 생성, 여행 진행, 기록 저장, 공유까지 이어지는 흐름으로 구성했습니다.

---

## 2. 상태 관리

핵심 상태는 `src/stores/tripStore.js`에서 관리한다.

주요 상태:

```txt
selectedRegion: 사용자가 고른 지역
selectedSpot: 중심 관광지
selectedDate: 선택 날짜
selectedCourse: 생성된 코스
currentTrip: 현재 진행 중인 여행
currentIndex: 현재 몇 번째 장소인지
savedTrips: 저장된 여행 기록
```

이 상태들은 `localStorage`에도 저장된다.  
그래서 새로고침해도 선택한 관광지, 진행 중인 여행, 저장된 여행 기록이 유지된다.

발표용 설명:

> 사용자가 선택한 관광지, 생성된 코스, 현재 여행 진행 상태는 Zustand 기반 tripStore에서 관리하고, localStorage에 저장해 새로고침 후에도 이어갈 수 있게 했습니다.

---

## 3. 코스 생성 구조

코스 생성의 중심 파일은 `src/utils/generateCourse.js`다.

현재 기본 코스 생성 흐름:

```txt
1. 사용자가 고른 중심 관광지를 오전 장소로 넣음
2. 점심은 "점심 식사" 일정 슬롯으로 고정
3. 오후 관광지 후보를 점수로 선택
4. 휴식은 "휴식 / 카페" 일정 슬롯으로 고정
5. 오후 관광지 하나 더 선택
6. 야경/저녁 후보가 있으면 추가
7. 최소 코스 수가 부족하면 주변 산책 같은 fallback 추가
```

중요한 설계:

```txt
점심/휴식은 처음부터 실제 장소로 고르지 않는다.
먼저 일정 슬롯으로 만들고,
나중에 카카오 로컬 API로 실제 식당/카페로 치환한다.
```

이렇게 한 이유:

- 관광 데이터의 음식/카페 분류가 부정확할 수 있다.
- 카페나 아이스크림 가게가 점심으로 들어오는 문제를 줄일 수 있다.
- 실제 주변 식당/카페는 카카오 로컬 API가 더 잘 찾는다.

발표용 설명:

> 코스 생성은 먼저 관광지 중심의 큰 흐름을 만들고, 점심과 휴식은 일정 슬롯으로 둡니다. 이후 카카오 로컬 API를 통해 실제 주변 식당과 카페로 치환해 코스의 현실성을 높였습니다.

---

## 4. 카카오 로컬 보강

카카오 로컬 보강은 `src/utils/enrichCourseWithLocalPlaces.js`에서 처리한다.

이 파일이 하는 일:

```txt
1. 좌표 없는 관광지의 좌표를 카카오 키워드 검색으로 보강
2. 점심 슬롯을 찾음
3. 이전 장소 기준 주변 식당 검색
4. 휴식 슬롯을 찾음
5. 이전 장소 기준 주변 카페 검색
6. 조건에 맞는 장소가 있으면 코스 아이템으로 치환
7. 없으면 직접 확인 필요 상태로 남김
```

검색 반경:

```txt
기본: 1200m
fallback: 2500m
```

점심 후보에서 제외하는 예:

```txt
카페
커피
디저트
베이커리
아이스크림
편의점
마트
식품판매
주류
```

휴식 후보는 카페 계열을 중심으로 찾는다.

후보를 찾지 못하면:

```txt
isLocalSearchFallback: true
```

상태를 붙이고, 상세 화면에서 직접 확인 안내와 카카오맵 검색 링크를 제공한다.

발표용 설명:

> 카카오 로컬 검색 결과도 그대로 쓰지 않고, 점심에는 실제 식사 가능한 업종만 남도록 필터링했습니다. 후보가 없을 때는 앱이 실패한 것처럼 보이지 않도록 직접 확인 안내와 카카오맵 검색 링크를 제공합니다.

---

## 5. Result 화면

코스 생성은 `src/pages/Result.jsx`에서 실제로 실행된다.

핵심 흐름:

```js
const baseCourse = generateCourse(spot, relatedItems, spotItems)
const nextCourse = await enrichCourseWithLocalPlaces(baseCourse, spot)
```

역할 분리:

```txt
generateCourse:
  코스 뼈대 생성

enrichCourseWithLocalPlaces:
  카카오 로컬로 점심/휴식/좌표 보강
```

사용자가 코스를 확정하면:

```txt
currentTrip 저장
currentIndex = 0
/course-spot/0 이동
```

발표용 설명:

> Result 화면에서는 내부 추천 로직으로 기본 코스를 만든 뒤, 카카오 로컬 API로 실제 장소를 보강합니다. 사용자가 확정하면 currentTrip으로 저장하고 여행 진행 화면으로 이동합니다.

---

## 6. 여행 진행 화면

장소별 상세 화면은 `src/pages/CourseSpotDetail.jsx`다.

이 화면에서 하는 일:

```txt
현재 장소 표시
진행률 표시
지도 표시
공식 오디오 표시
DB 해설 표시
미션/질문 표시
점심/휴식 장소 정보 표시
다음 장소 이동
마지막 장소에서 여행 완료 화면 이동
```

관련 hook:

```txt
useOfficialAudio:
  현재 장소의 공식 오디오 조회

useCourseExperience:
  DB 해설, 미션, 질문 조회

useMissionProgress:
  미션 체크 상태 관리

useCourseAnswer:
  질문 답변 저장
```

발표용 설명:

> CourseSpotDetail은 여행 진행의 중심 화면입니다. currentTrip과 currentIndex를 기준으로 현재 장소를 보여주고, 오디오, 해설, 미션, 질문, 다음 이동까지 한 화면에서 처리합니다.

---

## 7. 지도

지도 컴포넌트는 `src/components/CourseMap.jsx`다.

좌표 정리는 `src/utils/courseMap.js`에서 한다.

현재 마커 색상:

```txt
관광지: 초록
점심: 주황
휴식: 파랑
선택 장소: 앰버
```

지도 기능:

```txt
코스 장소 마커 표시
방문 순서 표시
현재 장소 강조
코스 선 연결
지도 범위 자동 조정
마커 범례 표시
```

발표용 설명:

> 코스를 단순 목록으로만 보여주지 않고, 카카오맵 위에 방문 순서와 장소 유형을 색상으로 구분해 표시했습니다. 사용자는 관광지, 식사, 휴식 지점을 한눈에 볼 수 있습니다.

---

## 8. 공식 오디오와 DB 해설

오디오 관련 핵심 파일:

```txt
src/api/audioSpots.js
src/utils/audioUrl.js
src/hooks/course/useOfficialAudio.js
```

역할:

```txt
audioSpots.js:
  공식 오디오 후보 목록과 장소 매칭

audioUrl.js:
  API 응답에서 실제 오디오/이미지 URL 추출

useOfficialAudio.js:
  현재 장소의 공식 오디오 조회와 상태 관리
```

DB 해설 관련 핵심 파일:

```txt
src/utils/experience.js
src/hooks/course/useCourseExperience.js
```

DB에서는 장소별로 다음 정보를 관리한다.

```txt
intro
story
tts_script
mission
question
thumbnail_url
image_url
odii_tid
odii_tlid
has_official_audio
```

발표용 설명:

> 공식 오디오가 있는 장소는 관광공사 오디오를 우선 제공하고, 자체 DB 해설과 미션, 질문을 함께 제공해 단순 정보 전달이 아니라 체험형 여행 흐름을 만들었습니다.

---

## 9. 여행 완료와 저장

여행 완료 화면은 `src/pages/JourneySummary.jsx`다.

사용자가 할 수 있는 것:

```txt
여행 요약 확인
오늘의 느낌 선택
기억에 남은 장소 선택
한 줄 기록 작성
여행 저장
카카오 공유
```

저장된 여행 관련 화면:

```txt
src/pages/Saved.jsx
src/pages/SavedTripDetail.jsx
```

저장된 여행은 `savedTrips`에 들어가고, localStorage에 보존된다.

발표용 설명:

> 여행이 끝난 뒤에는 방문 장소 목록과 간단한 회고를 저장할 수 있습니다. 저장된 여행은 나중에 다시 열어볼 수 있고, 같은 코스를 다시 이어갈 수도 있습니다.

---

## 10. 공유

공유 관련 핵심 파일:

```txt
src/utils/sharedTrips.js
src/utils/kakaoShare.js
src/pages/SharedTrip.jsx
```

공유 흐름:

```txt
공유 버튼 클릭
→ createSharedTrip()
→ Supabase shared_trips에 코스 스냅샷 저장
→ /shared/:id URL 생성
→ Kakao.Share.sendDefault 실행
→ 받은 사람은 /shared/:id에서 코스 확인
```

각 파일 역할:

```txt
sharedTrips.js:
  Supabase shared_trips에 코스 저장/조회

kakaoShare.js:
  카카오 SDK 로드, 공유 메시지 생성, 공유 실행

SharedTrip.jsx:
  공유받은 사용자가 보는 공개 코스 페이지
```

카카오 공유 실패 시:

```txt
공유 링크를 클립보드에 복사하는 fallback 제공
```

발표용 설명:

> 로컬 저장소에만 있던 여행 기록은 다른 사람이 열 수 없기 때문에, 공유 시 Supabase의 shared_trips 테이블에 코스 스냅샷을 저장합니다. 그 뒤 공개 URL을 생성하고 카카오톡 공유 메시지에 넣어 전달합니다.

---

## 11. 발표 때 꼭 이해해야 할 파일

먼저 이해할 파일:

```txt
src/stores/tripStore.js
src/pages/Result.jsx
src/utils/generateCourse.js
src/utils/enrichCourseWithLocalPlaces.js
src/pages/CourseSpotDetail.jsx
```

공유까지 설명하려면 추가로 볼 파일:

```txt
src/pages/JourneySummary.jsx
src/utils/sharedTrips.js
src/utils/kakaoShare.js
src/pages/SharedTrip.jsx
```

지도 설명을 위해 볼 파일:

```txt
src/components/CourseMap.jsx
src/utils/courseMap.js
```

오디오 설명을 위해 볼 파일:

```txt
src/api/audioSpots.js
src/utils/audioUrl.js
src/hooks/course/useOfficialAudio.js
```

---

## 12. 발표용 한 문단 요약

OdiTrail은 혼잡도와 공식 오디오 데이터를 기반으로 중심 관광지를 추천하고, 선택된 관광지를 기준으로 하루 코스를 생성합니다. 코스 생성 후에는 카카오 로컬 API로 실제 주변 식당과 카페를 보강하고, 카카오맵 API로 코스를 시각화합니다. 여행 중에는 장소별 공식 오디오, DB 해설, 미션, 질문을 제공하고, 여행 완료 후에는 기록 저장과 카카오톡 공유까지 이어지도록 구성했습니다.

---

## 13. 예상 질문과 답변

### Q. 왜 점심과 휴식을 처음부터 실제 장소로 고르지 않았나요?

관광 데이터의 음식/카페 분류가 부정확할 수 있기 때문이다.  
먼저 코스 흐름 안에 점심/휴식 슬롯을 만들고, 실제 식당과 카페는 카카오 로컬 API로 찾는 방식이 더 안정적이다.

### Q. 카카오 로컬 결과를 그대로 쓰나요?

그대로 쓰지 않는다.  
점심에는 카페, 디저트, 베이커리, 아이스크림, 편의점, 식품판매 계열을 제외한다.  
휴식은 카페 계열 중심으로 필터링한다.

### Q. 주변 식당이나 카페를 못 찾으면 어떻게 되나요?

`isLocalSearchFallback` 상태로 남기고, 상세 화면에서 직접 확인 안내와 카카오맵 검색 링크를 보여준다.  
사용자가 앱이 실패했다고 느끼지 않도록 fallback UX를 제공한다.

### Q. 공유는 왜 Supabase에 저장하나요?

localStorage에 저장된 여행은 본인 브라우저에서만 볼 수 있다.  
다른 사람이 공유 링크를 열려면 서버에 코스 스냅샷이 있어야 하므로 `shared_trips` 테이블에 저장한다.

### Q. 공식 오디오가 없는 장소는 어떻게 하나요?

공식 오디오가 있으면 우선 제공하고, 없거나 부족한 경우 DB의 자체 해설, 미션, 질문으로 경험을 보완한다.

### Q. 지도 마커 색상을 나눈 이유는 무엇인가요?

코스 안에 관광지, 점심, 휴식이 섞여 있기 때문에 한눈에 구분할 필요가 있다.  
색상 구분을 통해 사용자가 코스의 흐름을 빠르게 이해할 수 있다.
