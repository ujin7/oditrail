import { hasReflection, MOOD_OPTIONS } from '../../utils/reflection'
import { getDisplayCourseItemName } from '../../utils/spotName'

export function ReflectionForm({ course = [], value, onChange, footer = null }) {
  function updateDraft(patch) {
    onChange({
      ...value,
      ...patch,
    })
  }

  return (
    <div className="mt-4">
      <div className="grid grid-cols-2 gap-2">
        {MOOD_OPTIONS.map(option => (
          <button
            key={option}
            onClick={() => updateDraft({ mood: option })}
            className={`rounded-2xl border px-4 py-3 text-left text-sm font-bold transition ${
              value.mood === option
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-gray-100 bg-white text-gray-500'
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <label className="mt-4 block">
        <span className="text-xs font-bold text-gray-500">가장 기억에 남은 장소</span>
        <select
          value={value.favoriteSpotName}
          onChange={event => updateDraft({ favoriteSpotName: event.target.value })}
          className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-400"
        >
          <option value="">아직 고르지 않았어요</option>
          {course.map((item, index) => (
            <option key={item.rlteTatsCd || item.id || `${getItemName(item)}-${index}`} value={getItemName(item)}>
              {getDisplayCourseItemName(item) || getItemName(item)}
            </option>
          ))}
        </select>
      </label>

      <label className="mt-4 block">
        <span className="text-xs font-bold text-gray-500">한 줄 기록</span>
        <textarea
          value={value.note}
          onChange={event => updateDraft({ note: event.target.value })}
          placeholder="오늘 여행에서 오래 남기고 싶은 순간을 적어보세요."
          className="mt-2 min-h-28 w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-400"
          maxLength={160}
        />
        <span className="mt-1 block text-right text-xs text-gray-300">{value.note.length}/160</span>
      </label>

      {footer}
    </div>
  )
}

export function ReflectionRows({ reflection }) {
  if (!hasReflection(reflection)) {
    return <p className="mt-4 text-sm font-semibold text-gray-400">아직 남긴 감정 기록이 없습니다.</p>
  }

  return (
    <div className="mt-4 flex flex-col gap-2">
      {reflection.mood && <ReflectionRow label="오늘의 느낌" value={reflection.mood} />}
      {reflection.favoriteSpotName && <ReflectionRow label="기억에 남은 장소" value={reflection.favoriteSpotName} />}
      {reflection.note && <ReflectionRow label="한 줄 기록" value={reflection.note} />}
    </div>
  )
}

function ReflectionRow({ label, value }) {
  return (
    <div className="rounded-2xl bg-gray-50 px-4 py-3">
      <p className="text-xs font-bold text-gray-400">{label}</p>
      <p className="mt-1 text-sm font-bold leading-relaxed text-gray-700">{value}</p>
    </div>
  )
}

function getItemName(item) {
  return item.name || item.rlteTatsNm || ''
}
