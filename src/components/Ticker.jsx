/** One copy of the band's service names. */
function Row() {
  return (
    <ul className="ticker__row">
      <li>Sea Freight</li>
      <li>Air Freight</li>
      <li>Land Transportation</li>
      <li>Warehousing &amp; Distribution</li>
      <li>Customs Clearance</li>
      <li>Global Sourcing</li>
      <li>Trade Documentation</li>
      <li>Quality Inspection</li>
    </ul>
  );
}

/**
 * A slow band of service names between the hero and the first section — a
 * visual echo of cargo moving along a route. Decorative: the same services are
 * listed in full in the sections below, so the band is hidden from assistive
 * technology. It also slides a little further as the page scrolls past it
 * (see `.ticker__shift`), pauses on hover, and is static under reduced motion.
 * Four copies of the row keep the band full while it is shifted.
 */
export default function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker__shift">
        <div className="ticker__track">
          <Row />
          <Row />
          <Row />
          <Row />
        </div>
      </div>
    </div>
  );
}
