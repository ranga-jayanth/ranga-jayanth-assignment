import { ClipboardList, FileText, Handshake, Landmark, MapPin, PackageSearch, Ship, Warehouse } from 'lucide-react';
import { SectionHead } from './ui.jsx';

function Stage({ no, icon: Icon, title, text, delay, loop }) {
  return (
    <li className="chain__step" data-reveal style={{ '--d': delay, '--loop': loop }}>
      <span className="chain__no" aria-hidden="true">{no}</span>
      <span className="icon-badge icon-badge--ring" aria-hidden="true"><Icon /></span>
      <h3>{title}</h3>
      <p>{text}</p>
    </li>
  );
}

export default function SupplyChain() {
  return (
    <section id="supply-chain" className="section section--tint" aria-labelledby="chain-title">
      <div className="container">
        <SectionHead eyebrow="Source to destination" title="End-to-End Logistics Supply Chain Operations" id="chain-title">
          Eight connected stages, managed as one operation. You can engage Neon for the full chain
          or for the individual stages you need.
        </SectionHead>

        <ol className="chain">
          <Stage no="01" icon={PackageSearch} title="Product Sourcing" text="Identify the right product and producing region." delay="0ms" loop="-0s" />
          <Stage no="02" icon={Handshake} title="Supplier Coordination" text="Align on specification, samples and terms." delay="100ms" loop="-1.5s" />
          <Stage no="03" icon={ClipboardList} title="Purchase Management" text="Issue orders and monitor production." delay="200ms" loop="-3s" />
          <Stage no="04" icon={FileText} title="Export Documentation" text="Prepare invoices, lists and certificates." delay="300ms" loop="-4.5s" />
          <Stage no="05" icon={Landmark} title="Customs Coordination" text="File declarations and arrange clearance." delay="0ms" loop="-6s" />
          <Stage no="06" icon={Ship} title="International Shipping" text="Book sea, air or land freight." delay="100ms" loop="-7.5s" />
          <Stage no="07" icon={Warehouse} title="Warehousing" text="Receive, store and prepare cargo." delay="200ms" loop="-9s" />
          <Stage no="08" icon={MapPin} title="Final Delivery Coordination" text="Arrange last-leg delivery to the consignee." delay="300ms" loop="-10.5s" />
        </ol>
      </div>
    </section>
  );
}
