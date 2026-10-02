import { getDisplaySpotName } from '../../utils/spotName'

export function normalizeSpotView(spot = {}, imageUrl, regionName) {
  const rawName = spot.name || spot.tAtsNm || spot.title || '이름 없는 관광지'
  const category = spot.category || spot.rlteCtgryLclsNm || spot.rlteCtgryMclsNm || ''
  const categoryKey = getCategoryKey(category)
  const name = getDisplaySpotName(rawName, regionName || spot.regionName || spot.areaNm || spot.signguNm)

  return {
    id: String(spot.id || spot.tAtsCd || spot.tAtsNm || rawName),
    name,
    category,
    categoryKey,
    categoryLabel: getCategoryLabel(categoryKey),
    summary: getSpotSummary(spot, name),
    hasAudio: Boolean(spot.hasAudio || spot.audioSpot || spot.experienceContent?.audio_url),
    imageUrl: imageUrl || spot.thumbnailUrl || spot.thumbnail_url || spot.experienceContent?.thumbnail_url || spot.imageUrl || spot.firstimage || spot.firstImage || '',
  }
}

export function getCategoryKey(category = '') {
  const normalized = String(category).toLowerCase()

  if (
    normalized.includes('자연') ||
    normalized.includes('공원') ||
    normalized.includes('숲') ||
    normalized.includes('산') ||
    normalized.includes('항구') ||
    normalized.includes('바다') ||
    normalized.includes('nature')
  ) {
    return 'nature'
  }

  if (
    normalized.includes('문화') ||
    normalized.includes('체험') ||
    normalized.includes('예술') ||
    normalized.includes('마을') ||
    normalized.includes('culture')
  ) {
    return 'culture'
  }

  return 'history'
}

function getCategoryLabel(categoryKey) {
  if (categoryKey === 'nature') return '자연'
  if (categoryKey === 'culture') return '문화'
  return '역사'
}

function getSpotSummary(spot, name) {
  const nameSummary = getKnownSpotSummary(name)
  if (nameSummary) return nameSummary

  const intro = spot.experienceContent?.summary || spot.experienceContent?.intro || ''
  const shortIntro = makeShortIntro(intro)
  if (shortIntro && shortIntro !== name) return shortIntro

  if (spot.rlteCtgryMclsNm && spot.rlteCtgryMclsNm !== name) {
    return `${spot.rlteCtgryMclsNm}에서 만나는 경주의 대표 여행지입니다.`
  }

  const categoryKey = getCategoryKey(spot.category || spot.rlteCtgryLclsNm)
  if (categoryKey === 'nature') return '계절의 풍경과 여유를 함께 느낄 수 있는 장소입니다.'
  if (categoryKey === 'culture') return '마을과 사람들의 이야기가 자연스럽게 이어지는 장소입니다.'
  return '경주의 시간과 이야기를 차분히 만날 수 있는 장소입니다.'
}

function getKnownSpotSummary(name) {
  if (name.includes('불국사')) return '신라 불교문화의 정수를 만나는 대표 사찰입니다.'
  if (name.includes('첨성대')) return '별을 관측하던 신라의 지혜가 남아 있는 유적입니다.'
  if (name.includes('계림')) return '신라 왕실의 탄생 설화를 품은 고요한 숲입니다.'
  if (name.includes('감은사지')) return '동해를 바라보며 문무왕의 뜻을 느낄 수 있는 절터입니다.'
  if (name.includes('동궁') || name.includes('월지')) return '밤빛과 연못 풍경이 어우러지는 신라 왕궁의 별궁터입니다.'
  if (name.includes('대릉원')) return '큰 고분 사이를 걸으며 신라 왕릉의 규모를 느끼는 곳입니다.'
  if (name.includes('월정교')) return '남천 위에 복원된 다리에서 신라의 풍경을 만나는 곳입니다.'
  if (name.includes('황리단길')) return '오래된 골목과 새로운 가게가 함께 이어지는 산책길입니다.'
  if (name.includes('교촌')) return '전통 한옥과 골목 풍경이 차분하게 남아 있는 마을입니다.'
  if (name.includes('석굴암')) return '토함산 자락에서 신라 석조 예술의 깊이를 만나는 곳입니다.'
  if (name.includes('분황사')) return '오랜 석탑과 절터가 신라의 시간을 전하는 사찰입니다.'
  if (name.includes('김유신')) return '신라 장군의 발자취를 따라 역사 이야기를 만나는 곳입니다.'
  if (name.includes('포석정')) return '신라 왕실의 연회 흔적이 남아 있는 고즈넉한 유적입니다.'
  if (name.includes('양동')) return '전통 가옥과 마을길이 살아 있는 세계유산 마을입니다.'
  if (name.includes('옥산서원')) return '고요한 서원 풍경 속에서 선비 문화를 만나는 곳입니다.'
  return ''
}

function makeShortIntro(value = '') {
  const text = String(value)
    .replace(/\s+/g, ' ')
    .replace(/\([^)]*\)/g, '')
    .trim()

  if (!text) return ''

  const firstSentence = text
    .split(/(?:[.!?。！？]|다\.|요\.|죠\.)\s+/u)
    .find(sentence => sentence.length >= 12)

  const candidate = firstSentence || text
  if (candidate.length <= 56) return ensureSentence(candidate)

  const clipped = candidate.slice(0, 56)
  const lastSpace = clipped.lastIndexOf(' ')
  const naturalClip = lastSpace > 28 ? clipped.slice(0, lastSpace) : clipped

  return ensureSentence(naturalClip.replace(/[,.·ㆍ、-]\s*$/u, ''))
}

function ensureSentence(value) {
  const text = String(value).replace(/\s+/g, ' ').trim()
  if (!text) return ''
  if (/[.!?。！？]$/u.test(text)) return text
  return `${text}.`
}
