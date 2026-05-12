import { isMealItem, isRestItem } from './course'

export function getCharacterSpotMessage({
  character,
  item,
  itemIndex,
  courseLength,
  isLocalPlace,
  isLocalSearchFallback,
}) {
  if (!character?.phrases) return ''
  if (isLocalSearchFallback) return character.phrases.fallback
  if (isLocalPlace && isMealItem(item)) return character.phrases.localMeal
  if (isLocalPlace && isRestItem(item)) return character.phrases.localRest
  if (courseLength > 0 && itemIndex >= courseLength - 1) return character.phrases.complete
  return character.phrases.spotIntro
}

export function getCharacterMood({ item, isLocalPlace, isLocalSearchFallback }) {
  if (isLocalSearchFallback) return 'curious'
  if (isLocalPlace) return 'happy'
  if (isMealItem(item) || isRestItem(item)) return 'happy'
  return 'default'
}
