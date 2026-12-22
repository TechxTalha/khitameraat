import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

const CURRENT_YEAR = new Date().getFullYear();

const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/khitameraat/' },
  { label: 'Instagram', href: 'https://www.instagram.com/khitameraat' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@khi.tameraat' },
  { label: 'Facebook', href: 'https://www.facebook.com/share/14Ubg4LPtra/' },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-sand-border bg-brand-950 text-stone-300">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        {/* Large Brand Statement Strip */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-12 lg:flex-row lg:items-end">
          <div className="flex items-center gap-4">
            <img
              src="/logo.png?v=2"
              alt="KHI Tameraat logo"
              width={465}
              height={271}
              className="h-12 w-auto rounded-xl bg-white p-1.5 object-contain sm:h-14"
            />
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                KHI Tameraat <span className="italic text-brand-400">(PVT) LTD</span>
              </h2>
              <p className="mt-1 text-xs font-medium tracking-[0.18em] text-stone-400 uppercase">
                Architecture &middot; Structural Engineering &middot; Turnkey Construction
              </p>
            </div>
          </div>

          <Link
            to="/contact"
            className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 bg-white/5 px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:border-brand-400 hover:bg-brand-700 lg:self-auto"
          >
            Arrange a Studio Meeting
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Columns */}
        <div className="grid gap-10 border-b border-white/10 py-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="max-w-md text-sm leading-relaxed text-stone-300/85">
              For over 15 years, we have shaped enduring family residences, educational campuses,
              and commercial landmarks across Rawalpindi, Islamabad, Faisalabad, and Narowal —
              uniting honest craftsmanship with modern architectural grace.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-stone-300 transition hover:border-brand-400 hover:text-white"
                >
                  {item.label}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-sans text-[11px] font-semibold tracking-[0.2em] text-brand-400 uppercase">
              Practice
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/" className="transition hover:text-white">Home</Link></li>
              <li><Link to="/services" className="transition hover:text-white">Services &amp; Process</Link></li>
              <li><Link to="/projects" className="transition hover:text-white">Selected Works</Link></li>
              <li><Link to="/team" className="transition hover:text-white">Leadership &amp; Engineers</Link></li>
              <li><Link to="/testimonials" className="transition hover:text-white">Client Stories</Link></li>
              <li><Link to="/contact" className="transition hover:text-white">Contact Atelier</Link></li>
            </ul>
          </div>

          <div className="space-y-4 text-sm md:col-span-4">
            <h3 className="font-sans text-[11px] font-semibold tracking-[0.2em] text-brand-400 uppercase">
              Rawalpindi Head Office
            </h3>
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <span>Office # 431, Block D, Satellite Town, Rawalpindi, Pakistan</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-brand-400" />
              <span>
                <a href="tel:+923121955286" className="transition hover:text-white">+92 312 1955286</a>
                <span className="mx-2 text-stone-600">/</span>
                <a href="tel:+923111144888" className="transition hover:text-white">+92 311 1144888</a>
              </span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-brand-400" />
              <a href="mailto:info@khitameraat.com" className="transition hover:text-white">
                info@khitameraat.com
              </a>
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 text-xs text-stone-400 sm:flex-row">
          <p>&copy; {CURRENT_YEAR} KHI Tameraat (PVT) LTD. All rights reserved.</p>
          <p className="font-display text-base italic text-stone-300">
            Building Dreams, Creating Realities
          </p>
        </div>
      </div>
    </footer>
  );
}
