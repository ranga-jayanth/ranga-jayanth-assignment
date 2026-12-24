import { useEffect, useRef } from 'react';
import { ArrowRight, Plus, Cpu, Factory, Pickaxe, Shirt, ShoppingBag, Wheat } from 'lucide-react';
import prodAgri from '../assets/img/prod-agri.jpg';
import prodAgriSm from '../assets/img/prod-agri-sm.jpg';
import prodMachinery from '../assets/img/prod-machinery.jpg';
import prodMachinerySm from '../assets/img/prod-machinery-sm.jpg';
import prodTextiles from '../assets/img/prod-textiles.jpg';
import prodTextilesSm from '../assets/img/prod-textiles-sm.jpg';
import prodElectronics from '../assets/img/prod-electronics.jpg';
import prodElectronicsSm from '../assets/img/prod-electronics-sm.jpg';
import prodRaw from '../assets/img/prod-raw.jpg';
import prodRawSm from '../assets/img/prod-raw-sm.jpg';
import prodConsumer from '../assets/img/prod-consumer.jpg';
import prodConsumerSm from '../assets/img/prod-consumer-sm.jpg';
import { useEnquiry } from '../lib/enquiry.jsx';
import { SectionHead } from './ui.jsx';

const pad = (n) => String(n).padStart(2, '0');

/**
 * One category card: photo on top, then a meta line, title, short description
 * and an "Enquire now" row. The button's hit area is stretched over the whole
 * card, so clicking anywhere on it starts an enquiry for that category.
 */
function TradeCard({ index, icon: Icon, src, srcSet, alt, title, text, onEnquire }) {
  return (
    <article className="card trade-card" data-reveal="up" style={{ '--d': `${Math.min(index, 2) * 110}ms` }}>
      <div className="trade-card__img">
        <img src={src} srcSet={srcSet} sizes="(min-width: 64em) 26vw, 78vw" alt={alt} loading="lazy" decoding="async" width="800" height="600" />
      </div>
      <div className="trade-card__body">
        <p className="trade-card__meta">
          <span>Category {pad(index + 1)}</span>
          <span><Icon aria-hidden="true" /> Export · Import</span>
        </p>
        <h3>{title}</h3>
        <p className="trade-card__text">{text}</p>
        <button type="button" className="trade-card__cta" onClick={() => onEnquire(title)}>
          <span>Enquire now<span className="sr-only"> about {title}</span></span>
          <span className="trade-card__arrow" aria-hidden="true"><ArrowRight /></span>
        </button>
      </div>
    </article>
  );
}

function Category({ name, onEnquire }) {
  return (
    <li>
      <button type="button" className="chip" onClick={() => onEnquire(name)}>
        <Plus aria-hidden="true" /> {name}
      </button>
    </li>
  );
}

/**
 * "What we trade". The heading block is the first item of the row, followed by
 * the category cards and a closing call-to-action panel. The section pins to
 * the screen and ordinary vertical scrolling slides the whole row sideways, so
 * the heading travels off with the cards.
 * The wrapper is made taller by exactly the distance the row has to travel, so
 * one pixel scrolled moves the row one pixel. On short screens, or when
 * reduced motion is requested, the row is a normal swipeable rail instead.
 */
export default function Products() {
  const { requestEnquiry } = useEnquiry();
  const enquire = (category) => requestEnquiry({ type: 'Business Quote', category });
  const wrapRef = useRef(null);
  const pinRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!wrap || !pin || !track) return undefined;
    const tall = window.matchMedia('(min-height: 40em)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let travel = 0;
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!travel) return;
      const p = Math.min(1, Math.max(0, -wrap.getBoundingClientRect().top / travel));
      track.style.transform = `translate3d(${(-p * travel).toFixed(1)}px, 0, 0)`;
      wrap.style.setProperty('--p', p.toFixed(4));
    };
    const measure = () => {
      const pinned = tall.matches && !reduced.matches;
      wrap.classList.toggle('is-pinned', pinned);
      track.style.transform = '';
      // Travel far enough for the last panel to finish flush with the page gutter.
      const view = track.parentElement;
      const cs = getComputedStyle(view);
      const inner = view.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      travel = pinned ? Math.max(0, track.scrollWidth - inner) : 0;
      wrap.style.height = travel ? `${pin.offsetHeight + travel}px` : '';
      update();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(pin);
    document.fonts?.ready.then(measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    tall.addEventListener('change', measure);
    reduced.addEventListener('change', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      tall.removeEventListener('change', measure);
      reduced.removeEventListener('change', measure);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section id="products" className="section" aria-labelledby="products-title">
      <div className="hscroll" ref={wrapRef}>
        <div className="hscroll__pin" ref={pinRef}>
          <div className="hscroll__layout">
            <div className="hscroll__viewport">
              <div className="hscroll__track" ref={trackRef}>
                <div className="hscroll__intro">
                  <SectionHead align="left" eyebrow="What we trade" title="Explore Our Global Product Portfolio" accentFrom={3} id="products-title">
                    We handle export and import enquiries across the categories below. Select a category to
                    start an enquiry for that product line.
                  </SectionHead>
                </div>

                <TradeCard index={0} icon={Wheat} src={prodAgri} srcSet={`${prodAgriSm} 480w, ${prodAgri} 800w`} alt="Young crops growing in a field" title="Agricultural Products" text="Grains, pulses, spices, fresh and processed produce." onEnquire={enquire} />
                <TradeCard index={1} icon={Factory} src={prodMachinery} srcSet={`${prodMachinerySm} 480w, ${prodMachinery} 800w`} alt="Industrial process equipment and stainless steel piping" title="Industrial Machinery" text="Process equipment, machine tools, spares and components." onEnquire={enquire} />
                <TradeCard index={2} icon={Shirt} src={prodTextiles} srcSet={`${prodTextilesSm} 480w, ${prodTextiles} 800w`} alt="Garments hanging on a clothing rail" title="Textiles & Garments" text="Fabrics, yarn, home textiles and ready-made apparel." onEnquire={enquire} />
                <TradeCard index={3} icon={Cpu} src={prodElectronics} srcSet={`${prodElectronicsSm} 480w, ${prodElectronics} 800w`} alt="Close-up of an electronic circuit board" title="Electronics & Electrical Products" text="Components, assemblies, appliances and electrical fittings." onEnquire={enquire} />
                <TradeCard index={4} icon={Pickaxe} src={prodRaw} srcSet={`${prodRawSm} 480w, ${prodRaw} 800w`} alt="Timber being cut on a construction site" title="Raw Materials" text="Timber, metals, minerals, polymers and industrial inputs." onEnquire={enquire} />
                <TradeCard index={5} icon={ShoppingBag} src={prodConsumer} srcSet={`${prodConsumerSm} 480w, ${prodConsumer} 800w`} alt="Retail shelves stocked with fresh produce" title="Consumer Goods" text="Packaged foods, household items and everyday retail lines." onEnquire={enquire} />

                <aside className="trade-cta">
                  <span className="trade-cta__tag">Not listed?</span>
                  <h3>Looking for <em>something else?</em></h3>
                  <p>Tell us the product and we will confirm whether we can source it.</p>
                  <button type="button" className="trade-cta__btn" onClick={() => enquire('Other / Not listed')}>
                    Ask the trade desk <ArrowRight aria-hidden="true" />
                  </button>
                </aside>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="extra-categories" data-reveal>
          <h3>Additional business product categories</h3>
          <ul>
            <Category name="Chemicals & Plastics" onEnquire={enquire} />
            <Category name="Building & Construction Materials" onEnquire={enquire} />
            <Category name="Food & Beverages" onEnquire={enquire} />
            <Category name="Automotive Parts" onEnquire={enquire} />
            <Category name="Furniture & Home Décor" onEnquire={enquire} />
            <Category name="Medical & Laboratory Supplies" onEnquire={enquire} />
            <Category name="Packaging Materials" onEnquire={enquire} />
            <Category name="Handicrafts & Gift Items" onEnquire={enquire} />
          </ul>
          <p>
            Looking for something else?{' '}
            <button type="button" className="text-link text-link--inline" onClick={() => enquire('Other / Not listed')}>
              Tell us what you need
            </button>
            {' '}and we will confirm whether we can source it.
          </p>
        </div>
      </div>
    </section>
  );
}
