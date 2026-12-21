import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <p className="font-display text-sm font-semibold uppercase tracking-widest text-brand-700">
        404
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold text-stone-900 sm:text-4xl">
        Page Not Found
      </h1>
      <p className="mt-3 text-base text-stone-600">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-full bg-brand-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-900"
      >
        Back to Home
      </Link>
    </section>
  );
}
