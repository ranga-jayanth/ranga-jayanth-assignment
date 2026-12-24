// Small shared building blocks used across sections.
import { useEffect, useRef, useState } from 'react';

export function Logo() {
  return (
    <span className="logo">
      <svg className="logo__mark" viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="8" style={{ fill: 'var(--charcoal)' }} />
        <rect x=".75" y=".75" width="38.5" height="38.5" rx="7.25" fill="none" strokeOpacity=".5" strokeWidth="1.5" style={{ stroke: 'var(--orange)' }} />
        <path d="M11 29V11l18 18V11" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--orange)' }} />
      </svg>
      <span className="logo__text">
        <span className="logo__name">NEON</span>{" "}
        <span className="logo__tag">Global Trade</span>
      </span>
    </span>
  );
}

/**
 * Headline text split into words, each inside a clipping mask. After layout,
 * every word is tagged with the index of the visual line it sits on, so the
 * CSS can reveal the headline one line at a time.
 */
export function SplitText({ text, accentFrom = Infinity }) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const assign = () => {
      const masks = Array.from(root.querySelectorAll('.line-mask'));
      const tops = masks.map((mask) => mask.offsetTop); // read phase
      let line = -1;
      let top = null;
      masks.forEach((mask, i) => {                      // write phase
        if (tops[i] !== top) {
          top = tops[i];
          line += 1;
        }
        mask.style.setProperty('--line', line);
      });
    };
    assign();
    const ro = new ResizeObserver(assign);
    ro.observe(root);
    document.fonts?.ready.then(assign);
    return () => ro.disconnect();
  }, [text]);

  const words = text.split(' ');
  return (
    <span ref={ref} className="split-text">
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className="line-mask">
            <span className={`line-word${i >= accentFrom ? ' text-accent' : ''}`}>{word}</span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}

/**
 * Paragraph whose words brighten in reading order as it scrolls up the screen.
 * Purely CSS-driven (see `.scrub`); where scroll-driven animations are not
 * supported, or reduced motion is requested, the text is simply shown in full.
 */
export function ScrubText({ text }) {
  const words = text.split(' ');
  return (
    <p className="scrub" style={{ '--n': words.length }}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className="scrub__w" style={{ '--i': i }}>{word}</span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}

export function SectionHead({ eyebrow, title, children, action, align = 'center', id, accentFrom }) {
  return (
    <header className={`section-head section-head--${align}`} data-reveal="head">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 id={id}><SplitText text={title} accentFrom={accentFrom} /></h2>
      {children && <p>{children}</p>}
      {action}
    </header>
  );
}

export function FeatureCard({ icon: Icon, title, text, index = 0, className = '' }) {
  return (
    <article className={`card feature ${className}`} data-reveal style={{ '--d': `${Math.min(index, 5) * 100}ms` }}>
      <span className="icon-badge" aria-hidden="true">
        <Icon />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

/** Counts up from zero the first time it scrolls into view. */
export function Counter({ value, duration = 1400 }) {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();
  const numberRef = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const show = (n) => {
      if (numberRef.current) numberRef.current.textContent = String(n).padStart(2, '0');
    };
    if (reduced || !('IntersectionObserver' in window)) {
      show(value);
      return undefined;
    }
    show(0);
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          show(Math.round(value * (1 - (1 - t) ** 3))); // ease-out cubic
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, duration, reduced]);

  return (
    <span ref={ref} className="counter">
      <span ref={numberRef} aria-hidden="true">{String(value).padStart(2, '0')}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}

/** Labelled form control with inline error message. */
export function Field({ id, label, error, optional, children, className = '' }) {
  return (
    <div className={`field${error ? ' field--error' : ''} ${className}`}>
      <label htmlFor={id}>
        {label}
        {optional && <span className="field__optional"> (optional)</span>}
      </label>
      {children}
      {error && (
        <span className="field__error" id={`${id}-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

const COUNTRIES = [
  'Australia', 'Bangladesh', 'Belgium', 'Brazil', 'Canada', 'China', 'Egypt', 'France', 'Germany',
  'India', 'Indonesia', 'Italy', 'Japan', 'Kenya', 'Malaysia', 'Mexico', 'Netherlands', 'Nigeria',
  'Oman', 'Qatar', 'Saudi Arabia', 'Singapore', 'South Africa', 'South Korea', 'Spain',
  'Sri Lanka', 'Thailand', 'Turkey', 'United Arab Emirates', 'United Kingdom', 'United States',
  'Vietnam',
];

/**
 * Country field: a text input with our own suggestion list beneath it. The
 * visitor can type any country; the list narrows as they type and stays inside
 * the form instead of the browser's own oversized pop-up.
 */
export function CountryInput({ id, value, onChange, onBlur, placeholder, invalid, autoComplete = 'off' }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listRef = useRef(null);

  const query = value.trim().toLowerCase();
  const exact = COUNTRIES.some((c) => c.toLowerCase() === query);
  const matches = !query || exact
    ? COUNTRIES
    : [
        ...COUNTRIES.filter((c) => c.toLowerCase().startsWith(query)),
        ...COUNTRIES.filter((c) => !c.toLowerCase().startsWith(query) && c.toLowerCase().includes(query)),
      ];
  const shown = open && matches.length > 0;

  // Keep the highlighted suggestion in view while arrowing through the list.
  useEffect(() => {
    if (shown && active >= 0) listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [shown, active]);

  const pick = (country) => {
    onChange({ target: { value: country, type: 'text' } });
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!matches.length) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setOpen(true);
      setActive((i) => (shown ? (i + step + matches.length) % matches.length : step === 1 ? 0 : matches.length - 1));
    } else if (e.key === 'Enter' && shown && active >= 0) {
      e.preventDefault();
      pick(matches[active]);
    } else if (e.key === 'Escape' && shown) {
      e.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div className="combo">
      <input
        id={id}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={60}
        role="combobox"
        aria-expanded={shown}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={shown && active >= 0 ? `${id}-opt-${active}` : undefined}
        aria-invalid={invalid}
        onChange={(e) => { onChange(e); setOpen(true); setActive(-1); }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={(e) => { setOpen(false); setActive(-1); onBlur?.(e); }}
        onKeyDown={onKeyDown}
      />
      {shown && (
        <ul className="combo__list" id={`${id}-list`} role="listbox" ref={listRef}>
          {matches.map((country, i) => (
            <li
              key={country}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={country.toLowerCase() === query}
              className={i === active ? 'is-active' : ''}
              // mousedown, not click: it fires before the input loses focus
              onMouseDown={(e) => { e.preventDefault(); pick(country); }}
              onMouseEnter={() => setActive(i)}
            >
              {country}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function CategoryOptions() {
  return (
    <>
      <option>Agricultural Products</option>
      <option>Industrial Machinery</option>
      <option>Textiles &amp; Garments</option>
      <option>Electronics &amp; Electrical Products</option>
      <option>Raw Materials</option>
      <option>Consumer Goods</option>
      <option>Chemicals &amp; Plastics</option>
      <option>Building &amp; Construction Materials</option>
      <option>Food &amp; Beverages</option>
      <option>Automotive Parts</option>
      <option>Furniture &amp; Home Décor</option>
      <option>Medical &amp; Laboratory Supplies</option>
      <option>Packaging Materials</option>
      <option>Handicrafts &amp; Gift Items</option>
      <option>Other / Not listed</option>
    </>
  );
}

/* ==========================================================================
   Hooks: scroll reveal, reduced motion, active section, pointer/scroll effects
   ========================================================================== */
/**
 * Marks every `[data-reveal]` element with `data-revealed` as it scrolls into
 * view. A data attribute is used (not a class) so React re-renders that change
 * `className` never undo it, and a MutationObserver picks up elements that are
 * mounted later (for example a form that re-appears after being reset).
 */
export function useScrollReveal() {
  useEffect(() => {
    const pending = () => document.querySelectorAll('[data-reveal]:not([data-revealed])');
    if (!('IntersectionObserver' in window)) {
      pending().forEach((n) => n.setAttribute('data-revealed', ''));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', '');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    const scan = () => pending().forEach((n) => io.observe(n));
    scan();
    let frame = 0;
    const mo = new MutationObserver(() => {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; scan(); });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** Returns the id of the section currently under the header. */
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current = ids[0];
      let best = -Infinity;
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const top = el.getBoundingClientRect().top;
        if (top <= line && top > best) {
          best = top;
          current = id;
        }
      });
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ids]);
  return active;
}

const supportsScrollTimeline = () =>
  typeof CSS !== 'undefined' && CSS.supports('animation-timeline: scroll()');

/**
 * Page-level pointer and scroll effects, driven by CSS custom properties:
 *  - `.card`           --mx / --my   cursor-following spotlight
 *  - `.card[data-tilt]` --rx / --ry  3D tilt (max 4deg, fine pointers only)
 *  - `.scroll-progress` and `[data-parallax]` when the browser has no native
 *    scroll-driven animations (the CSS handles them natively where supported).
 * One passive listener each, throttled with requestAnimationFrame.
 */
export function usePageEffects() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const cleanups = [];

    /* Spotlight + tilt */
    let pointerFrame = 0;
    let lastEvent = null;
    let activeCard = null;
    const clearCard = (card) => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    };
    const applyPointer = () => {
      pointerFrame = 0;
      const card = lastEvent.target.closest?.('.card');
      if (activeCard && activeCard !== card) clearCard(activeCard);
      activeCard = card || null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = lastEvent.clientX - rect.left;
      const y = lastEvent.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      if (finePointer && !reduced && card.hasAttribute('data-tilt')) {
        card.style.setProperty('--ry', `${((x / rect.width - 0.5) * 8).toFixed(2)}deg`);
        card.style.setProperty('--rx', `${((0.5 - y / rect.height) * 8).toFixed(2)}deg`);
      }
    };
    const onPointerMove = (e) => {
      lastEvent = e;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(applyPointer);
    };
    const onPointerLeave = () => {
      if (activeCard) clearCard(activeCard);
      activeCard = null;
    };
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    cleanups.push(() => {
      document.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      cancelAnimationFrame(pointerFrame);
    });

    /* Fallback for scroll progress and parallax */
    if (!supportsScrollTimeline() && !reduced) {
      let scrollFrame = 0;
      const bar = document.querySelector('.scroll-progress');
      const update = () => {
        scrollFrame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (bar) bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
        const vh = window.innerHeight;
        document.querySelectorAll('[data-parallax]').forEach((el) => {
          const rect = el.parentElement.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > vh) return;
          const p = (vh - rect.top) / (vh + rect.height); // 0 → 1 across the viewport
          el.style.translate = `0 ${((p * 2 - 1) * 6).toFixed(2)}%`;
        });
      };
      const onScroll = () => {
        if (!scrollFrame) scrollFrame = requestAnimationFrame(update);
      };
      update();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      cleanups.push(() => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        cancelAnimationFrame(scrollFrame);
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);
}

/* ==========================================================================
   Form submission
   ========================================================================== */
// Form submission helper.
//
// 1. Tries the Node API (`server/index.js`) — used when the site is served by
//    `npm start`, or in development through the Vite proxy.
// 2. If no API is reachable (for example on static hosting such as GitHub
//    Pages), the submission is kept in the browser's localStorage so the form
//    still completes and nothing the visitor typed is lost.

const STORAGE_KEY = 'neon:submissions';

function makeReference() {
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `NEON-${stamp}${rand}`;
}

function saveLocally(kind, payload) {
  const reference = makeReference();
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    list.push({ kind, reference, ...payload });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable (private mode) — the reference is still returned */
  }
  return { reference, stored: 'local' };
}

/**
 * @param {'enquiries' | 'feedback'} kind
 * @param {Record<string, unknown>} payload
 * @returns {Promise<{ reference: string, stored: 'server' | 'local' }>}
 */
export async function submitForm(kind, payload) {
  const body = { ...payload, submittedAt: new Date().toISOString() };

  let response;
  try {
    response = await fetch(`/api/${kind}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return saveLocally(kind, body);
  }

  const isJson = (response.headers.get('content-type') || '').includes('application/json');

  if (response.ok && isJson) {
    const data = await response.json();
    return { reference: data.reference, stored: 'server' };
  }
  if (response.status === 422 && isJson) {
    const data = await response.json();
    const error = new Error(data.error || 'Please check the form and try again.');
    error.fields = data.fields || {};
    throw error;
  }
  return saveLocally(kind, body);
}

const EMAIL = /^[a-z0-9](?:[a-z0-9._%+-]*[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
export const isEmail = (value) => {
  const v = String(value).trim();
  return v.length <= 254 && !v.includes('..') && EMAIL.test(v);
};

/* Field checks shared by every form. Each returns an error message, or ''
   when the value is acceptable. */
export const check = {
  name(value, label = 'your full name') {
    const v = value.trim();
    if (!v) return `Enter ${label}.`;
    if (v.length < 2) return 'Name must be at least 2 characters.';
    if (v.length > 80) return 'Name must be 80 characters or fewer.';
    if (!/^\p{L}[\p{L}\p{M} .'’-]*$/u.test(v)) return 'Use letters only — no numbers or symbols.';
    return '';
  },
  company(value) {
    const v = value.trim();
    if (!v) return 'Enter your company name.';
    if (v.length < 2) return 'Company name must be at least 2 characters.';
    if (v.length > 120) return 'Company name must be 120 characters or fewer.';
    if (!/[\p{L}\p{N}]/u.test(v)) return 'Enter a valid company name.';
    return '';
  },
  email(value) {
    const v = value.trim();
    if (!v) return 'Enter your business email.';
    if (!isEmail(v)) return 'Enter a valid email, e.g. name@company.com.';
    return '';
  },
  /** Optional: an empty value passes. */
  phone(value) {
    const v = value.trim();
    if (!v) return '';
    if (!/^\+?[\d\s().-]+$/.test(v)) return 'Use digits only, with an optional + country code.';
    const digits = v.replace(/\D/g, '').length;
    if (digits < 7 || digits > 15) return 'Phone number must have 7 to 15 digits.';
    return '';
  },
  country(value, label = 'your country') {
    const v = value.trim();
    if (!v) return `Enter ${label}.`;
    if (v.length < 2 || v.length > 60 || !/^\p{L}[\p{L} .'’()-]*$/u.test(v)) return 'Enter a valid country name.';
    return '';
  },
  text(value, min, max, label) {
    const v = value.trim();
    if (!v) return `Enter ${label}.`;
    if (v.length < min) return `Please write at least ${min} characters (${v.length} so far).`;
    if (v.length > max) return `Please keep this under ${max} characters.`;
    return '';
  },
};

/** Runs a { field: () => message } map and keeps only the failures. */
export function runChecks(rules) {
  const errors = {};
  for (const [name, rule] of Object.entries(rules)) {
    const message = rule();
    if (message) errors[name] = message;
  }
  return errors;
}
