# OdiTrail

OdiTrail은 경북 지역 관광지를 중심으로 체험형 오디오 코스를 제공하는 React + Vite 앱입니다.

사용자는 서비스 대상 지역에서 체험 콘텐츠가 준비된 관광지를 선택하고, 공공데이터 API 기반 연관 관광지를 포함한 하루 코스를 생성할 수 있습니다. 코스 진행률은 브라우저에 저장되어 새로고침하거나 다시 접속해도 여정 탭에서 이어볼 수 있습니다.

## 주요 기능

- 구미, 안동, 경주 중심 지역 선택
- Splash 화면과 온보딩 흐름을 통한 첫 진입 소개
- Supabase `experience_contents` 기반 체험 관광지 목록 제공
- 공공데이터 API 기반 연관 관광지/인근 관광지 코스 생성
- 공식 오디오와 몰입형 TTS 해설 동시 제공
- 코스별 장소 상세 페이지, 미션, 질문, 완료 체크
- 저장된 여행 목록 및 상세 보기 기능
- 공유 여행 생성 및 공유 URL로 여행 정보 확인
- 카카오 공유 기능을 통한 여행 공유 지원
- localStorage 기반 여정 및 진행률 저장
- DB 콘텐츠가 없을 때 로컬 데이터와 기본 해설 fallback 제공

## 문서 및 참고 자료

- `docs/oditrail_db.sql`: 프로젝트에서 사용하는 데이터베이스 스키마 및 예시 쿼리
- `docs/official-audio-captions.md`: 공식 오디오 캡션 관련 문서

## 개발 실행

```bash
npm install
npm run dev
```

## 빌드 및 검증

```bash
npm run lint
npm run build
```

## 환경변수

프로젝트 루트의 `.env` 또는 Vercel 환경변수에 아래 값을 설정합니다.

```env
VITE_TOUR_API_KEY=your_public_data_api_key
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```

`VITE_SUPABASE_ANON_KEY`에는 프론트엔드에서 사용 가능한 publishable/anon key만 넣어야 합니다. Supabase secret key는 절대 프론트엔드 환경변수에 넣지 마세요.

## Vercel 배포

Vercel에서는 Vite dev server proxy가 적용되지 않으므로 `vercel.json`의 rewrite 설정으로 `/api/*` 요청을 공공데이터 API로 전달합니다.

Vercel 프로젝트의 `Settings > Environment Variables`에도 로컬 `.env`와 같은 이름으로 아래 값을 등록해야 합니다.

- `VITE_TOUR_API_KEY`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

환경변수를 추가하거나 수정한 뒤에는 반드시 Vercel에서 다시 배포해야 빌드 결과에 반영됩니다. Supabase 키는 프론트엔드에서 사용 가능한 publishable/anon key만 등록하고, `service_role` 또는 secret key는 등록하지 마세요.

```json
{
  "source": "/api/:path*",
  "destination": "https://apis.data.go.kr/B551011/:path*"
}
```

## 데이터 구조

체험 콘텐츠는 Supabase의 `experience_contents` 테이블을 우선 조회합니다.

주요 컬럼 예시:

- `title`
- `region`
- `intro`
- `story`
- `mission`
- `question`
- `tags`
- `is_active`

DB 조회 실패 또는 매칭되는 콘텐츠가 없을 경우 `src/data/experienceContents.js`의 로컬 예시 데이터와 기본 해설이 fallback으로 사용됩니다.
