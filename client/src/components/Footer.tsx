import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="bg-brand-950 text-stone-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <h2 className="font-display text-lg font-bold text-white">KHI Tameraat (PVT) LTD</h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-300">
            Residential &amp; commercial construction, architectural design, and full-scale
            renovation across Rawalpindi, Islamabad, and major cities in Pakistan.
          </p>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-brand-300">
            Quick Links
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-300">
            <li><Link to="/services" className="hover:text-white">Services</Link></li>
            <li><Link to="/projects" className="hover:text-white">Projects</Link></li>
            <li><Link to="/team" className="hover:text-white">Team</Link></li>
            <li><Link to="/testimonials" className="hover:text-white">Testimonials</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>

        <div className="space-y-3 text-sm text-stone-300">
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-brand-300">
            Contact
          </h3>
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
            <span>Office # 431, Block D, Satellite Town, Rawalpindi</span>
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-brand-300" />
            <span>
              <a href="tel:+923121955286" className="hover:text-white">+92 312 1955286</a>
              {' / '}
              <a href="tel:+923111144888" className="hover:text-white">+92 311 1144888</a>
            </span>
          </p>
          <p className="flex items-center gap-2">
            <Mail className="h-4 w-4 shrink-0 text-brand-300" />
            <a href="mailto:info@khitameraat.com" className="hover:text-white">
              info@khitameraat.com
            </a>
          </p>
        </div>
      </div>

      <div className="border-t border-brand-800/70 py-5 text-center text-xs text-stone-400">
        &copy; {CURRENT_YEAR} KHI Tameraat (PVT) LTD. All rights reserved.
      </div>
    </footer>
  );
}
