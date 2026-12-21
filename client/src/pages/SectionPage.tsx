interface SectionPageProps {
  title: string;
  description: string;
}

export function SectionPage({ title, description }: SectionPageProps) {
  return (
    <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm sm:p-12">
        <h1 className="font-display text-3xl font-bold text-brand-900 sm:text-4xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">{description}</p>
      </div>
    </section>
  );
}
