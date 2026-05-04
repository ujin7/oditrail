# OdiTrail 실행 계획

## 최종 목표

OdiTrail은 단순 관광 추천 서비스가 아니라, 여행의 처음부터 끝까지 함께하는 데이터 기반 스마트 여행 파트너를 목표로 한다.

핵심 흐름은 다음과 같다.

```txt
데이터 -> 계획 -> 체험 -> 기록
```

서비스 한 줄 정의:

```txt
혼잡도 기반 최적 여행 + 자동 코스 + 오디오 체험 + 실시간 여행 안내를 제공하는 데이터 기반 관광 네비게이션 서비스
```

## 현재 구현된 기반

- React + Vite + Tailwind 기반 앱 구조
- 공공데이터 API 연결
- Vercel `/api/*` rewrite 설정
- 혼잡도 기반 날짜/관광지 추천
- 경주시, 안동시, 구미시, 청송군 중심 지역 선택
- 공공 API 기반 코스 생성
- 공식 오디오 API 연결
- Supabase `experience_contents` 체험 콘텐츠 연결
- 코스 상세 페이지
- 공식 오디오 + 이미지 + DB 체험형 해설 표시
- 미션/질문/답변 입력
- 체크리스트/진행률
- localStorage 기반 여정 저장
- 오디오 API 429 방지용 sessionStorage 캐시

## 지금 당장 구현 가능한 것

### 1. 여행 계획 UX 강화

현재 `Result.jsx`는 코스와 진행률을 보여준다. 여기에 사용자가 왜 이 코스를 추천받았는지 이해할 수 있는 설명을 추가한다.

구현 내용:

- `오늘의 추천 이유` 카드 추가
- 각 코스 항목에 추천 이유 배지 추가
- 공식 오디오 가능 여부 강조
- DB 체험 콘텐츠 여부 강조
- 혼잡도 기반 추천임을 시각적으로 표시

예시 배지:

- `혼잡도 낮음`
- `공식 오디오`
- `체험 콘텐츠`
- `연관 관광지`
- `휴식 구간`

수정 예상 파일:

- `src/pages/Result.jsx`
- `src/utils/congestion.js`
- `src/utils/audioCourse.js`

우선순위: 높음  
난이도: 낮음  
효과: 큼

## 2. 혼잡도 절약률 추가

공모전 설득력을 위해 `혼잡도 절약률`을 보여준다.

초기 계산 방식:

```txt
혼잡도 절약률 = 해당 관광지 평균 혼잡도 - 선택 날짜 혼잡도
```

예시:

```txt
평균 61%
선택일 38%
=> 평균 대비 23%p 여유로운 일정
```

UI 예시:

```txt
혼잡도 절약 효과
평균 대비 23%p 여유로운 여행이에요.
```

나중에 고도화할 수 있는 기준:

- 주말 평균 대비
- 최근 7일 대비
- 같은 요일 대비
- 인기 시간대 대비

수정 예상 파일:

- `src/pages/Result.jsx`
- `src/utils/congestion.js`

우선순위: 높음  
난이도: 중간  
효과: 매우 큼

## 3. 여행 모드 MVP 추가

최종 목표에서 가장 중요한 전환점이다. 계획 화면을 넘어 실제 여행 중 따라갈 수 있는 `여행 모드`를 만든다.

새 페이지 후보:

```txt
/journey-mode
```

기능:

- 현재 장소 표시
- 다음 장소 표시
- 전체 진행률 표시
- 현재 장소의 공식 오디오/DB 체험 해설로 이동
- `도착했어요` 버튼
- `다음 장소로 이동` 버튼
- `지도에서 보기` 버튼
- 완료 상태 저장

UI 예시:

```txt
현재 장소
첨성대

다음 장소
동궁과 월지

[공식 오디오/체험 해설 보기]
[도착했어요]
[다음 장소로 이동]
[지도에서 보기]
```

수정/추가 예상 파일:

- `src/pages/JourneyMode.jsx`
- `src/App.jsx`
- `src/pages/Result.jsx`
- `src/components/BottomNav.jsx`
- `src/utils/journey.js`

우선순위: 매우 높음  
난이도: 중간  
효과: 매우 큼

## 4. 위치 기반 도착 감지

브라우저 Geolocation API를 사용해 현재 위치와 코스 장소 좌표를 비교한다.

초기 구현:

- 코스 항목에 `mapX`, `mapY`가 있으면 거리 계산
- 현재 위치와 장소 좌표가 100~200m 이내면 도착 상태 표시
- 좌표가 없으면 수동 버튼만 제공

도착 시 UX:

```txt
근처에 도착했어요.
공식 오디오를 들어볼까요?
```

필요 함수:

```js
getDistanceMeters(currentLat, currentLng, targetLat, targetLng)
```

수정/추가 예상 파일:

- `src/utils/location.js`
- `src/pages/JourneyMode.jsx`
- `src/pages/Result.jsx`

우선순위: 중간  
난이도: 중간  
효과: 큼

## 5. 여정 저장 구조 정리

현재는 `selectedSpot`, `selectedDate`, `selectedCourse`, `courseProgress`가 나뉘어 저장된다. 여행 모드를 위해 `currentJourney` 구조를 추가한다.

추천 구조:

```js
currentJourney: {
  id,
  spot,
  date,
  course,
  startedAt,
  currentIndex,
  completedItems,
  answers,
}
```

기존 구조를 바로 없애지 않고, `currentJourney`를 추가하는 방식으로 안전하게 확장한다.

추가할 유틸:

- `saveJourney()`
- `readJourney()`
- `updateJourneyProgress()`
- `clearJourney()`
- `completeJourney()`

수정/추가 예상 파일:

- `src/utils/journey.js`
- `src/pages/Result.jsx`
- `src/pages/Journey.jsx`
- `src/pages/JourneyMode.jsx`

우선순위: 높음  
난이도: 중간  
효과: 이후 확장에 매우 큼

## 6. 여행 결과 화면 추가

여행 완료 후 결과를 보여주는 화면을 만든다.

새 페이지 후보:

```txt
/journey-summary
```

표시 내용:

- 방문 완료 장소 수
- 전체 코스 수
- 완료율
- 공식 오디오 확인 수
- 작성한 답변 수
- 혼잡도 절약률
- 오늘의 여행 기록

UI 예시:

```txt
오늘의 여행 기록

5곳 중 4곳 방문 완료
공식 오디오 3개 확인
체험 미션 1개 완료
평균 대비 18%p 여유로운 여행
```

수정/추가 예상 파일:

- `src/pages/JourneySummary.jsx`
- `src/App.jsx`
- `src/utils/journey.js`

우선순위: 높음  
난이도: 낮음~중간  
효과: 발표/공모전 설득력 큼

## 7. 미니 지도 또는 지도 링크

전체 지도 구현은 나중으로 미루고, 우선 외부 지도 검색 링크를 제공한다.

초기 구현:

- 각 코스 항목에 `지도에서 보기` 버튼 추가
- 좌표가 있으면 좌표 기반 링크
- 좌표가 없으면 장소명 검색 링크

예시:

```txt
https://map.kakao.com/link/search/경주 첨성대
```

수정 예상 파일:

- `src/pages/CourseSpotDetail.jsx`
- `src/pages/JourneyMode.jsx`
- `src/utils/map.js`

우선순위: 중간  
난이도: 낮음  
효과: UX 개선 큼

## 8. 다국어 공식 오디오 정리

현재 `Audio.jsx`에는 한/영/중/일 언어 선택이 있다. `CourseSpotDetail.jsx`에도 공식 오디오 언어 선택을 확장할 수 있다.

초기 구현:

- 코스 상세에서 공식 오디오 언어 선택 제공
- 기본값은 한국어
- DB 체험 콘텐츠는 한국어 유지
- 공식 오디오만 언어별 재조회

수정 예상 파일:

- `src/pages/CourseSpotDetail.jsx`

우선순위: 낮음~중간  
난이도: 중간  
효과: 기능 확장 어필 가능

## 지금 바로 하지 않는 것이 좋은 것

아래 기능은 최종 목표에는 포함되지만, 지금 당장 구현하면 시간 대비 리스크가 크다.

- 실시간 경로 재탐색
- 정확한 이동 시간 계산
- 실제 내비게이션 수준 지도
- 실시간 혼잡도 변화 기반 코스 재추천
- 사용자 로그인/계정 기능
- 후기 작성 기능
- 복잡한 DB 구조 재설계
- 자동 오디오 재생

특히 자동 오디오 재생은 브라우저 정책상 사용자 클릭 없이 막힐 수 있으므로, `도착 시 오디오 추천`부터 구현하는 것이 안전하다.

## 추천 개발 순서

1. `Result.jsx`에 추천 이유 카드 추가
2. 코스 항목별 추천 이유 배지 추가
3. 혼잡도 절약률 카드 추가
4. `src/utils/journey.js` 생성
5. `JourneyMode.jsx` 생성
6. `Result.jsx`에 `이 코스로 여행 시작하기` 버튼 추가
7. 여행 모드에서 현재 장소/다음 장소/완료 버튼 제공
8. 지도 검색 링크 추가
9. 위치 권한 기반 도착 감지 추가
10. `JourneySummary.jsx` 여행 결과 화면 추가
11. README와 기획서용 기능 설명 정리

## 1차 MVP 범위

가장 먼저 구현할 MVP는 `체험형 여행 모드`다.

### Result 화면

- 오늘의 여행 이야기
- 추천 이유
- 혼잡도 절약률
- 이 코스로 여행 시작하기 버튼

### JourneyMode 화면

- 현재 장소
- 다음 장소
- 공식 오디오/DB 해설 상세로 이동
- 완료하기
- 진행률
- 지도에서 보기

### JourneySummary 화면

- 완료 장소 수
- 혼잡도 절약률
- 작성한 답변 수
- 다시 코스 보기

이 MVP가 완성되면 OdiTrail은 단순 추천 앱에서 `여행을 따라가는 서비스`로 보이기 시작한다.

## 구현 가능성 요약

| 기능 | 지금 구현 가능 | 난이도 | 우선순위 |
|---|---:|---:|---:|
| 추천 이유 카드 | 가능 | 낮음 | 높음 |
| 혼잡도 절약률 | 가능 | 중간 | 높음 |
| 코스 진행 여행 모드 | 가능 | 중간 | 매우 높음 |
| 현재 위치 확인 | 가능 | 중간 | 중간 |
| 도착 시 오디오 추천 | 가능 | 중간 | 높음 |
| 실시간 경로 재추천 | 부분 가능 | 높음 | 나중 |
| 미니 지도 링크 | 가능 | 낮음 | 중간 |
| 여행 결과 요약 | 가능 | 낮음 | 높음 |
| 후기 작성 | 가능 | 중간 | 나중 |
| 정확한 이동 거리/시간 | 외부 지도 API 필요 | 높음 | 나중 |

## 다음 액션

가장 먼저 진행할 작업:

```txt
여행 모드 MVP 구현
```

세부 시작 작업:

1. `src/utils/journey.js` 생성
2. `src/pages/JourneyMode.jsx` 생성
3. `src/pages/Result.jsx`에 여행 시작 버튼 추가
4. `src/App.jsx`에 `/journey-mode` 라우팅 추가
5. 완료 상태를 `currentJourney`에 저장
