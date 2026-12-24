import { EnquiryProvider } from './lib/enquiry.jsx';
import { usePageEffects, useScrollReveal } from './components/ui.jsx';

import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Ticker from './components/Ticker.jsx';
import Services from './components/Services.jsx';
import Products from './components/Products.jsx';
import Procurement from './components/Procurement.jsx';
import ProcurementNetwork from './components/ProcurementNetwork.jsx';
import Documentation from './components/Documentation.jsx';
import Customs from './components/Customs.jsx';
import Quality from './components/Quality.jsx';
import SupplyChain from './components/SupplyChain.jsx';
import Process from './components/Process.jsx';
import Warehousing from './components/Warehousing.jsx';
import Network from './components/Network.jsx';
import WhyNeon from './components/WhyNeon.jsx';
import Trusted from './components/Trusted.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';

// The 17 mandatory homepage sections, in the order given in the brief.
function Page() {
  useScrollReveal();
  usePageEffects();
  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <Header />               {/* 01 Corporate header & navigation */}
      <main id="main">
        <Hero />               {/* 02 Global trade hero (slides + enquiry panel) */}
        <Ticker />             {/*    Decorative band of service names */}
        <Services />           {/* 03 Our comprehensive services */}
        <Products />           {/* 04 Global product portfolio */}
        <Procurement />        {/* 05 Procurement solutions */}
        <ProcurementNetwork /> {/* 06 Why choose our procurement network */}
        <Documentation />      {/* 07 Documentation & compliance */}
        <Customs />            {/* 08 Customs & trade compliance */}
        <Quality />            {/* 09 Quality assurance */}
        <SupplyChain />        {/* 10 End-to-end logistics supply chain */}
        <Process />            {/* 11 How Neon global trade works */}
        <Warehousing />        {/* 12 Warehousing & distribution */}
        <Network />            {/* 13 Global buyers & suppliers */}
        <WhyNeon />            {/* 14 Why businesses choose Neon */}
        <Trusted />            {/* 15 Trusted by businesses worldwide */}
        <Contact />            {/* 16 Global business enquiry & call to action */}
      </main>
      <Footer />               {/* 17 Corporate footer */}
    </>
  );
}

export default function App() {
  return (
    <EnquiryProvider>
      <Page />
    </EnquiryProvider>
  );
}
