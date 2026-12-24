import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useEnquiry } from '../lib/enquiry.jsx';
import { Logo, useActiveSection } from './ui.jsx';

// Section ids watched to highlight the current navigation link.
const SECTION_IDS = ['home', 'about', 'products', 'services', 'network', 'contact'];

function NavLink({ id, label, active, onNavigate }) {
  return (
    <li>
      <a href={`#${id}`} className={active === id ? 'is-active' : ''} aria-current={active === id ? 'true' : undefined} onClick={onNavigate}>
        <span>{label}</span>
      </a>
    </li>
  );
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);
  const close = () => setOpen(false);
  const { requestEnquiry } = useEnquiry();

  useEffect(() => {
    // Past the hero the bar slides away on the way down and returns on the way up.
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > window.innerHeight * 0.8);
        lastY = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Mobile menu: lock page scroll, close on Escape or when resized to desktop.
  useEffect(() => {
    document.body.classList.toggle('no-scroll', open);
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const mq = window.matchMedia('(min-width: 64em)');
    const onChange = () => mq.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    mq.addEventListener('change', onChange);
    return () => {
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onChange);
      document.body.classList.remove('no-scroll');
    };
  }, [open]);

  const quote = () => {
    setOpen(false);
    requestEnquiry({ type: 'Business Quote' });
  };

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${hidden ? ' is-hidden' : ''}${open ? ' is-open' : ''}`}>
      <a className="skip-link" href="#main">Skip to main content</a>

      <div className="container navbar">
        <a href="#home" className="navbar__brand" aria-label="NEON Global Trade, home" onClick={() => setOpen(false)}>
          <Logo />
        </a>

        <nav id="primary-nav" className="nav" aria-label="Primary">
          <ul>
            <NavLink id="home" label="Home" active={active} onNavigate={close} />
            <NavLink id="about" label="About Us" active={active} onNavigate={close} />
            <NavLink id="products" label="Products" active={active} onNavigate={close} />
            <NavLink id="services" label="Services" active={active} onNavigate={close} />
            <NavLink id="network" label="Global Network" active={active} onNavigate={close} />
            <NavLink id="contact" label="Contact" active={active} onNavigate={close} />
          </ul>
          <button type="button" className="btn btn--primary nav__cta" onClick={quote}>
            Request a Quote <ArrowRight aria-hidden="true" />
          </button>
        </nav>

        <button type="button" className="btn btn--primary btn--sm navbar__cta" onClick={quote}>
          Request a Quote <ArrowRight aria-hidden="true" />
        </button>

        <button
          type="button"
          className="burger"
          aria-expanded={open}
          aria-controls="primary-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
