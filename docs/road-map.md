# OdiTrail 개발 현황

## 완료

### 코드 위생
- `console.log` → `logger.js` isDev 조건으로 일원화
- `normalizeAudioUrl` 중복 해소 (`audioUrl.js` 단일 관리)
- `getStoryAudioUrl` / `getOfficialAudioUrl` → `getAudioUrl`로 통합
- anchor 내부 용어 사용자 화면에서 제거
- 상태 관리 Zustand tripStore 도입 (localStorage 직접 접근 제거)
- 에러 핸들링 `withFallback` 유틸 일관 적용
- export 정리, 불필요한 주석 제거, dead state 제거, 중복 함수 통합 (refactoring 1~4단계)

### 화면
- Result: 코스 생성 + 카카오 로컬 보강 + 캐릭터 가이드 + 지도 + CTA
- Journey: 진행 중 여행 + 빈 상태 + 코스 전체 목록 + 완료 상태 구분
- CourseSpotDetail: 진행률 + 공식 오디오 + 해설 + 미션 + 질문 + 지도
- JourneySummary: 여행 완료 + 회고 + 저장 + 공유
- Saved / SavedTripDetail: 저장된 여행 목록 + 상세 + 다시 걷기
- My: 여행 프로필 + 통계 + 진행 중 여행 상태
- SharedTrip: 공유 링크 수신 페이지

### 기능
- 카카오맵 코스 지도 (마커 색상 구분, 순서 표시, 범위 자동 조정)
- 카카오 로컬 점심/휴식 슬롯 보강 + fallback 안내
- shared_trips 기반 공유 저장 + 카카오톡 공유 + 클립보드 fallback
- 캐릭터 시스템 (지역별 캐릭터, mood 상태 연동)

---

## 남은 항목

### 데이터/검증 (단기)
1. DB `experience_contents` 콘텐츠 보강 (경주 1차 12개 우선 → `db-content-plan.md` 참고)
2. 공식 오디오 tid/tlid 매칭 DB화 (`has_official_audio`, `odii_tid`, `odii_tlid`)
3. 관광지 lat/lng 좌표 보강
4. TTS 대본(`tts_script`) 문장 품질 개선
5. shared_trips insert → 카카오 공유 팝업 → `/shared/:id` E2E 확인

### 성능/안정성
6. Explore: 매번 전 지역 `getSpotList` 호출 → 서버 집계 또는 캐싱으로 개선
7. 오디오 API 429 제한 → 캐싱 및 중복 호출 감소

### 장기
8. 카카오 로컬 REST API → Supabase Edge Function으로 이동 (키 보호)
9. 캐릭터 이미지/데이터 Supabase Storage + DB화
10. 외국어 오디오 콘텐츠 확장
