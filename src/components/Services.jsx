import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, FileCheck2, Plane, Ship, Truck, Warehouse } from 'lucide-react';
import svcSea from '../assets/img/svc-sea.jpg';
import svcSeaSm from '../assets/img/svc-sea-sm.jpg';
import svcAir from '../assets/img/svc-air.jpg';
import svcAirSm from '../assets/img/svc-air-sm.jpg';
import svcLand from '../assets/img/svc-land.jpg';
import svcLandSm from '../assets/img/svc-land-sm.jpg';
import svcWarehouse from '../assets/img/svc-warehouse.jpg';
import svcWarehouseSm from '../assets/img/svc-warehouse-sm.jpg';
import svcCustoms from '../assets/img/svc-customs.jpg';
import svcCustomsSm from '../assets/img/svc-customs-sm.jpg';
import { useEnquiry } from '../lib/enquiry.jsx';
import { SectionHead } from './ui.jsx';

const TOTAL = 5;
const pad = (n) => String(n).padStart(2, '0');

/** One photo on the pinned stage. Every slide up to the active one is unclipped. */
function Slide({ shown, src, srcSet, alt }) {
  return (
    <div className={`showcase__slide${shown ? ' is-shown' : ''}`}>
      <img src={src} srcSet={srcSet} sizes="(min-width: 64em) 50vw, 1px" alt={alt} loading="lazy" decoding="async" width="900" height="600" />
    </div>
  );
}

function Point({ text }) {
  return <li><Check aria-hidden="true" /> {text}</li>;
}

/** One service row (desktop) / card (phones). `children` are its <Point> items. */
function ServiceItem({ index, active, onSelect, icon: Icon, src, srcSet, alt, title, text, children }) {
  const { requestEnquiry } = useEnquiry();
  return (
    <li
      className={`showcase__item${index === active ? ' is-active' : ''}`}
      data-reveal
      style={{ '--d': `${Math.min(index, 3) * 80}ms`, '--i': index }}
      onMouseEnter={() => onSelect(index)}
      onFocus={() => onSelect(index)}
    >
      <div className="showcase__thumb">
        <img src={src} srcSet={srcSet} sizes="(min-width: 64em) 1px, 92vw" alt={alt} loading="lazy" decoding="async" width="900" height="600" />
      </div>
      <span className="showcase__no" aria-hidden="true">{pad(index + 1)}</span>
      <div className="showcase__body">
        <h3>
          <span className="icon-badge" aria-hidden="true"><Icon /></span>
          {title}
        </h3>
        <p>{text}</p>
        <ul className="check-list">{children}</ul>
        <button
          type="button"
          className="text-link"
          onClick={() => requestEnquiry({ type: 'Logistics & Freight', message: `I would like to enquire about ${title}.` })}
        >
          Enquire about {title} <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

/**
 * Scroll-synced showcase. On desktop a tall photo stage stays pinned beside
 * the list; as each service crosses the middle of the screen its photo wipes
 * up over the previous one and the counter advances. Hovering or focusing a
 * row selects it too. On phones the service cards stack: each pins under the
 * header while the next slides over it.
 */
export default function Services() {
  const listRef = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const items = Array.from(list.children);
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.5;
      let current = 0;
      items.forEach((item, i) => {
        if (item.getBoundingClientRect().top <= line) current = i;
      });
      setActive(current);
      // Phone stack: how far each card is covered by the one sliding over it.
      const rects = items.map((item) => item.getBoundingClientRect());
      items.forEach((item, i) => {
        const next = rects[i + 1];
        const covered = next ? Math.min(1, Math.max(0, (rects[i].bottom - next.top) / rects[i].height)) : 0;
        item.style.setProperty('--stack', covered.toFixed(3));
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section id="services" className="section section--tint" aria-labelledby="services-title">
      <div className="container">
        <SectionHead eyebrow="What we do" title="Our Comprehensive Services" id="services-title">
          Five core services that cover the physical movement of goods — bookable individually or
          combined into a single door-to-door arrangement.
        </SectionHead>

        <div className="showcase">
          <div className="showcase__stage" data-reveal="scale">
            <Slide shown={active >= 0} src={svcSea} srcSet={`${svcSeaSm} 480w, ${svcSea} 900w`} alt="Container ship at sea" />
            <Slide shown={active >= 1} src={svcAir} srcSet={`${svcAirSm} 480w, ${svcAir} 900w`} alt="Aircraft at an airport stand with cargo carts alongside" />
            <Slide shown={active >= 2} src={svcLand} srcSet={`${svcLandSm} 480w, ${svcLand} 900w`} alt="Freight truck on a mountain highway" />
            <Slide shown={active >= 3} src={svcWarehouse} srcSet={`${svcWarehouseSm} 480w, ${svcWarehouse} 900w`} alt="Warehouse interior with racked and palletised goods" />
            <Slide shown={active >= 4} src={svcCustoms} srcSet={`${svcCustomsSm} 480w, ${svcCustoms} 900w`} alt="Container terminal viewed from above" />
            <div className="showcase__hud" aria-hidden="true">
              <span className="showcase__count"><b>{pad(active + 1)}</b> / {pad(TOTAL)}</span>
              <span className="showcase__title" hidden={active !== 0}>Sea Freight</span>
              <span className="showcase__title" hidden={active !== 1}>Air Freight</span>
              <span className="showcase__title" hidden={active !== 2}>Land Transportation</span>
              <span className="showcase__title" hidden={active !== 3}>Warehouse &amp; Distribution</span>
              <span className="showcase__title" hidden={active !== 4}>Customs Clearance</span>
              <span className="showcase__bar"><i style={{ transform: `scaleX(${(active + 1) / TOTAL})` }} /></span>
            </div>
          </div>

          <ol className="showcase__list" ref={listRef}>
            <ServiceItem
              index={0}
              active={active}
              onSelect={setActive}
              icon={Ship}
              src={svcSea} srcSet={`${svcSeaSm} 480w, ${svcSea} 900w`}
              alt="Container ship at sea"
              title="Sea Freight"
              text="Ocean transport for full-container (FCL) and less-than-container (LCL) cargo on international trade lanes."
            >
              <Point text="FCL and LCL bookings" />
              <Point text="Port-to-port and door-to-door" />
              <Point text="Bill of lading coordination" />
            </ServiceItem>
            <ServiceItem
              index={1}
              active={active}
              onSelect={setActive}
              icon={Plane}
              src={svcAir} srcSet={`${svcAirSm} 480w, ${svcAir} 900w`}
              alt="Aircraft at an airport stand with cargo carts alongside"
              title="Air Freight"
              text="Air cargo for urgent, high-value or perishable consignments where transit time matters most."
            >
              <Point text="Airport-to-airport and door delivery" />
              <Point text="Air waybill preparation" />
              <Point text="Dimensional weight guidance" />
            </ServiceItem>
            <ServiceItem
              index={2}
              active={active}
              onSelect={setActive}
              icon={Truck}
              src={svcLand} srcSet={`${svcLandSm} 480w, ${svcLand} 900w`}
              alt="Freight truck on a mountain highway"
              title="Land Transportation"
              text="Road and rail haulage for inland movement between suppliers, ports, warehouses and consignees."
            >
              <Point text="Full and part truckloads" />
              <Point text="Port and airport transfers" />
              <Point text="Cross-border road movements" />
            </ServiceItem>
            <ServiceItem
              index={3}
              active={active}
              onSelect={setActive}
              icon={Warehouse}
              src={svcWarehouse} srcSet={`${svcWarehouseSm} 480w, ${svcWarehouse} 900w`}
              alt="Warehouse interior with racked and palletised goods"
              title="Warehouse & Distribution"
              text="Storage, handling and onward distribution arranged close to ports and consumption markets."
            >
              <Point text="Short and long-term storage" />
              <Point text="Consolidation and deconsolidation" />
              <Point text="Order dispatch coordination" />
            </ServiceItem>
            <ServiceItem
              index={4}
              active={active}
              onSelect={setActive}
              icon={FileCheck2}
              src={svcCustoms} srcSet={`${svcCustomsSm} 480w, ${svcCustoms} 900w`}
              alt="Container terminal viewed from above"
              title="Customs Clearance"
              text="Coordination with licensed customs brokers so declarations, duties and inspections are handled in order."
            >
              <Point text="Import and export declarations" />
              <Point text="HS code and duty guidance" />
              <Point text="Inspection scheduling support" />
            </ServiceItem>
          </ol>
        </div>
      </div>
    </section>
  );
}
