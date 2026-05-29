# 공식 오디오 싱크 자막 조사

## 결론

현재 공공 Odii 공식 mp3 응답만으로는 문장별 싱크 자막을 정확히 붙이기 어렵다.

공식 오디오 API는 대본 텍스트(`script`)와 전체 재생 시간(`playTime`)은 제공하지만, 문장별 `start`, `end`, `duration` 또는 `vtt`, `srt` 같은 타임코드 자막 구조는 확인되지 않았다.

## 확인 위치

- `src/api/tourApi.js`
  - `getAudioStories`
  - `getStoryBasedList`
  - `getStorySearchList`
- `src/pages/Audio.jsx`
- `src/pages/CourseSpotDetail.jsx`

## 실제 응답 샘플 기준 확인 필드

첨성대 `storyBasedList` 샘플에서 확인된 주요 필드:

```txt
audioTitle
audioUrl
createdtime
imageUrl
langCode
mapX
mapY
modifiedtime
playTime
script
stid
stlid
tid
title
tlid
```

자막/대본 관련 필드:

```txt
script: 전체 대본 텍스트
playTime: 전체 재생 시간(초)
createdtime: 데이터 생성 시각
modifiedtime: 데이터 수정 시각
```

확인되지 않은 필드:

```txt
caption
subtitle
sync
start
end
begin
duration
vtt
srt
transcript
```

## 판단

공식 mp3:

- 정확한 문장별 싱크 자막: 현재 응답만으로는 불가능
- 가능한 기능: 전체 대본 보기, 요약 자막, 재생 시간 기반의 느슨한 문장 전환

OdiTrail TTS:

- DB의 `tts_script`를 문장 단위로 나누고 Web Speech API 이벤트 또는 문장 길이 기반 fallback을 사용하면 하단 고정 자막 MVP 구현 가능

## 추천 방향

1. 공식 mp3는 우선 `script` 전체 대본 보기로 제공한다.
2. 하단 고정 싱크 자막은 OdiTrail TTS 해설에 먼저 적용한다.
3. 공식 mp3까지 정확히 맞추려면 별도 `captions jsonb` 또는 VTT/SRT 파일을 생성해 관리한다.
