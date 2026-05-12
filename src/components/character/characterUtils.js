import { DEFAULT_REGION_CHARACTER } from '../../data/regionCharacters'

export function getSafeCharacter(character) {
  return character || DEFAULT_REGION_CHARACTER
}

export function getCharacterColors(character) {
  return getSafeCharacter(character).colors || DEFAULT_REGION_CHARACTER.colors
}

export function getCharacterImageUrl(character, preference = 'icon', mood = 'default') {
  const assets = getSafeCharacter(character).assets || {}
  const moodImage = assets.moods?.[mood]
  if (mood !== 'default' && moodImage) return moodImage
  if (preference === 'hero') return assets.hero || assets.icon || ''
  return assets.icon || assets.hero || ''
}

export function getCharacterInitial(character) {
  const name = getSafeCharacter(character).name || 'O'
  return name.slice(0, 1)
}

export function getMoodLabel(mood) {
  if (mood === 'guide') return '안내'
  if (mood === 'happy') return '신남'
  if (mood === 'curious') return '궁금함'
  if (mood === 'surprised') return '놀람'
  if (mood === 'thanks') return '감사'
  if (mood === 'walk') return '이동'
  return '기본'
}

export function withAlpha(hex, alpha) {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return hex || '#ffffff'
  return `${hex}${alpha}`
}
