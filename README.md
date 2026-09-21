# OdiTrail

경북 지역 관광지 기반 체험형 오디오 코스 앱입니다.    
사용자가 지역과 관광지를 선택하면 하루 코스를 자동 생성하고, 각 장소마다 공식 오디오·TTS 해설·미션을 제공합니다.

**배포:** https://oditrail.vercel.app

## 합류 가이드

1. **환경변수 파일 받기** — `.env` 파일은 git에 포함되지 않습니다. 팀원에게 직접 받아서 프로젝트 루트에 놓으세요.
2. **의존성 설치 및 실행**
   ```bash
   npm install
   npm run dev
   ```
3. **개발 시작 전 항상 develop 최신화**
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/작업할-기능명
   ```
4. **PR은 develop으로** — 작업 완료 후 GitHub에서 `develop ← feature/...` PR을 올립니다. `main`에 직접 push하지 않습니다.
5. **현황 파악** — `docs/road-map.md`에서 완료된 작업과 남은 항목을 확인하세요.

브랜치 사용법과 작업 흐름이 처음이라면 **[협업 가이드](CONTRIBUTING.md)** 를 먼저 읽어보세요.

---

## 기술 스택

| 영역 | 사용 기술 |
|------|-----------|
| 프레임워크 | React 19 + Vite |
| 스타일 | Tailwind CSS v4 (모바일 우선) |
| 상태 관리 | Zustand (tripStore) |
| 백엔드 | Supabase (PostgreSQL) |
| 지도 | Kakao Maps JS SDK |
| 인근 장소 | Kakao Local REST API |
| 오디오 콘텐츠 | 문화재청 공식 오디오 API + TTS |
| 관광지 데이터 | 공공데이터포털 관광 API |
| 배포 | Vercel |
| PWA | vite-plugin-pwa |

## API 활용

### 공공데이터포털 관광 API

`src/api/tourApi.js`에서 공공데이터포털의 한국관광공사 관광·Odii API를 호출합니다.

| API | 활용 내용 |
|------|-----------|
| `TatsCnctrRateService/tatsCnctrRatedList` | 지역별 관광지 목록과 관광지 혼잡도 조회 |
| `TarRlteTarService1/areaBasedList1` | 지역별 연관 관광지 조회 |
| `Odii/storySearchList` | 관광지 이름으로 공식 오디오 해설 검색 |
| `Odii/themeSearchList` | 관광지와 연결된 Odii 테마 검색 |
| `Odii/storyBasedList` | `tid`와 `tlid`로 공식 오디오, 대본, 재생 시간 조회 |

관광지 목록은 `sessionStorage`에 캐시하고, Odii 오디오 조회 결과도 장소와 언어별로 캐시합니다. 오디오 검색은 키워드 검색에서 결과가 없으면 테마 검색으로 보완하며, 재생 가능한 `audioUrl`이 있는 항목을 우선 사용합니다.

### 카카오 API와 SDK

| API/SDK | 활용 내용 | 주요 코드 |
|---------|-----------|-----------|
| Kakao Local REST API | 키워드 검색, 주변 식당·카페·관광지 검색, 코스의 점심·휴식 장소 보완 | `src/api/kakaoLocalApi.js` |
| Kakao Maps JavaScript SDK | 코스 지도, 장소 마커, 이동 경로, 장소별 오버레이 표시 | `src/utils/kakaoMap.js`, `src/components/CourseMap.jsx` |
| Kakao JavaScript SDK Share | 여행 코스와 공유 링크를 카카오톡으로 공유 | `src/utils/kakaoShare.js` |

카카오 Local API에서 결과가 없거나 키가 없으면 코스 생성은 계속 진행하고, 해당 장소를 카카오맵 검색 링크로 안내합니다.

### Supabase

`src/lib/supabase.js`에서 Supabase 클라이언트를 만들고 다음 기능에 사용합니다.

- `tourist_spots`: 지역과 관광지 콘텐츠 조회
- `audio_guides`: 공식 오디오 정보, 자체 해설, TTS 대본 조회
- `missions`: 장소별 미션과 질문 조회
- `shared_trips`: 여행 코스 저장 및 공유 링크 조회
- Supabase Auth: 카카오 OAuth 로그인, 세션 확인, 로그아웃

Supabase 환경변수가 없으면 관광지 콘텐츠는 로컬 fallback 데이터를 사용하고, 공유 여행과 로그인 기능은 사용할 수 없습니다.

## 로컬 실행

```bash
# Node.js 18 이상 필요
# 1. 의존성 설치
npm install

# 2. 환경변수 설정 (.env.example → .env 복사 후 값 입력)
cp .env.example .env

# 3. 개발 서버 시작
npm run dev
```

## 환경변수

`.env` 파일 또는 Vercel 환경변수에 아래 값을 설정합니다.

```env
VITE_TOUR_API_KEY=       # 공공데이터포털 관광 API 키
VITE_SUPABASE_URL=       # Supabase 프로젝트 URL
VITE_SUPABASE_ANON_KEY=  # Supabase anon/publishable key (secret key 절대 사용 금지)
VITE_KAKAO_JS_KEY=       # 카카오 Maps/JavaScript SDK 앱 키
VITE_KAKAO_REST_API_KEY= # 카카오 Local REST API 키
```

> Supabase `service_role` key는 프론트엔드 환경변수에 절대 넣지 마세요.

## 브랜치 전략

```
main            → Vercel 프로덕션 배포 (직접 push 금지)
develop         → 통합 브랜치 (PR 검토 후 merge)
feature/기능명   → 기능·화면 개발
content/작업명   → DB 콘텐츠·TTS 대본·오디오 데이터 입력
fix/버그명       → 버그 수정
```

**작업 흐름**

```bash
git checkout develop
git pull origin develop
git checkout -b feature/내-기능명   # 또는 content/경주-콘텐츠-1차

# 작업 후
git push origin feature/내-기능명
# GitHub에서 develop ← feature/내-기능명 PR 생성
```

- `develop → main` PR은 배포 준비가 됐을 때만 올립니다.
- `main`에 직접 push하지 않습니다.
- 코드 변경 없이 콘텐츠·데이터만 수정할 때는 `content/*` 브랜치를 사용합니다.

## 주요 화면 (라우트)

| 경로 | 화면 |
|------|------|
| `/` | 홈 |
| `/date-search` | 날짜 선택 |
| `/region-select` | 지역 선택 |
| `/spot-select` | 관광지 선택 |
| `/result` | 코스 생성 결과 |
| `/course-spot/:index` | 코스 장소 상세 (오디오·미션·지도) |
| `/explore` | 지역별 탐색 |
| `/journey` | 진행 중인 여행 |
| `/journey-summary` | 여행 완료·회고·저장·공유 |
| `/saved` | 저장된 여행 목록 |
| `/saved/:id` | 저장된 여행 상세 |
| `/shared/:id` | 공유 링크 수신 |
| `/my` | 내 여행 프로필 |

## 프로젝트 구조

```
src/
├── api/          # Supabase·공공데이터·카카오 API 호출
├── components/   # 공통 UI 컴포넌트
├── data/         # 로컬 fallback 데이터 (지역 캐릭터 등)
├── pages/        # 라우트별 페이지 컴포넌트
├── stores/       # Zustand 스토어 (tripStore)
└── utils/        # 코스 생성·오디오·지도·로거 등 유틸
docs/             # 기획·DB 스키마·개발 현황 문서
```

## 빌드 및 배포

```bash
npm run lint    # ESLint 검사
npm run build   # 프로덕션 빌드
```

`main` 브랜치에 merge되면 Vercel이 자동으로 프로덕션 배포를 수행합니다. 다른 브랜치 push 시 Vercel 미리보기 URL이 생성됩니다.

Vercel 환경변수(`Settings > Environment Variables`)에도 로컬 `.env`와 동일한 키를 등록해야 합니다.

## DB 구조 (Supabase)

| 테이블 | 용도 |
|--------|------|
| `experience_contents` | 관광지별 체험 콘텐츠 (해설·미션·질문·TTS 대본) |
| `shared_trips` | 공유 여행 저장 (공유 URL 생성용) |

스키마 상세는 `docs/oditrail_db.sql` 참고. DB 조회 실패 시 `src/data/experienceContents.js`의 로컬 데이터가 fallback으로 사용됩니다.

## Vercel API 프록시

Vite dev server proxy는 Vercel에서 적용되지 않으므로 `vercel.json`의 rewrite로 `/api/*` 요청을 공공데이터 API로 전달합니다.

```json
{
  "source": "/api/:path*",
  "destination": "https://apis.data.go.kr/B551011/:path*"
}
```

## 문서

| 파일 | 내용 |
|------|------|
| `docs/road-map.md` | 개발 현황 및 잔여 항목 |
| `docs/project-overview.md` | 전체 기획·DB·API 레퍼런스 |
| `docs/oditrail_db.sql` | DB 스키마 및 예시 쿼리 |
| `docs/db-content-plan.md` | 콘텐츠 입력 계획 |
| `docs/content-direction.md` | 체험 콘텐츠 방향성 |
| `docs/audio-captions.md` | 공식 오디오 캡션 정보 |
