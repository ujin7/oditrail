import { useState } from 'react'

export default function OfficialScriptToggle({ script }) {
  const [open, setOpen] = useState(false)
  const text = typeof script === 'string' ? script.trim() : ''

  if (!text) return null

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        className="text-xs text-gray-500 font-semibold"
      >
        {open ? '대본 접기' : '전체 대본 보기'}
      </button>
      {open && (
        <p className="text-xs text-gray-600 mt-2 leading-relaxed whitespace-pre-line">
          {text}
        </p>
      )}
    </div>
  )
}
