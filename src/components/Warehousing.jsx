import { ClipboardList, Container, MapPin, Network, Warehouse } from 'lucide-react';
import ScrollStory from './ScrollStory.jsx';

const STEPS = [
  { icon: Warehouse, title: 'Warehouse Coordination', text: 'Space arranged with warehouse operators near ports, airports and key markets.' },
  { icon: ClipboardList, title: 'Inventory Handling', text: 'Goods received, counted and recorded so stock positions stay accurate.' },
  { icon: Container, title: 'Cargo Storage', text: 'Short-term and long-term storage suited to the nature of the cargo.' },
  { icon: Network, title: 'Distribution Management', text: 'Outbound orders planned and dispatched to distributors, retailers or end customers.' },
  { icon: MapPin, title: 'Shipment Tracking Coordination', text: 'Status updates gathered from carriers and shared with you at each milestone.' },
];

/* Split video story: frames on one side, heading fixed on the other, cards
   sliding up beneath it. The inventory scene is Mixkit clip 4705 (Mixkit Stock
   Video Free License); the other scenes are stills from src/assets/img. */
export default function Warehousing() {
  return (
    <ScrollStory
      id="warehousing"
      titleId="warehousing-title"
      variant="split"
      reverse
      frames="frames-warehouse"
      eyebrow="Storage & onward movement"
      title="Warehousing & Distribution"
      intro="Cargo rarely moves straight from ship to shelf. We arrange the storage, handling and distribution in between, and keep you informed of where your goods are."
      steps={STEPS}
      closing={{ title: 'Receive · Store · Dispatch', text: 'Handling coordinated around your shipment schedule.' }}
      videoLabel="A warehouse dock, a stock count, racked cargo, parked trailers and a truck on the road"
      stillAlt="A Neon Global Trade truck and forklift at a warehouse dock"
    />
  );
}
