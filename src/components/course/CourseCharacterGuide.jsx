import CharacterGuide from '../character/CharacterGuide'
import { getCharacterMood, getCharacterSpotMessage } from '../../utils/courseCharacterGuide'

export default function CourseCharacterGuide({
  character,
  item,
  itemIndex,
  courseLength,
  isLocalPlace,
  isLocalSearchFallback,
}) {
  const message = getCharacterSpotMessage({
    character,
    item,
    itemIndex,
    courseLength,
    isLocalPlace,
    isLocalSearchFallback,
  })

  return (
    <div className="mb-4">
      <CharacterGuide
        character={character}
        message={message}
        mood={getCharacterMood({
          item,
          itemIndex,
          courseLength,
          isLocalPlace,
          isLocalSearchFallback,
        })}
      />
    </div>
  )
}
