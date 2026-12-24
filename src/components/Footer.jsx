import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { useEnquiry } from '../lib/enquiry.jsx';
import { Logo } from './ui.jsx';

function FooterNav({ title, children }) {
  return (
    <nav aria-label={`Footer — ${title}`}>
      <h2>{title}</h2>
      <ul>{children}</ul>
    </nav>
  );
}

export default function Footer() {
  const { requestEnquiry } = useEnquiry();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 900);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <a href="#home" aria-label="NEON Global Trade, back to top"><Logo /></a>
            <p>
              Neon is an international export and import company coordinating sourcing,
              procurement, trade documentation, customs and multi-modal freight.
            </p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => requestEnquiry({ type: 'General Contact' })}>
              Contact the trade desk <ArrowRight aria-hidden="true" />
            </button>
          </div>

          <FooterNav title="Company">
            <li><a href="#home">Home</a></li>
            <li><a href="#about">About Us</a></li>
            <li><a href="#products">Products</a></li>
            <li><a href="#services">Services</a></li>
            <li><a href="#network">Global Network</a></li>
            <li><a href="#contact">Contact</a></li>
          </FooterNav>
          <FooterNav title="Services">
            <li><a href="#services">Sea, Air &amp; Land Freight</a></li>
            <li><a href="#procurement">Procurement Solutions</a></li>
            <li><a href="#customs">Customs &amp; Compliance</a></li>
            <li><a href="#quality">Quality Assurance</a></li>
            <li><a href="#warehousing">Warehousing &amp; Distribution</a></li>
          </FooterNav>
          <FooterNav title="Resources">
            <li><a href="#products">Product Portfolio</a></li>
            <li><a href="#documentation">Trade Documentation</a></li>
            <li><a href="#supply-chain">Supply Chain Operations</a></li>
            <li><a href="#process">How It Works</a></li>
            <li><a href="#reviews">Feedback &amp; Reviews</a></li>
          </FooterNav>
        </div>

        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} Neon Global Trade. All rights reserved.</p>
          <p>Export · Import · Logistics</p>
        </div>
      </div>


      <button
        type="button"
        className={`to-top${showTop ? ' is-visible' : ''}`}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <ArrowUp aria-hidden="true" />
      </button>
    </footer>
  );
}
