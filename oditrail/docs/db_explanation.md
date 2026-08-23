# OdiTrail DB 테이블 설명

## 1. tourist_spots

### 테이블 설명

경북 지역 관광지의 기본 정보를 저장하는 테이블입니다.

관광지 이름, 주소, 카테고리, 위치 정보, 이미지 등의 정보를 관리하며,
`audio_guides`와 `missions`에서 관광지를 참조할 때 기준이 되는 테이블입니다.

### 컬럼

| 컬럼명 | 타입 | 제약조건 | 설명 |
|---|---|---|---|
| `spot_id` | TEXT | PK | 관광지 고유 ID |
| `spot_name` | TEXT | NOT NULL | 관광지 이름 |
| `api_title` | TEXT |  | 관광 API에서 사용하는 관광지명 |
| `city` | TEXT |  | 관광지가 위치한 지역 |
| `detailed_address` | TEXT |  | 관광지 상세 주소 |
| `category` | TEXT |  | 관광지 분류 |
| `tags` | TEXT[] |  | 관광지 검색 및 분류에 사용하는 태그 |
| `lat` | DOUBLE PRECISION (float8) |  | 관광지의 위도 |
| `lng` | DOUBLE PRECISION (float8) |  | 관광지의 경도 |
| `thumbnail_url` | TEXT |  | 썸네일 이미지 URL |
| `image_url` | TEXT |  | 관광지 대표 이미지 URL |
| `sort_order` | INTEGER | DEFAULT 0 | 관광지 표시 순서 |
| `is_active` | BOOLEAN | DEFAULT TRUE | 관광지 활성화 여부 |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | 데이터 생성 시간 |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | 데이터 수정 시간 |

### 주요 관계

- `tourist_spots` : `audio_guides` = **1 : 1**
- `tourist_spots` : `missions` = **1 : 1**

하나의 관광지는 하나의 오디오 가이드와 하나의 미션을 가집니다.


---

## 2. audio_guides

### 테이블 설명

관광지에서 제공되는 오디오 가이드 정보를 저장하는 테이블입니다.

공식 오디오 정보와 TTS를 이용한 음성 안내에 필요한 대본 및 음성 설정 정보를 관리합니다.

### 컬럼

| 컬럼명 | 타입 | 제약조건 | 설명 |
|---|---|---|---|
| `audio_guide_id` | UUID | PK | 오디오 가이드 고유 ID |
| `spot_id` | TEXT | FK, NOT NULL | 오디오 가이드가 연결된 관광지 ID |
| `language` | TEXT | NOT NULL, DEFAULT 'ko' | 오디오 가이드 언어 |
| `tid` | TEXT |  | 외부 관광 API의 관광지 ID |
| `tlid` | TEXT |  | 외부 오디오 콘텐츠 ID |
| `has_official_audio` | BOOLEAN | DEFAULT FALSE | 공식 오디오 존재 여부 |
| `audio_url` | TEXT |  | 실제 오디오 파일 URL |
| `intro` | TEXT |  | 오디오 가이드에 대한 짧은 소개 |
| `script` | TEXT |  | 오디오 가이드 해설 원문 |
| `tts_script` | TEXT |  | TTS 음성 생성에 사용할 대본 |
| `tts_rate` | NUMERIC(4,2) | DEFAULT 0.8 | TTS 음성 재생 속도 |
| `tts_pitch` | NUMERIC(4,2) | DEFAULT 1.0 | TTS 음성의 높낮이 |
| `is_active` | BOOLEAN | DEFAULT TRUE | 오디오 가이드 활성화 여부 |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | 데이터 생성 시간 |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | 데이터 수정 시간 |

### 주요 관계

- `audio_guides.spot_id` → `tourist_spots.spot_id`
- `tourist_spots` : `audio_guides` = **1 : 1**
- 하나의 관광지는 하나의 오디오 가이드를 가집니다.

### TTS 설정

- `tts_rate`의 기본값은 `0.8`입니다.
- `tts_pitch`의 기본값은 `1.0`입니다.
- `NUMERIC(4,2)`는 전체 숫자 자릿수를 최대 4자리, 소수점 이하를 2자리까지 저장하는 숫자 타입입니다.


---

## 3. missions

### 테이블 설명

관광지에서 사용자가 수행할 수 있는 체험형 미션 정보를 저장하는 테이블입니다.

관광지를 직접 둘러보며 수행하는 활동과 여행을 마친 후 자신의 경험과 느낀 점을 되돌아볼 수 있는 질문을 관리합니다.

### 컬럼

| 컬럼명 | 타입 | 제약조건 | 설명 |
|---|---|---|---|
| `mission_id` | UUID | PK | 미션 고유 ID |
| `spot_id` | TEXT | FK, NOT NULL | 미션이 연결된 관광지 ID |
| `content` | TEXT | NOT NULL | 관광지에서 사용자가 수행할 미션 내용 |
| `question` | TEXT |  | 여행 후 사용자의 느낀점이나 경험을 되돌아보기 위한 질문 |
| `difficulty` | TEXT |  | 미션 난이도 (`easy`, `normal`, `hard`) |
| `is_active` | BOOLEAN | DEFAULT TRUE | 미션 활성화 여부 |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | 데이터 생성 시간 |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | 데이터 수정 시간 |

### 주요 관계

- `missions.spot_id` → `tourist_spots.spot_id`
- `tourist_spots` : `missions` = **1 : 1**
- 하나의 관광지는 하나의 미션을 가집니다.

### 난이도

| 값 | 의미 |
|---|---|
| `easy` | 쉬움 |
| `normal` | 보통 |
| `hard` | 어려움 |


---

## 테이블 관계

```text
                 ┌─────────────────────┐
                 │    tourist_spots    │
                 │─────────────────────│
                 │ spot_id PK          │
                 │ spot_name           │
                 │ api_title           │
                 │ city                │
                 │ detailed_address    │
                 │ category            │
                 │ tags                │
                 │ lat                 │
                 │ lng                 │
                 │ thumbnail_url       │
                 │ image_url           │
                 │ sort_order          │
                 │ is_active           │
                 │ created_at          │
                 │ updated_at          │
                 └─────────┬───────────┘
                           │
                    ┌──────┴──────┐
                    │             │
                   1 : 1         1 : 1
                    │             │
                    ▼             ▼
          ┌────────────────┐ ┌────────────────┐
          │  audio_guides  │ │    missions    │
          │────────────────│ │────────────────│
          │ audio_guide_id │ │ mission_id     │
          │ spot_id FK     │ │ spot_id FK     │
          │ language       │ │ content        │
          │ tid            │ │ question       │
          │ tlid           │ │ difficulty     │
          │ audio_url      │ │ is_active      │
          │ intro          │ │ created_at     │
          │ script         │ │ updated_at     │
          │ tts_script     │ └────────────────┘
          │ tts_rate       │
          │ tts_pitch      │
          │ is_active      │
          │ created_at     │
          │ updated_at     │
          └────────────────┘