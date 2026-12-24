import { useState } from 'react';
import { BadgeCheck, CheckCircle2, Handshake, LoaderCircle, MessagesSquare, Send, ShieldCheck, Star, Users } from 'lucide-react';
import { Field, SectionHead, check, runChecks, submitForm } from './ui.jsx';

// Assignment instruction 7 forbids fabricated testimonials, so this section
// shows how Neon collects and verifies feedback and gives clients a working
// form to submit theirs. Nothing invented is presented as a real review.

const EMPTY = { name: '', company: '', role: '', rating: 0, feedback: '', consent: false };

function PolicyCard({ icon: Icon, title, text, delay }) {
  return (
    <li className="card" data-reveal style={{ '--d': delay }}>
      <span className="icon-badge" aria-hidden="true"><Icon /></span>
      <h3>{title}</h3>
      <p>{text}</p>
    </li>
  );
}

export default function Trusted() {
  const [values, setValues] = useState(EMPTY);
  const [hover, setHover] = useState(0);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);

  const set = (name) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const rules = {
    name: () => check.name(values.name),
    company: () => check.company(values.company),
    role: () => (values.role ? '' : 'Select your relationship with Neon.'),
    rating: () => (values.rating ? '' : 'Choose a rating from 1 to 5.'),
    feedback: () => check.text(values.feedback, 20, 2000, 'your feedback'),
  };
  // Check a filled-in field as soon as the visitor leaves it; empty ones wait for submit.
  const blur = (name) => () => { if (values[name] !== '') setErrors((er) => ({ ...er, [name]: rules[name]() || undefined })); };

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = runChecks(rules);
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`fb-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    setStatus('sending');
    try {
      setResult(await submitForm('feedback', values));
      setStatus('done');
    } catch (err) {
      setErrors({ ...(err.fields || {}), form: err.message });
      setStatus('idle');
    }
  };

  return (
    <section id="reviews" className="section section--tint" aria-labelledby="reviews-title">
      <div className="container">
        <SectionHead eyebrow="Feedback & reviews" title="Trusted by Businesses Worldwide" id="reviews-title">
          Trust is earned one shipment at a time — and it should be shown honestly. Here is how we
          collect feedback and what it takes for a review to appear on this page.
        </SectionHead>

        <div className="reviews">
          <div className="reviews__policy">
            <ul className="policy-grid">
              <PolicyCard icon={MessagesSquare} title="Client testimonials" text="Published only with the client’s written consent and in their own words." delay="0ms" />
              <PolicyCard icon={Handshake} title="Business partner feedback" text="Suppliers, buyers and logistics partners are invited to comment on how we coordinate." delay="80ms" />
              <PolicyCard icon={Users} title="Customer experiences" text="Feedback is requested after each completed engagement and used to improve our process." delay="0ms" />
              <PolicyCard icon={BadgeCheck} title="Verified reviews" text="A review is marked verified only after we confirm it against a completed transaction." delay="80ms" />
            </ul>
            <p className="notice notice--plain" data-reveal>
              <ShieldCheck aria-hidden="true" />
              <span>
                <strong>Our publishing rule:</strong> only genuine, verified feedback is displayed
                here. We do not write, edit or paraphrase reviews on a client’s behalf, and we do
                not publish reviews that have not completed verification.
              </span>
            </p>
          </div>

          {status === 'done' && result ? (
            <div className="form-card form-card--done" role="status" data-reveal>
              <CheckCircle2 className="quote-panel__tick" aria-hidden="true" />
              <h3>Thank you for your feedback</h3>
              <p>
                It has been recorded and will be reviewed by our team. We will contact you before
                anything is published.
              </p>
              <p className="quote-panel__ref">Reference <strong>{result.reference}</strong></p>
              {result.stored === 'local' && (
                <p className="form-note">Saved in this browser — the feedback API is not connected on this host.</p>
              )}
              <button type="button" className="btn btn--outline" onClick={() => { setValues(EMPTY); setStatus('idle'); setResult(null); }}>
                Submit another response
              </button>
            </div>
          ) : (
            <form className="form-card" onSubmit={onSubmit} noValidate aria-labelledby="fb-title" data-reveal>
              <h3 id="fb-title">Worked with Neon? Share your experience</h3>
              <p className="form-card__lead">Feedback from clients and partners is reviewed and verified before it is published.</p>

              <div className="form-grid">
                <Field id="fb-name" label="Full name" error={errors.name}>
                  <input id="fb-name" value={values.name} onChange={set('name')} onBlur={blur('name')} maxLength={80} autoComplete="name" aria-invalid={!!errors.name} />
                </Field>
                <Field id="fb-company" label="Company" error={errors.company}>
                  <input id="fb-company" value={values.company} onChange={set('company')} onBlur={blur('company')} maxLength={120} autoComplete="organization" aria-invalid={!!errors.company} />
                </Field>
                <Field id="fb-role" label="Your relationship with Neon" error={errors.role} className="field--full">
                  <select id="fb-role" value={values.role} onChange={set('role')} onBlur={blur('role')} aria-invalid={!!errors.role}>
                    <option value="">Select one</option>
                    <option>Client (buyer / importer)</option>
                    <option>Client (supplier / exporter)</option>
                    <option>Business partner</option>
                    <option>Other</option>
                  </select>
                </Field>

                <div className={`field field--full${errors.rating ? ' field--error' : ''}`}>
                  <span className="field__label" id="fb-rating-label">Overall rating</span>
                  <div className="stars" role="radiogroup" aria-labelledby="fb-rating-label" onMouseLeave={() => setHover(0)}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        id={n === 1 ? 'fb-rating' : undefined}
                        type="button"
                        role="radio"
                        aria-checked={values.rating === n}
                        aria-label={`${n} star${n > 1 ? 's' : ''}`}
                        className={(hover || values.rating) >= n ? 'is-on' : ''}
                        onMouseEnter={() => setHover(n)}
                        onClick={() => { setValues((v) => ({ ...v, rating: n })); setErrors((er) => ({ ...er, rating: undefined })); }}
                      >
                        <Star aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                  {errors.rating && <span className="field__error" role="alert">{errors.rating}</span>}
                </div>

                <Field id="fb-feedback" label="Your feedback" error={errors.feedback} className="field--full">
                  <textarea id="fb-feedback" rows="4" value={values.feedback} onChange={set('feedback')} onBlur={blur('feedback')} maxLength={2000} aria-invalid={!!errors.feedback} />
                </Field>
              </div>

              <label className="checkbox">
                <input type="checkbox" checked={values.consent} onChange={set('consent')} />
                <span>Neon may publish this feedback with my name and company after verifying it with me.</span>
              </label>

              {errors.form && <p className="form-error" role="alert">{errors.form}</p>}

              <button type="submit" className="btn btn--dark btn--block" disabled={status === 'sending'}>
                {status === 'sending'
                  ? <><LoaderCircle className="pulse" aria-hidden="true" /> Sending…</>
                  : <>Submit feedback <Send aria-hidden="true" /></>}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
