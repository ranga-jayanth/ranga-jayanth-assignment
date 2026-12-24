import { createContext, useCallback, useContext, useMemo, useState } from 'react';

// Any button on the page can call `requestEnquiry({ type, category })`.
// The main enquiry form (section 16) picks the values up, pre-selects them
// and the page scrolls to the form.

const EnquiryContext = createContext(null);

export function EnquiryProvider({ children }) {
  const [prefill, setPrefill] = useState({ stamp: 0 });

  const requestEnquiry = useCallback((values = {}) => {
    setPrefill({ ...values, stamp: Date.now() });
    const target = document.getElementById('contact');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const value = useMemo(() => ({ prefill, requestEnquiry }), [prefill, requestEnquiry]);
  return <EnquiryContext.Provider value={value}>{children}</EnquiryContext.Provider>;
}

export function useEnquiry() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) throw new Error('useEnquiry must be used inside <EnquiryProvider>');
  return ctx;
}
