export const MOOD_OPTIONS = ['여유로웠어요', '새로웠어요', '다시 오고 싶어요', '조금 벅찼어요']

export function hasReflection(reflection) {
  return Boolean(reflection?.mood || reflection?.favoriteSpotName || reflection?.note)
}

export function makeReflectionDraft(reflection) {
  return {
    mood: reflection?.mood || MOOD_OPTIONS[0],
    favoriteSpotName: reflection?.favoriteSpotName || '',
    note: reflection?.note || '',
  }
}
