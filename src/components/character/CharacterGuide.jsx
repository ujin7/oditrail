import { DEFAULT_REGION_CHARACTER } from '../../data/regionCharacters'
import CharacterAvatar from './CharacterAvatar'
import { getCharacterColors, getSafeCharacter, withAlpha } from './characterUtils'

export default function CharacterGuide({
  character = DEFAULT_REGION_CHARACTER,
  message,
  label,
  mood = 'default',
  imagePreference = 'icon',
  compact = false,
  children,
}) {
  const guide = getSafeCharacter(character)
  const guideMessage = message || guide.phrases?.greeting
  const colors = getCharacterColors(guide)

  return (
    <section
      className={`relative flex gap-3 rounded-2xl border bg-white shadow-sm ${
        compact ? 'px-4 py-3' : 'px-5 py-4'
      }`}
      style={{
        borderColor: withAlpha(colors.primary, '55'),
        background: `linear-gradient(135deg, ${colors.background || '#ffffff'} 0%, #ffffff 70%)`,
      }}
    >
      <span
        className="absolute left-[4.4rem] top-8 hidden h-3 w-3 rotate-45 border-b border-l bg-white sm:block"
        style={{
          borderColor: withAlpha(colors.primary, '55'),
          backgroundColor: colors.background || '#ffffff',
        }}
      />
      <CharacterAvatar
        character={guide}
        mood={mood}
        size={compact ? 'sm' : 'lg'}
        imagePreference={imagePreference}
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-bold" style={{ color: colors.accent || colors.primary }}>
            {label || guide.title}
          </p>
          <span
            className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: withAlpha(colors.primary, '2b'),
              color: colors.text || '#374151',
            }}
          >
            {guide.name}
          </span>
        </div>

        {guideMessage && (
          <p className={`${compact ? 'text-sm' : 'text-base'} mt-2 font-semibold leading-relaxed text-gray-800`}>
            {guideMessage}
          </p>
        )}

        {children && <div className="mt-3">{children}</div>}
      </div>
    </section>
  )
}
