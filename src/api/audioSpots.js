export const AUDIO_SPOTS = [
  { tid: '2', tlid: '5', title: '경주 불국사', area: '경주시' },
  { tid: '4', tlid: '13', title: '괘릉', area: '경주시' },
  { tid: '45', tlid: '143', title: '하회마을', area: '안동시' },
  { tid: '368', tlid: '1145', title: '구미 금오산', area: '구미시' },
  { tid: '385', tlid: '1179', title: '경주 남산', area: '경주시' },
  { tid: '389', tlid: '1183', title: '봉정사', area: '안동시' },
  { tid: '400', tlid: '1194', title: '주산지', area: '청송군' },
  { tid: '421', tlid: '1215', title: '경주 월정교', area: '경주시' },
]

export function findAudioSpot(name) {
  if (!name) return null

  const normalized = normalize(name)
  return AUDIO_SPOTS.find(spot => {
    const title = normalize(spot.title)
    return title.includes(normalized) || normalized.includes(title)
  }) || null
}

export function withAudioMeta(spot) {
  const audioSpot = findAudioSpot(spot.tAtsNm || spot.name || spot.rlteTatsNm)
  return {
    ...spot,
    hasAudio: !!audioSpot,
    audioSpot,
  }
}

function normalize(value) {
  return value.replace(/\s/g, '').toLowerCase()
}
