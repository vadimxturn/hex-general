import React, { useCallback, useState } from 'react';
import {
  Header, Hero, TrustStrip, Problems, Reviews, Band, Services, HowItWorks,
  BeforeAfter, WhyHex, Crew, Faq, FinalCta, Footer, MobileBar,
} from './components/Sections.jsx';
import BathroomDesigner from './components/BathroomDesigner.jsx';
import QuoteModal from './components/QuoteModal.jsx';
import ThankYou from './components/ThankYou.jsx';
import Lp2Page from './components/Lp2.jsx';
import CalculatorPage, { CalculatorThankYou } from './components/Calculator.jsx';
import { useMotion } from './useMotion.js';

export default function App() {
  useMotion();
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/thank-you') return <ThankYou />;
  if (path === '/lp-2') return <Lp2Page />;
  if (path === '/calculator') return <CalculatorPage />;
  if (path === '/calculator/thank-you') return <CalculatorThankYou />;
  return <LandingPage />;
}

function LandingPage() {
  const [open, setOpen] = useState(false);
  const openQuote = useCallback(() => setOpen(true), []);
  const closeQuote = useCallback(() => setOpen(false), []);

  return (
    <>
      <Header onQuote={openQuote} />
      <main>
        <Hero onQuote={openQuote} />
        <TrustStrip />
        <BathroomDesigner />
        <Problems onQuote={openQuote} />
        <Reviews onQuote={openQuote} />
        <Band onQuote={openQuote} />
        <Services onQuote={openQuote} />
        <HowItWorks onQuote={openQuote} />
        <BeforeAfter onQuote={openQuote} />
        <WhyHex onQuote={openQuote} />
        <Crew onQuote={openQuote} />
        <Faq onQuote={openQuote} />
        <FinalCta onQuote={openQuote} />
      </main>
      <Footer />
      <MobileBar onQuote={openQuote} />
      <QuoteModal open={open} onClose={closeQuote} />
    </>
  );
}
