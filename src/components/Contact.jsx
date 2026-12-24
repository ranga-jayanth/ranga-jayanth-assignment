import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, FileText, Handshake, LoaderCircle, Mail, Ship } from 'lucide-react';
import { useEnquiry } from '../lib/enquiry.jsx';
import { CategoryOptions, CountryInput, Field, SectionHead, check, runChecks, submitForm } from './ui.jsx';

/** One of the four "what would you like to do" choices beside the form. */
function ActionCard({ icon: Icon, title, text, type, current, delay, onPick }) {
  const selected = current === type || (type === 'Export Enquiry' && current === 'Import Enquiry');
  return (
    <button
      type="button"
      className={`card card--dark action-card${selected ? ' is-active' : ''}`}
      aria-pressed={selected}
      data-reveal
      style={{ '--d': delay }}
      onClick={() => onPick(type)}
    >
      <span className="icon-badge icon-badge--dark" aria-hidden="true"><Icon /></span>
      <span className="action-card__title">{title}</span>
      <span className="action-card__text">{text}</span>
    </button>
  );
}

const EMPTY = {
  name: '', company: '', email: '', phone: '', country: '',
  enquiryType: 'Business Quote', category: '', message: '', consent: false,
};

export default function Contact() {
  const { prefill } = useEnquiry();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [flash, setFlash] = useState(false);
  const nameRef = useRef(null);

  // Apply values requested by buttons elsewhere on the page.
  useEffect(() => {
    if (!prefill.stamp) return undefined;
    setStatus('idle');
    setResult(null);
    setValues((v) => ({
      ...v,
      enquiryType: prefill.type || v.enquiryType,
      category: prefill.category || v.category,
      message: prefill.message && !v.message ? prefill.message : v.message,
    }));
    setFlash(true);
    const focusTimer = setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 700);
    const flashTimer = setTimeout(() => setFlash(false), 1600);
    return () => {
      clearTimeout(focusTimer);
      clearTimeout(flashTimer);
    };
  }, [prefill]);

  const set = (name) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const rules = {
    name: () => check.name(values.name),
    company: () => check.company(values.company),
    email: () => check.email(values.email),
    phone: () => check.phone(values.phone),
    country: () => check.country(values.country),
    message: () => check.text(values.message, 10, 2000, 'your requirement'),
    consent: () => (values.consent ? '' : 'Please confirm so we can reply to you.'),
  };
  const validate = () => runChecks(rules);
  // Check a filled-in field as soon as the visitor leaves it; empty ones wait for submit.
  const blur = (name) => () => { if (values[name] !== '') setErrors((er) => ({ ...er, [name]: rules[name]() || undefined })); };

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`cf-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    setStatus('sending');
    try {
      setResult(await submitForm('enquiries', { source: 'contact-form', ...values }));
      setStatus('done');
    } catch (err) {
      setErrors({ ...(err.fields || {}), form: err.message });
      setStatus('idle');
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setErrors({});
    setResult(null);
    setStatus('idle');
  };

  const pickType = (type) => {
    setValues((v) => ({ ...v, enquiryType: type }));
    if (status === 'done') reset();
    nameRef.current?.focus();
  };

  return (
    <section id="contact" className="section section--dark section--midnight contact" aria-labelledby="contact-title">
      <div className="container contact__layout">
        <div>
          <SectionHead align="left" eyebrow="Global business enquiry" title="Ready to Start Your Global Trade Journey?" id="contact-title">
            Choose what you would like to do and complete the form. Your enquiry goes to the
            Neon trade desk, and we reply to the email address you provide.
          </SectionHead>

          <div className="action-grid" role="group" aria-label="Choose an enquiry type">
            <ActionCard icon={FileText} title="Request a Business Quote" text="Pricing for a defined product, quantity and route." type="Business Quote" current={values.enquiryType} delay="0ms" onPick={pickType} />
            <ActionCard icon={Handshake} title="Become a Business Partner" text="For suppliers, buyers and logistics providers." type="Business Partnership" current={values.enquiryType} delay="80ms" onPick={pickType} />
            <ActionCard icon={Ship} title="Submit Import / Export Enquiry" text="Tell us what you want to ship and where." type="Export Enquiry" current={values.enquiryType} delay="0ms" onPick={pickType} />
            <ActionCard icon={Mail} title="Contact Neon" text="Any other question for our trade desk." type="General Contact" current={values.enquiryType} delay="80ms" onPick={pickType} />
          </div>
        </div>

        {status === 'done' && result ? (
          <div className="form-card form-card--done" role="status">
            <CheckCircle2 className="quote-panel__tick" aria-hidden="true" />
            <h3>Thank you, {values.name.split(' ')[0]}</h3>
            <p>
              Your <strong>{values.enquiryType.toLowerCase()}</strong> has been recorded. We will
              reply to <strong>{values.email}</strong>.
            </p>
            <p className="quote-panel__ref">Reference <strong>{result.reference}</strong></p>
            {result.stored === 'local' && (
              <p className="form-note">Saved in this browser — the enquiry API is not connected on this host.</p>
            )}
            <button type="button" className="btn btn--outline" onClick={reset}>Send another enquiry</button>
          </div>
        ) : (
          <form className={`form-card${flash ? ' is-flash' : ''}`} onSubmit={onSubmit} noValidate aria-labelledby="cf-title" data-reveal="right">
            <h3 id="cf-title">Business enquiry form</h3>
            <p className="form-card__lead">Fields are required unless marked optional.</p>

            <div className="form-grid">
              <Field id="cf-name" label="Full name" error={errors.name}>
                <input id="cf-name" ref={nameRef} value={values.name} onChange={set('name')} onBlur={blur('name')} maxLength={80} autoComplete="name" aria-invalid={!!errors.name} />
              </Field>
              <Field id="cf-company" label="Company" error={errors.company}>
                <input id="cf-company" value={values.company} onChange={set('company')} onBlur={blur('company')} maxLength={120} autoComplete="organization" aria-invalid={!!errors.company} />
              </Field>
              <Field id="cf-email" label="Business email" error={errors.email}>
                <input id="cf-email" type="email" value={values.email} onChange={set('email')} onBlur={blur('email')} maxLength={254} autoComplete="email" aria-invalid={!!errors.email} />
              </Field>
              <Field id="cf-phone" label="Phone" optional error={errors.phone}>
                <input id="cf-phone" type="tel" value={values.phone} onChange={set('phone')} onBlur={blur('phone')} maxLength={20} autoComplete="tel" placeholder="+00 000 000 0000" aria-invalid={!!errors.phone} />
              </Field>
              <Field id="cf-country" label="Country" error={errors.country}>
                <CountryInput id="cf-country" value={values.country} onChange={set('country')} onBlur={blur('country')} autoComplete="country-name" invalid={!!errors.country} />
              </Field>
              <Field id="cf-enquiryType" label="Enquiry type">
                <select id="cf-enquiryType" value={values.enquiryType} onChange={set('enquiryType')}>
                  <option>Business Quote</option>
                  <option>Export Enquiry</option>
                  <option>Import Enquiry</option>
                  <option>Logistics &amp; Freight</option>
                  <option>Procurement &amp; Sourcing</option>
                  <option>Business Partnership</option>
                  <option>General Contact</option>
                </select>
              </Field>
              <Field id="cf-category" label="Product category" optional className="field--full">
                <select id="cf-category" value={values.category} onChange={set('category')}>
                  <option value="">Select a category</option>
                  <CategoryOptions />
                </select>
              </Field>
              <Field id="cf-message" label="Your requirement" error={errors.message} className="field--full">
                <textarea id="cf-message" rows="4" value={values.message} onChange={set('message')} onBlur={blur('message')} maxLength={2000} placeholder="Product, quantity, origin, destination and timeline" aria-invalid={!!errors.message} />
              </Field>
            </div>

            <label className={`checkbox${errors.consent ? ' checkbox--error' : ''}`}>
              <input id="cf-consent" type="checkbox" checked={values.consent} onChange={set('consent')} aria-invalid={!!errors.consent} />
              <span>I agree that Neon may use these details to respond to my enquiry.</span>
            </label>
            {errors.consent && <span className="field__error" role="alert">{errors.consent}</span>}

            {errors.form && <p className="form-error" role="alert">{errors.form}</p>}

            <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={status === 'sending'}>
              {status === 'sending'
                ? <><LoaderCircle className="pulse" aria-hidden="true" /> Sending…</>
                : <>Send {values.enquiryType.toLowerCase()} <ArrowRight aria-hidden="true" /></>}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
