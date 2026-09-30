import raonGuide from '../assets/characters/raon/guide.webp'
import raonHappy from '../assets/characters/raon/happy.webp'
import raonIcon from '../assets/characters/raon/icon.webp'
import raonMap from '../assets/characters/raon/map.webp'
import raonSurprised from '../assets/characters/raon/surprised.webp'
import raonWalk from '../assets/characters/raon/walk.webp'

export const REGION_CHARACTERS = [
  {
    id: 'gyeongju-raon',
    regionName: '경주시',
    regionKeyword: '경주',
    areaCd: '47',
    signguCd: '47130',
    name: '라온',
    englishName: 'Raon',
    title: '경주 가이드',
    species: '토끼',
    concept: '천년의 역사와 문화를 안내하는 따뜻한 토끼 친구',
    personality: '따뜻하고 다정하며 호기심이 많아요.',
    role: '신라와 경주의 오래된 이야기를 차분하게 들려주는 길잡이',
    tone: 'warm',
    colors: {
      primary: '#F4C95D',
      secondary: '#3D4F6E',
      accent: '#8B6A3D',
      background: '#FDF6E9',
      blush: '#F7A8A8',
      text: '#2C2C2C',
    },
    assets: {
      hero: raonGuide,
      icon: raonIcon,
      imageScale: 1,
      imageScales: {
        default: 1,
        hero: 1.05,
      },
      imageOffsets: {
        default: { y: '3%' },
      },
      moods: {
        default: raonIcon,
        curious: raonMap,
        guide: raonGuide,
        happy: raonHappy,
        surprised: raonSurprised,
        thanks: raonGuide,
        walk: raonWalk,
      },
    },
    items: ['청성대 헤드셋', '신라 금관 가방', '경주 지도', '신라 등불', '스탬프 북', '안내 깃발'],
    likes: ['경주의 역사 이야기 듣기', '야경 산책', '전통 간식', '사진 찍기'],
    phrases: {
      greeting: '경주에 온 걸 환영해요. 오늘은 오래된 이야기를 따라 걸어볼까요?',
      courseReady: '제가 걷기 좋은 순서로 코스를 묶어봤어요.',
      spotIntro: '이곳에는 천년의 시간이 남긴 이야기가 숨어 있어요.',
      localMeal: '다음 장소로 가기 전, 여기서 잠깐 쉬어가면 좋아요.',
      localRest: '차분히 머물며 경주의 분위기를 느껴보기 좋은 곳이에요.',
      mission: '주변을 천천히 둘러보며 작은 단서를 찾아볼까요?',
      question: '이 장소에서 가장 기억에 남는 순간은 무엇이었나요?',
      nextPlace: '괜찮다면 제가 다음 장소로 안내할게요.',
      complete: '오늘 함께 걸은 경주의 이야기를 기록해볼까요?',
      fallback: '딱 맞는 장소를 찾지 못했어요. 지도에서 같이 확인해볼까요?',
    },
  },
]

export const DEFAULT_REGION_CHARACTER = REGION_CHARACTERS[0]

export function getRegionCharacter(input) {
  const normalized = normalizeRegionCharacterInput(input)

  if (!normalized) return DEFAULT_REGION_CHARACTER

  return REGION_CHARACTERS.find(character => {
    return character.signguCd === normalized.signguCd ||
      character.regionKeyword === normalized.keyword ||
      character.regionName === normalized.name ||
      normalized.name?.includes(character.regionKeyword) ||
      normalized.keyword?.includes(character.regionKeyword)
  }) || DEFAULT_REGION_CHARACTER
}

function normalizeRegionCharacterInput(input) {
  if (!input) return null

  if (typeof input === 'string') {
    return {
      name: input,
      keyword: normalizeRegionName(input),
      signguCd: '',
    }
  }

  const name = input.regionName ||
    input.region?.name ||
    input.region ||
    input.area ||
    input.areaName ||
    input.rlteCtgryMclsNm ||
    input.name ||
    ''

  return {
    name,
    keyword: normalizeRegionName(name),
    signguCd: input.signguCd || input.region?.signguCd || '',
  }
}

function normalizeRegionName(regionName) {
  return String(regionName || '').trim().replace(/[시군구]$/, '')
}
