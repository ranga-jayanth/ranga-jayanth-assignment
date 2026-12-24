import { useEffect, useRef } from 'react';
import { Check, Anchor, FileText, Package, Receipt, ScrollText, Stamp } from 'lucide-react';
import { SectionHead } from './ui.jsx';

function Detail({ text }) {
  return <li><Check aria-hidden="true" /> {text}</li>;
}

/**
 * One document card. Top row: the title (last word set in italic) beside the
 * document tag and summary. Bottom row: the "typically includes" panel beside
 * a navy panel carrying the document number and what it is used for.
 * `children` are its <Detail> items.
 */
function DocCard({ index, icon: Icon, title, summary, purpose, children }) {
  const cut = title.lastIndexOf(' ');
  const no = String(index + 1).padStart(2, '0');
  return (
    <li className="doc-card" style={{ '--i': index }}>
      <div className="doc-card__top">
        <h3>{title.slice(0, cut)} <em>{title.slice(cut + 1)}</em></h3>
        <div className="doc-card__intro">
          <span className="doc-card__tag"><Icon aria-hidden="true" /> Document {no} / 06</span>
          <p>{summary}</p>
        </div>
      </div>
      <div className="doc-card__bottom">
        <div className="doc-card__includes">
          <h4>Typically includes</h4>
          <ul className="check-list">{children}</ul>
        </div>
        <div className="doc-card__purpose">
          <span className="doc-card__num" aria-hidden="true">{no}</span>
          <span className="doc-card__label"><Check aria-hidden="true" /> Used for</span>
          <p>{purpose}</p>
        </div>
      </div>
    </li>
  );
}

/**
 * Stacking sticky cards. Each document card sticks below the header; as the
 * next card slides over it, the covered card scales down slightly. The scale is
 * written to a CSS variable so only `transform` is animated.
 */
export default function Documentation() {
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const cards = Array.from(list.children);
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = list.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const rects = cards.map((card) => card.getBoundingClientRect()); // read phase
      cards.forEach((card, i) => {                                     // write phase
        const next = rects[i + 1];
        if (!next) return;
        const covered = Math.min(1, Math.max(0, (rects[i].bottom - next.top) / rects[i].height));
        card.style.setProperty('--stack', covered.toFixed(3));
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
    <section id="documentation" className="section section--tint" aria-labelledby="docs-title">
      <div className="container">
        <SectionHead eyebrow="Paperwork, handled" title="Documentation & Compliance" id="docs-title">
          International trade runs on documents. These are the six document groups we prepare,
          check or advise on — what each one is for and what it normally contains.
        </SectionHead>

        <ol className="doc-stack" ref={listRef}>
          <DocCard
            index={0}
            icon={Receipt}
            title="Commercial Invoice"
            summary="The seller’s bill to the buyer and the primary document customs authorities use to assess the value of goods."
            purpose="Customs valuation, payment and proof of sale"
          >
            <Detail text="Seller and buyer details" />
            <Detail text="Description, quantity and unit price of goods" />
            <Detail text="Incoterms, currency and payment terms" />
            <Detail text="Country of origin and HS code" />
          </DocCard>
          <DocCard
            index={1}
            icon={Package}
            title="Packing List"
            summary="An itemised record of how the shipment is packed, used by carriers, warehouses and customs to identify cargo."
            purpose="Cargo handling, inspection and reconciliation"
          >
            <Detail text="Number and type of packages" />
            <Detail text="Marks and numbers on each package" />
            <Detail text="Net and gross weight" />
            <Detail text="Dimensions and volume" />
          </DocCard>
          <DocCard
            index={2}
            icon={Stamp}
            title="Certificate of Origin"
            summary="A declaration of the country in which the goods were produced, usually attested by a chamber of commerce or authorised body."
            purpose="Origin verification and preferential duty claims"
          >
            <Detail text="Exporter and consignee details" />
            <Detail text="Description of goods" />
            <Detail text="Declared country of origin" />
            <Detail text="Attestation by the issuing authority" />
          </DocCard>
          <DocCard
            index={3}
            icon={Anchor}
            title="Bill of Lading / Airway Bill"
            summary="The transport document issued by the carrier. A bill of lading covers sea freight; an air waybill covers air cargo."
            purpose="Receipt of goods and contract of carriage"
          >
            <Detail text="Shipper, consignee and notify party" />
            <Detail text="Ports or airports of loading and discharge" />
            <Detail text="Container, seal or flight details" />
            <Detail text="Freight terms (prepaid or collect)" />
          </DocCard>
          <DocCard
            index={4}
            icon={ScrollText}
            title="Export & Import Documentation"
            summary="The declarations and permits lodged with authorities in the exporting and importing countries."
            purpose="Legal release of goods at origin and destination"
          >
            <Detail text="Export declaration or shipping bill" />
            <Detail text="Import declaration or bill of entry" />
            <Detail text="Licences and permits where applicable" />
            <Detail text="Cargo insurance certificate" />
          </DocCard>
          <DocCard
            index={5}
            icon={FileText}
            title="Trade Documentation Guidance"
            summary="Some products and destinations require additional certificates. We advise which apply to your shipment before it moves."
            purpose="Product-specific and destination-specific compliance"
          >
            <Detail text="Phytosanitary and fumigation certificates" />
            <Detail text="Inspection and quality certificates" />
            <Detail text="Safety data sheets for regulated goods" />
            <Detail text="Destination-specific labelling requirements" />
          </DocCard>
        </ol>

        <p className="notice" data-reveal>
          <FileText aria-hidden="true" />
          <span>
            Requirements vary by product and destination. We confirm the exact document set for
            each shipment before it moves.
          </span>
        </p>
      </div>
    </section>
  );
}
