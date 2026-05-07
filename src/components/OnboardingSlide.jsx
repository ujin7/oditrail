export default function OnboardingSlide({ title, description }) {
  return (
    <div className="flex-1 flex items-center justify-center px-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 leading-snug">{title}</h2>
        <p className="text-sm text-gray-500 leading-relaxed mt-4">{description}</p>
      </div>
    </div>
  )
}
