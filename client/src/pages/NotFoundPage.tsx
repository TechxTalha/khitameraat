import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';

export function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-4xl flex-col items-center px-4 py-32 text-center sm:px-6">
      <PageMeta
        title="Page Not Found"
        description="The requested page could not be found on khitameraat.com."
        canonicalPath="/404"
        noindex
      />
      <p className="font-display text-3xl italic text-brand-700">404</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight text-stone-900 sm:text-6xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-stone-600 sm:text-base">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-700 px-7 py-3.5 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Return Home
      </Link>
    </section>
  );
}
