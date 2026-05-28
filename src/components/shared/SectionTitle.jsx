export default function SectionTitle({ title, subtitle, icon: Icon }) {
  return (
    <div className="flex items-start gap-3 mb-4 border-l-2 border-blue-500 pl-4">
      {Icon && <Icon className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />}
      <div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        {subtitle && <p className="text-sm text-[#94a3b8] mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}
