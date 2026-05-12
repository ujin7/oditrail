import { useState } from 'react'
import { DEFAULT_REGION_CHARACTER } from '../../data/regionCharacters'

export default function CharacterGuide({
  character = DEFAULT_REGION_CHARACTER,
  message,
  label,
  mood = 'default',
  compact = false,
  children,
}) {
  const guide = character || DEFAULT_REGION_CHARACTER
  const guideMessage = message || guide.phrases?.greeting
  const colors = guide.colors || DEFAULT_REGION_CHARACTER.colors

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
      <CharacterAvatar character={guide} mood={mood} compact={compact} />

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

function CharacterAvatar({ character, mood, compact }) {
  const [imageFailed, setImageFailed] = useState(false)
  const colors = character.colors || DEFAULT_REGION_CHARACTER.colors
  const imageUrl = character.assets?.icon || character.assets?.hero
  const moodLabel = getMoodLabel(mood)

  return (
    <div
      className={`${compact ? 'h-12 w-12' : 'h-16 w-16'} flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border text-sm font-black`}
      style={{
        backgroundColor: withAlpha(colors.primary, '24'),
        borderColor: withAlpha(colors.primary, '66'),
        color: colors.accent || colors.text,
      }}
      aria-label={`${character.name} ${moodLabel}`}
      title={`${character.name} ${moodLabel}`}
    >
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        character.name.slice(0, 1)
      )}
    </div>
  )
}

function getMoodLabel(mood) {
  if (mood === 'happy') return '신남'
  if (mood === 'curious') return '궁금함'
  if (mood === 'surprised') return '놀람'
  if (mood === 'thanks') return '감사'
  return '기본'
}

function withAlpha(hex, alpha) {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return hex || '#ffffff'
  return `${hex}${alpha}`
}
