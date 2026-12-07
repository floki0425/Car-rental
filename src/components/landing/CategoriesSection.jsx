import { Link } from 'react-router-dom'
import SectionHeader from './SectionHeader'

function CategoriesSection({ categories }) {
  return (
    <section id="destinations" className="bg-white px-4 py-24 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeader title="Find your fit" />

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={`/cars?type=${encodeURIComponent(category.name)}`}
              className="group overflow-hidden rounded-[28px] bg-[var(--brand-light)] transition-colors hover:bg-slate-100"
            >
              <article>
                <img
                  src={category.image}
                  alt={`${category.name} rental category`}
                  className="aspect-[16/8] w-full bg-slate-100 object-cover transition duration-700 group-hover:scale-[1.03]"
                  loading="lazy"
                />
                <div className="flex items-center justify-between gap-4 p-6 sm:p-7">
                  <h3 className="text-xl font-bold tracking-[-0.02em] text-[var(--brand-dark)]">{category.name}</h3>
                  <span className="text-sm font-medium text-gray-600">{category.count}</span>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CategoriesSection
