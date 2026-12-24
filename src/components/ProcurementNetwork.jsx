import { BadgeCheck, Eye, Layers, Tags, Users } from 'lucide-react';
import ScrollStory from './ScrollStory.jsx';

const STEPS = [
  { icon: BadgeCheck, title: 'Verified supplier information', text: 'Supplier profiles are checked against registration and trade documents before they are shared with you.' },
  { icon: Tags, title: 'Competitive sourcing opportunities', text: 'Multiple quotations for the same specification, so prices are compared on a like-for-like basis.' },
  { icon: Layers, title: 'Multiple product categories', text: 'One sourcing desk for agricultural, industrial, textile, electronic and consumer product lines.' },
  { icon: Users, title: 'Professional supplier coordination', text: 'A single coordinator manages samples, clarifications and follow-ups with each supplier.' },
  { icon: Eye, title: 'Transparent procurement communication', text: 'Quotations, supplier responses and order status are shared with you as they are received.' },
];

/* Full-section video story: 240 frames taken from the supplied video fill the
   section and follow the scroll; one glass card sits on top. */
export default function ProcurementNetwork() {
  return (
    <ScrollStory
      id="procurement-network"
      titleId="pn-title"
      variant="cover"
      frames="frames"
      eyebrow="Procurement network"
      title="Why Choose Our Procurement Network?"
      intro="A sourcing decision is only as good as the information behind it. Our network is built to give you accurate supplier data and a clear view of every option."
      steps={STEPS}
      closing={{ title: 'One sourcing desk', text: 'Suppliers, quotations and order status handled through a single coordinator.' }}
      videoLabel="The earth from space, a container ship, a cargo aircraft at a port, a warehouse and a shipment tracking screen"
      stillAlt="The earth seen from space"
    />
  );
}
