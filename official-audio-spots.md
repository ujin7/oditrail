# OdiTrail 공식 오디오 mp3 확인 목록

이 문서는 `src/api/audioSpots.js`의 `tid`, `tlid` 후보를 실제 공공 API `storyBasedList`로 검증한 결과다.

기준:

```txt
storyBasedList 응답에 audioUrl 값이 있음 = 실제 공식 오디오 mp3 있음
storyBasedList 응답에 audioUrl 값이 없음 = 해설 텍스트는 있을 수 있으나 공식 오디오 재생 불가
```

검증일:

```txt
2026-05-05
```

## 요약

| 구분 | 개수 |
|---|---:|
| 전체 tid/tlid 후보 | 74 |
| 실제 mp3 audioUrl 확인 | 45 |
| audioUrl 없음 | 29 |
| 검증 실패 | 0 |

## 지역별 mp3 확인 개수

| 지역 | mp3 확인 장소 수 |
|---|---:|
| 경주시 | 32 |
| 구미시 | 1 |
| 안동시 | 12 |
| 청송군 | 0 |
| 합계 | 45 |

---

## 실제 mp3가 있는 공식 오디오 목록

### 경주시

| 장소명 | tid | tlid | audioUrl 수 | 첫 번째 audioUrl |
|---|---:|---:|---:|---|
| 감은사지 | 6 | 20 | 2 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/160.mp3` |
| 경주 감포 해국길 | 3689 | 6069 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/20410.mp3` |
| 경주 계림 | 2971 | 4627 | 2 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16129.mp3` |
| 경주 교촌한옥마을 - 월정교 - 남산자락도로 | 3711 | 6160 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/20495.mp3` |
| 경주 국민힐링파크 | 3687 | 6067 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/20408.mp3` |
| 경주 나정 | 2970 | 4626 | 2 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16127.mp3` |
| 경주 대릉원 | 2960 | 4616 | 6 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16102.mp3` |
| 경주 대릉원 | 3684 | 6064 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/20396.mp3` |
| 경주 도리마을 | 3690 | 6070 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/20411.mp3` |
| 경주 불국사 | 2 | 5 | 13 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16101.mp3` |
| 경주 삼릉숲 | 3691 | 6071 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/20412.mp3` |
| 경주 석굴암 석굴 | 2983 | 4639 | 6 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16095.mp3` |
| 경주 양남 주상절리 전망대 | 3226 | 4947 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16785.mp3` |
| 경주 오릉 | 2973 | 4629 | 3 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16136.mp3` |
| 경주 옥산서원 | 2962 | 4618 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16176.mp3` |
| 경주 옥산서원 | 3688 | 6068 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/20409.mp3` |
| 경주 월성 | 2972 | 4628 | 5 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16131.mp3` |
| 경주 첨성대 | 2967 | 4623 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16113.mp3` |
| 경주 포석정지 | 2969 | 4625 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16126.mp3` |
| 경주 황룡사지 | 2974 | 4630 | 4 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16139.mp3` |
| 경주, 동궁과 월지 (나레이션 - 김윤주, 박세진) | 3736 | 6319 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/20706.mp3` |
| 괘릉 | 4 | 13 | 3 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/511.mp3` |
| 김유신묘 | 16 | 52 | 3 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/748.mp3` |
| 동궁과 월지 | 2961 | 4617 | 5 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16108.mp3` |
| 무열왕릉 | 14 | 46 | 3 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/707.mp3` |
| 문무대왕릉 | 7 | 23 | 2 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/162.mp3` |
| 분황사 | 9 | 30 | 5 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/607.mp3` |
| 선덕여왕릉 | 15 | 49 | 3 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/727.mp3` |
| 신라 역사 여행 | 3415 | 5189 | 6 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16373.mp3` |
| 월정교 | 3334 | 5052 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/17104.mp3` |
| 전설따라 설화따라-경주시 | 2834 | 4091 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/676.mp3` |
| MCY 파크 | 3286 | 5005 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/17063.mp3` |

### 구미시

| 장소명 | tid | tlid | audioUrl 수 | 첫 번째 audioUrl |
|---|---:|---:|---:|---|
| 열린관광지 - 구미 | 3511 | 5323 | 2 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/18984.mp3` |

### 안동시

| 장소명 | tid | tlid | audioUrl 수 | 첫 번째 audioUrl |
|---|---:|---:|---:|---|
| 구룡마을 | 2902 | 4487 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/14555.mp3` |
| 선성 수상길 | 3336 | 5054 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/17100.mp3` |
| 안동 | 2881 | 4449 | 9 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/15227.mp3` |
| 안동 관광택시 | 2929 | 4567 | 12 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/15444.mp3` |
| 안동 하회마을 | 3692 | 6072 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/20413.mp3` |
| 안동구시장 | 3275 | 4996 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16834.mp3` |
| 안동찜닭 골목 | 3610 | 5601 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/19681.mp3` |
| 열린관광지 - 안동 | 3514 | 5326 | 2 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/18990.mp3` |
| 조선 역사 여행 | 3413 | 5187 | 12 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16353.mp3` |
| 하회마을 | 45 | 143 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/18747.mp3` |
| 학가산 석탑 | 2901 | 4483 | 1 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/14554.mp3` |
| 한국의 전통문화 | 3411 | 5185 | 10 | `https://sfj608538-sfj608538.ktcdn.co.kr/file/audio/56/16375.mp3` |

### 청송군

현재 검증된 공식 mp3 `audioUrl`이 있는 장소가 없다.

---

## audioUrl이 없어 제외한 후보

아래 장소는 `tid/tlid`는 있으나, 검증 시점의 `storyBasedList` 응답에서 재생 가능한 `audioUrl`이 확인되지 않아 공식 오디오 목록에서 제외했다.

### 경주시

| 장소명 | tid | tlid |
|---|---:|---:|
| 감포항 | 1317 | 2368 |
| 경주 도다리 | 421 | 1215 |
| 경주 막걸리 | 425 | 1219 |
| 경주남산 | 385 | 1179 |
| 교촌마을 | 1308 | 2345 |
| 국립경주박물관 | 48 | 153 |
| 보문관광단지 | 1314 | 2362 |
| 보문정 | 1319 | 2376 |
| 세심마을 | 387 | 1181 |
| 알영정 | 18 | 58 |
| 양동마을 | 46 | 147 |
| 주상절리 파도소리길 | 1311 | 2353 |
| 천년고도 도심 답사길 | 386 | 1180 |
| 토함산 | 1318 | 2372 |
| 황리단길 | 1312 | 2357 |

### 구미시

| 장소명 | tid | tlid |
|---|---:|---:|
| 구미 새마을중앙시장 | 368 | 1145 |
| 금오산올레길 | 408 | 1202 |
| 선산 주아리숲길 | 409 | 1203 |

### 안동시

| 장소명 | tid | tlid |
|---|---:|---:|
| 고산정 | 1124 | 2126 |
| 만휴정 | 1123 | 2125 |
| 병산서원 | 389 | 1183 |
| 안동 도산서원 | 2953 | 4608 |
| 안동 이성원 | 891 | 1889 |
| 안동 헛제삿밥 | 419 | 1213 |
| 안동구시장 | 362 | 1121 |
| 안동호 | 390 | 1184 |
| 퇴계오솔길 | 388 | 1182 |

### 청송군

| 장소명 | tid | tlid |
|---|---:|---:|
| 주산지 | 400 | 1194 |
| 주왕산국립공원 | 3508 | 5317 |
