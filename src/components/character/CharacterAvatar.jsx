import { useState } from 'react'
import {
  getCharacterColors,
  getCharacterImageUrl,
  getCharacterInitial,
  getMoodLabel,
  getSafeCharacter,
  withAlpha,
} from './characterUtils'

const SIZE_CLASS = {
  sm: 'h-11 w-11 rounded-2xl text-sm',
  md: 'h-14 w-14 rounded-2xl text-sm',
  lg: 'h-16 w-16 rounded-2xl text-sm',
  xl: 'h-20 w-20 rounded-3xl text-xl',
}

export default function CharacterAvatar({
  character,
  mood = 'default',
  size = 'md',
  imagePreference = 'icon',
  className = '',
  borderClassName = 'border',
}) {
  const [failedImageUrl, setFailedImageUrl] = useState('')
  const guide = getSafeCharacter(character)
  const colors = getCharacterColors(guide)
  const imageUrl = getCharacterImageUrl(guide, imagePreference, mood)
  const imageFailed = failedImageUrl === imageUrl

  return (
    <div
      className={`${SIZE_CLASS[size] || SIZE_CLASS.md} ${borderClassName} flex shrink-0 items-center justify-center overflow-hidden font-black shadow-sm ${className}`}
      style={{
        backgroundColor: withAlpha(colors.primary, '24'),
        borderColor: withAlpha(colors.primary, '66'),
        color: colors.accent || colors.text,
      }}
      aria-label={`${guide.name} ${getMoodLabel(mood)}`}
      title={`${guide.name} ${getMoodLabel(mood)}`}
    >
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt=""
          className="h-full w-full object-contain p-1"
          onError={() => setFailedImageUrl(imageUrl)}
        />
      ) : (
        getCharacterInitial(guide)
      )}
    </div>
  )
}
