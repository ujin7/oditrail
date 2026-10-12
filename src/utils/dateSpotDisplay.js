const KIM_YUSIN_IMAGE_URL = 'https://commons.wikimedia.org/wiki/Special:FilePath/Tomb_of_General_Kim_Yusin_13.JPG?width=1200'
const KIM_YUSIN_SOURCE_URL = 'https://commons.wikimedia.org/wiki/File:Tomb_of_General_Kim_Yusin_13.JPG'

const KIM_YUSIN_DETAIL = {
  title: '김유신묘',
  spot_name: '김유신묘',
  api_title: '김유신묘',
  region: '경주',
  city: '경주',
  category: '사적 · 역사문화',
  detailed_address: '경북 경주시 충효동 산7-1',
  intro: '신라 삼국통일의 중심 인물 김유신 장군을 기리는 고즈넉한 사적입니다.',
  story: '선도산 자락의 숲길을 따라 오르면 둥근 봉분과 십이지신상이 둘러선 묘역을 만날 수 있습니다. 대릉원이나 황리단길보다 차분하게 머물기 좋아, 역사 이야기를 천천히 따라 걷는 코스의 중심지로 잘 어울립니다.',
  hero_url: KIM_YUSIN_IMAGE_URL,
  thumbnail_url: KIM_YUSIN_IMAGE_URL,
  image_url: KIM_YUSIN_IMAGE_URL,
  tags: ['삼국통일', '신라 장군', '사적', '숲길 산책'],
  tourist_spot_images: [
    {
      image_url: KIM_YUSIN_IMAGE_URL,
      source: 'Wikimedia Commons / Lawinc82',
      source_url: KIM_YUSIN_SOURCE_URL,
      sort_order: 0,
    },
  ],
  detail_images: [
    {
      image_url: KIM_YUSIN_IMAGE_URL,
      source: 'Wikimedia Commons / Lawinc82',
      source_url: KIM_YUSIN_SOURCE_URL,
      sort_order: 0,
    },
  ],
  detail_image_urls: [KIM_YUSIN_IMAGE_URL],
}

export function enrichDateSpotDisplay(spot = {}) {
  if (!isKimYusinSpot(spot)) return spot

  const currentContent = spot.experienceContent || {}
  const experienceContent = {
    ...KIM_YUSIN_DETAIL,
    ...currentContent,
    intro: currentContent.intro || KIM_YUSIN_DETAIL.intro,
    story: currentContent.story || currentContent.script || KIM_YUSIN_DETAIL.story,
    script: currentContent.script || currentContent.story || KIM_YUSIN_DETAIL.story,
    category: currentContent.category || KIM_YUSIN_DETAIL.category,
    detailed_address: currentContent.detailed_address || KIM_YUSIN_DETAIL.detailed_address,
    hero_url: currentContent.hero_url || currentContent.image_url || KIM_YUSIN_DETAIL.hero_url,
    thumbnail_url: currentContent.thumbnail_url || currentContent.image_url || KIM_YUSIN_DETAIL.thumbnail_url,
    image_url: currentContent.image_url || currentContent.hero_url || KIM_YUSIN_DETAIL.image_url,
    tags: normalizeArray(currentContent.tags).length ? normalizeArray(currentContent.tags) : KIM_YUSIN_DETAIL.tags,
    tourist_spot_images: normalizeArray(currentContent.tourist_spot_images).length
      ? normalizeArray(currentContent.tourist_spot_images)
      : KIM_YUSIN_DETAIL.tourist_spot_images,
    detail_images: normalizeArray(currentContent.detail_images).length
      ? normalizeArray(currentContent.detail_images)
      : KIM_YUSIN_DETAIL.detail_images,
    detail_image_urls: normalizeArray(currentContent.detail_image_urls).length
      ? normalizeArray(currentContent.detail_image_urls)
      : KIM_YUSIN_DETAIL.detail_image_urls,
  }

  return {
    ...spot,
    imageUrl: spot.imageUrl || spot.image_url || experienceContent.image_url,
    thumbnailUrl: spot.thumbnailUrl || spot.thumbnail_url || experienceContent.thumbnail_url,
    heroUrl: spot.heroUrl || spot.hero_url || experienceContent.hero_url,
    detailImageUrls: normalizeArray(spot.detailImageUrls).length ? normalizeArray(spot.detailImageUrls) : experienceContent.detail_image_urls,
    detailed_address: spot.detailed_address || experienceContent.detailed_address,
    category: spot.category || experienceContent.category,
    tourist_spot_images: normalizeArray(spot.tourist_spot_images).length
      ? normalizeArray(spot.tourist_spot_images)
      : experienceContent.tourist_spot_images,
    detail_images: normalizeArray(spot.detail_images).length ? normalizeArray(spot.detail_images) : experienceContent.detail_images,
    experienceContent,
  }
}

function isKimYusinSpot(spot = {}) {
  return [
    spot.tAtsNm,
    spot.name,
    spot.title,
    spot.api_title,
    spot.spot_name,
    spot.experienceContent?.title,
    spot.experienceContent?.spot_name,
  ].some(value => normalizeName(value).includes('김유신'))
}

function normalizeName(value = '') {
  return String(value).replace(/\s/g, '')
}

function normalizeArray(value) {
  if (Array.isArray(value)) return value
  if (!value) return []
  return [value]
}
