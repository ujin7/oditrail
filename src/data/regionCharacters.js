import doriGuide from '../assets/characters/dori/guide.png'
import doriHappy from '../assets/characters/dori/happy.png'
import doriIcon from '../assets/characters/dori/icon.png'
import doriMap from '../assets/characters/dori/map.png'
import doriSurprised from '../assets/characters/dori/surprised.png'
import doriWalk from '../assets/characters/dori/walk.png'
import hahoeGuide from '../assets/characters/hahoe/guide.png'
import hahoeHappy from '../assets/characters/hahoe/happy.png'
import hahoeIcon from '../assets/characters/hahoe/icon.png'
import hahoeMap from '../assets/characters/hahoe/map.png'
import hahoeSurprised from '../assets/characters/hahoe/surprised.png'
import hahoeWalk from '../assets/characters/hahoe/walk.png'
import raonGuide from '../assets/characters/raon/guide.png'
import raonHappy from '../assets/characters/raon/happy.png'
import raonIcon from '../assets/characters/raon/icon.png'
import raonMap from '../assets/characters/raon/map.png'
import raonSurprised from '../assets/characters/raon/surprised.png'
import raonWalk from '../assets/characters/raon/walk.png'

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
  {
    id: 'andong-hahoe',
    regionName: '안동시',
    regionKeyword: '안동',
    areaCd: '47',
    signguCd: '47170',
    name: '하회',
    englishName: 'Andong Hahoe',
    title: '안동 가이드',
    species: '하회탈 길잡이',
    concept: '전통과 이야기를 품은 안동의 든든한 길잡이',
    personality: '온화하고 정이 많으며 이야기하는 것을 좋아해요.',
    role: '하회탈과 전통 문화를 바탕으로 안동의 이야기를 들려주는 안내 친구',
    tone: 'friendly',
    colors: {
      primary: '#8B5E34',
      secondary: '#2F5D9A',
      accent: '#D9534F',
      background: '#F6E9D7',
      highlight: '#FAD6A5',
      text: '#5C4033',
    },
    assets: {
      hero: hahoeGuide,
      icon: hahoeIcon,
      imageScale: 1.55,
      imageScales: {
        default: 1.6,
        hero: 1.5,
      },
      imageOffsets: {
        default: { y: '5%' },
        hero: { y: '4%' },
      },
      moods: {
        default: hahoeIcon,
        curious: hahoeMap,
        guide: hahoeGuide,
        happy: hahoeHappy,
        surprised: hahoeSurprised,
        thanks: hahoeGuide,
        walk: hahoeWalk,
      },
    },
    items: ['오디오 헤드셋', '탈 가방', '하회탈 부채', '여행 기록 노트', '안내 깃발'],
    likes: ['안동의 이야기 듣기', '전통 문화', '찜닭', '간고등어', '안동소주'],
    phrases: {
      greeting: '안동에 오신 걸 환영해요. 제가 이야기를 들려드릴게요.',
      courseReady: '안동의 정취를 느끼기 좋은 순서로 길을 엮어봤어요.',
      spotIntro: '이곳은 안동의 이야기와 전통이 차분히 남아 있는 곳이에요.',
      localMeal: '든든히 먹고 가면 다음 길도 즐겁게 걸을 수 있어요.',
      localRest: '잠깐 쉬면서 안동의 분위기를 더 느껴보세요.',
      mission: '주변에서 오래된 흔적을 하나 찾아볼까요?',
      question: '이곳에서 어떤 이야기가 가장 인상 깊었나요?',
      nextPlace: '준비되셨다면 다음 이야기로 가볼까요?',
      complete: '오늘 만난 안동의 이야기를 기록으로 남겨볼까요?',
      fallback: '제가 딱 맞는 곳을 못 찾았어요. 지도에서 함께 확인해볼까요?',
    },
  },
  {
    id: 'gumi-dori',
    regionName: '구미시',
    regionKeyword: '구미',
    areaCd: '47',
    signguCd: '47190',
    name: '도리',
    englishName: 'Gumi Dori',
    title: '구미 가이드',
    species: '새싹 친구',
    concept: '산업과 자연이 어우러진 구미를 안내하는 친절한 여행 친구',
    personality: '호기심 많고 친절하며 똑똑하고 부지런해요.',
    role: '구미의 산업, 자연, 문화 속 숨은 이야기를 발견하도록 돕는 안내 친구',
    tone: 'bright',
    colors: {
      primary: '#6BAA6E',
      secondary: '#F59E42',
      accent: '#8B5E34',
      background: '#F7F3E9',
      highlight: '#FFD59E',
      text: '#2C2C2C',
    },
    assets: {
      hero: doriGuide,
      icon: doriIcon,
      imageScale: 1.45,
      imageScales: {
        default: 1.55,
        hero: 1.3,
        walk: 1.45,
      },
      imageOffsets: {
        default: { y: '4%' },
        hero: { y: '3%' },
      },
      moods: {
        default: doriIcon,
        curious: doriMap,
        guide: doriGuide,
        happy: doriHappy,
        surprised: doriSurprised,
        thanks: doriGuide,
        walk: doriWalk,
      },
    },
    items: ['오디오 헤드셋', '여행 가방', '구미 지도', '발견 돋보기', '안내 깃발'],
    likes: ['구미의 역사 이야기 듣기', '맛있는 음식', '새로운 발견'],
    phrases: {
      greeting: '구미의 숨은 이야기들을 들려줄게요. 함께 떠나볼까요?',
      courseReady: '구미를 알차게 발견할 수 있는 순서로 코스를 준비했어요.',
      spotIntro: '이곳에는 구미의 새로운 모습이 숨어 있어요.',
      localMeal: '맛있게 쉬어가면 다음 발견도 더 즐거워질 거예요.',
      localRest: '잠깐 쉬면서 주변을 둘러보면 의외의 장면을 만날 수 있어요.',
      mission: '근처에서 흥미로운 단서를 하나 찾아볼까요?',
      question: '오늘 발견한 구미의 새로운 모습은 무엇이었나요?',
      nextPlace: '좋아요. 다음 발견으로 이동해볼까요?',
      complete: '오늘 발견한 구미의 순간들을 기록해볼까요?',
      fallback: '조건에 맞는 곳을 바로 찾지 못했어요. 지도에서 같이 찾아봐요.',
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

export function normalizeRegionCharacterInput(input) {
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
