import { useState } from 'react'

export default function OfficialScriptToggle({ script }) {
  const [open, setOpen] = useState(false)
  const text = typeof script === 'string' ? script.trim() : ''
  const paragraphs = formatScriptParagraphs(text)

  if (!text) return null

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-black text-gray-600 transition-colors hover:bg-gray-200"
      >
        {open ? '대본 접기' : '전체 대본 보기'}
      </button>
      {open && (
        <div className="mt-3 rounded-2xl bg-gray-50 px-4 py-4">
          <p className="mb-3 text-xs font-black text-gray-500">공식 해설 대본</p>
          <div className="space-y-3">
            {paragraphs.map((paragraph, index) => (
              <p key={`${paragraph.slice(0, 20)}-${index}`} className="text-pretty-ko text-sm leading-7 text-gray-700">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function formatScriptParagraphs(text) {
  if (!text) return []

  const existingParagraphs = text
    .split(/\n{2,}/)
    .map(paragraph => normalizeSpaces(paragraph))
    .filter(Boolean)

  const sourceParagraphs = existingParagraphs.length > 1
    ? existingParagraphs
    : chunkSentences(splitSentences(normalizeSpaces(text)))

  return sourceParagraphs.flatMap(paragraph => splitLongParagraph(paragraph))
}

function splitSentences(text) {
  return text
    .split(/(?<=[.!?。！？요다죠니다까])\s+/)
    .map(sentence => sentence.trim())
    .filter(Boolean)
}

function chunkSentences(sentences, sentencesPerParagraph = 2) {
  const paragraphs = []

  for (let index = 0; index < sentences.length; index += sentencesPerParagraph) {
    paragraphs.push(sentences.slice(index, index + sentencesPerParagraph).join(' '))
  }

  return paragraphs
}

function splitLongParagraph(paragraph, maxLength = 260) {
  if (paragraph.length <= maxLength) return [paragraph]

  const sentences = splitSentences(paragraph)
  const paragraphs = []
  let current = ''

  sentences.forEach(sentence => {
    const next = [current, sentence].filter(Boolean).join(' ')
    if (next.length > maxLength && current) {
      paragraphs.push(current)
      current = sentence
      return
    }

    current = next
  })

  if (current) paragraphs.push(current)
  return paragraphs.length ? paragraphs : [paragraph]
}

function normalizeSpaces(value) {
  return String(value).replace(/\s+/g, ' ').trim()
}
