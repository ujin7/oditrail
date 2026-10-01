const SCENES = {
  characters: {
    icon: 'O',
  },
  audio: {
    icon: '▶',
  },
  course: {
    icon: '✓',
  },
}

export default function OnboardingSlide({ eyebrow, title, description, scene }) {
  const visual = SCENES[scene] || SCENES.characters

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center px-6 py-6">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[2rem] bg-emerald-50 text-3xl font-black text-[#075f5b] lg:h-24 lg:w-24 lg:text-4xl">
          {visual.icon}
        </div>

        <p className="text-sm font-black text-emerald-700">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-black leading-snug text-gray-950">{title}</h2>
        <p className="mt-4 text-sm font-semibold leading-relaxed text-gray-500">{description}</p>
      </div>
    </div>
  )
}
