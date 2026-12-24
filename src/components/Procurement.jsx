import { ArrowRight, Boxes, ClipboardList, Globe, Scale, Search, ShoppingCart } from 'lucide-react';
import { useEnquiry } from '../lib/enquiry.jsx';
import { SectionHead } from './ui.jsx';

function NumberedCard({ no, icon: Icon, title, text, delay }) {
  return (
    <li className="card card--dark numbered-card" data-reveal style={{ '--d': delay }}>
      <div className="numbered-card__top">
        <span className="icon-badge icon-badge--dark" aria-hidden="true"><Icon /></span>
        <span className="numbered-card__no" aria-hidden="true">{no}</span>
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </li>
  );
}

export default function Procurement() {
  const { requestEnquiry } = useEnquiry();
  return (
    <section id="procurement" className="section section--dark" aria-labelledby="procurement-title">
      <div className="container split split--sticky">
        <SectionHead
          align="left"
          eyebrow="Sourcing desk"
          title="Procurement Solutions"
          id="procurement-title"
          action={
            <button type="button" className="btn btn--primary" onClick={() => requestEnquiry({ type: 'Procurement & Sourcing' })}>
              Start a sourcing request <ArrowRight aria-hidden="true" />
            </button>
          }
        >
          Finding a product is easy. Finding a dependable supplier at the right price, with the
          right paperwork, is the hard part. Our procurement desk handles that work for you —
          from the first supplier search to a confirmed bulk order.
        </SectionHead>

        <ol className="numbered-grid">
          <NumberedCard no="01" icon={Globe} title="Global Supplier Sourcing" text="We search across producing regions to shortlist manufacturers and exporters that match your product brief." delay="0ms" />
          <NumberedCard no="02" icon={ShoppingCart} title="Product Procurement" text="From sample requests to confirmed orders, we manage the buying process on your behalf." delay="100ms" />
          <NumberedCard no="03" icon={Search} title="Supplier Identification" text="Background checks on business registration, production capability and export experience before introduction." delay="0ms" />
          <NumberedCard no="04" icon={Scale} title="Price Negotiation Support" text="Comparable quotations, Incoterms and payment terms set side by side so you negotiate from a clear position." delay="100ms" />
          <NumberedCard no="05" icon={ClipboardList} title="Purchase Coordination" text="Purchase orders, production timelines and dispatch dates tracked with the supplier until goods are ready." delay="0ms" />
          <NumberedCard no="06" icon={Boxes} title="Bulk Order Procurement" text="Volume requirements split or consolidated across suppliers to balance price, capacity and lead time." delay="100ms" />
        </ol>
      </div>
    </section>
  );
}
