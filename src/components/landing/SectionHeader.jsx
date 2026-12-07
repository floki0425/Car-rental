function SectionHeader({ title, align = 'left', action }) {
  return (
    <div className={`flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between ${align === 'center' ? 'text-center sm:block' : ''}`}>
      <div>
        <h2 className="text-[clamp(2rem,1.5rem+2vw,3.25rem)] font-bold tracking-[-0.035em] text-[var(--brand-dark)]">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export default SectionHeader
