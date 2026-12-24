import { BadgeCheck, ClipboardCheck, FileCheck2, Microscope, Package, Ruler } from 'lucide-react';
import { FeatureCard, SectionHead } from './ui.jsx';

export default function Quality() {
  return (
    <section id="quality" className="section section--dark" aria-labelledby="quality-title">
      <div className="container">
        <SectionHead eyebrow="Checked before it ships" title="Quality Assurance" id="quality-title">
          Problems are far cheaper to fix at the factory than at the destination port. Quality
          checks are scheduled into the order timeline, with findings reported to you in writing.
        </SectionHead>

        <div className="grid-three">
          <FeatureCard icon={Microscope} title="Product Quality Inspection" text="Inspection of goods against the agreed standard during or after production." index={0} className="card--dark" />
          <FeatureCard icon={BadgeCheck} title="Supplier Quality Verification" text="Review of a supplier’s production facilities, processes and quality controls." index={1} className="card--dark" />
          <FeatureCard icon={Ruler} title="Product Specification Checks" text="Dimensions, materials, grade and finish compared with your approved specification." index={2} className="card--dark" />
          <FeatureCard icon={Package} title="Packaging Standards" text="Packing, labelling and palletisation checked for transit protection and destination rules." index={0} className="card--dark" />
          <FeatureCard icon={ClipboardCheck} title="Pre-shipment Inspection Coordination" text="Inspections arranged with independent agencies before goods leave the supplier." index={1} className="card--dark" />
          <FeatureCard icon={FileCheck2} title="Quality Documentation" text="Inspection reports, test results and photographs shared with you before dispatch." index={2} className="card--dark" />
        </div>
      </div>
    </section>
  );
}
