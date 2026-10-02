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
      className={`relative flex gap-3 rounded-2xl border bg-white/88 shadow-[0_10px_22px_rgba(48,43,41,0.06)] backdrop-blur ${
        compact ? 'px-4 py-3' : 'px-5 py-4'
      }`}
      style={{
        borderColor: withAlpha(colors.primary, '55'),
        background: `linear-gradient(135deg, ${colors.background || '#FFFAF5'} 0%, rgba(255, 250, 245, 0.92) 72%)`,
      }}
    >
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
          <p className={`text-pretty-ko ${compact ? 'text-sm' : 'text-base'} mt-2 font-semibold leading-relaxed text-gray-800`}>
            {guideMessage}
          </p>
        )}

        {children && <div className="mt-3">{children}</div>}
      </div>
    </section>
  )
}
