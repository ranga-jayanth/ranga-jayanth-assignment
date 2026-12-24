import { useState } from 'react';
import { ArrowRight, CheckCircle2, LoaderCircle, Plane, Route, Ship, Truck } from 'lucide-react';
import { CategoryOptions, CountryInput, Field, check, runChecks, submitForm } from './ui.jsx';

function TradeType({ value, current, onPick }) {
  return (
    <button type="button" role="radio" aria-checked={current === value} className={current === value ? 'is-active' : ''} onClick={() => onPick(value)}>
      {value}
    </button>
  );
}

function Mode({ value, icon: Icon, current, onPick }) {
  return (
    <label className={`mode${current === value ? ' is-active' : ''}`}>
      <input type="radio" name="mode" value={value} checked={current === value} onChange={() => onPick(value)} />
      <Icon aria-hidden="true" />
      <span>{value}</span>
    </label>
  );
}

const EMPTY = { origin: '', destination: '', cargo: '', email: '' };

/** Interactive shipment / trade enquiry panel shown in the hero. */
export default function QuotePanel() {
  const [tradeType, setTradeType] = useState('Export');
  const [mode, setMode] = useState('Sea');
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [result, setResult] = useState(null);

  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const rules = {
    origin: () => check.country(values.origin, 'the origin country'),
    destination: () => check.country(values.destination, 'the destination country'),
    cargo: () => (values.cargo ? '' : 'Select a cargo type.'),
    email: () => check.email(values.email),
  };
  const validate = () => runChecks(rules);
  // Check a filled-in field as soon as the visitor leaves it; empty ones wait for submit.
  const blur = (name) => () => { if (values[name] !== '') setErrors((er) => ({ ...er, [name]: rules[name]() || undefined })); };

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`qp-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    setStatus('sending');
    try {
      const res = await submitForm('enquiries', { source: 'hero-panel', tradeType, mode, ...values });
      setResult(res);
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

  if (status === 'done' && result) {
    return (
      <div className="quote-panel quote-panel--done" role="status">
        <CheckCircle2 className="quote-panel__tick" aria-hidden="true" />
        <h2>Enquiry received</h2>
        <p>
          Your {tradeType.toLowerCase()} enquiry ({mode.toLowerCase()} freight, {values.origin} to{' '}
          {values.destination}) has been recorded.
        </p>
        <p className="quote-panel__ref">Reference <strong>{result.reference}</strong></p>
        {result.stored === 'local' && (
          <p className="form-note">
            Saved in this browser — the enquiry API is not connected on this host.
          </p>
        )}
        <button type="button" className="btn btn--outline" onClick={reset}>Start another enquiry</button>
      </div>
    );
  }

  return (
    <form className="quote-panel" onSubmit={onSubmit} noValidate aria-labelledby="qp-title">
      <div className="quote-panel__head">
        <h2 id="qp-title">Shipment &amp; trade enquiry</h2>
        <p>
          {tradeType === 'Export' && 'Ship your goods to an overseas buyer.'}
          {tradeType === 'Import' && 'Bring goods in from an overseas supplier.'}
          {tradeType === 'Logistics' && 'Move cargo you have already bought or sold.'}
        </p>
      </div>

      <div className="segmented" role="radiogroup" aria-label="Enquiry type">
        <TradeType value="Export" current={tradeType} onPick={setTradeType} />
        <TradeType value="Import" current={tradeType} onPick={setTradeType} />
        <TradeType value="Logistics" current={tradeType} onPick={setTradeType} />
      </div>

      <fieldset className="mode-picker">
        <legend>Transport mode</legend>
        <div className="mode-picker__grid">
          <Mode value="Sea" icon={Ship} current={mode} onPick={setMode} />
          <Mode value="Air" icon={Plane} current={mode} onPick={setMode} />
          <Mode value="Land" icon={Truck} current={mode} onPick={setMode} />
          <Mode value="Multi-modal" icon={Route} current={mode} onPick={setMode} />
        </div>
      </fieldset>

      <div className="form-grid">
        <Field id="qp-origin" label="Origin country" error={errors.origin}>
          <CountryInput id="qp-origin" value={values.origin} onChange={set('origin')} onBlur={blur('origin')} placeholder="e.g. India" invalid={!!errors.origin} />
        </Field>
        <Field id="qp-destination" label="Destination country" error={errors.destination}>
          <CountryInput id="qp-destination" value={values.destination} onChange={set('destination')} onBlur={blur('destination')} placeholder="e.g. Germany" invalid={!!errors.destination} />
        </Field>
        <Field id="qp-cargo" label="Cargo type" error={errors.cargo} className="field--full">
          <select id="qp-cargo" value={values.cargo} onChange={set('cargo')} onBlur={blur('cargo')} aria-invalid={!!errors.cargo}>
            <option value="">Select a product category</option>
            <CategoryOptions />
          </select>
        </Field>
        <Field id="qp-email" label="Business email" error={errors.email} className="field--full">
          <input id="qp-email" type="email" value={values.email} onChange={set('email')} onBlur={blur('email')} maxLength={254} placeholder="name@company.com" autoComplete="email" aria-invalid={!!errors.email} />
        </Field>
      </div>

      {errors.form && <p className="form-error" role="alert">{errors.form}</p>}

      <button type="submit" className="btn btn--primary btn--block" disabled={status === 'sending'}>
        {status === 'sending' ? (
          <><LoaderCircle className="pulse" aria-hidden="true" /> Sending…</>
        ) : (
          <>Submit enquiry <ArrowRight aria-hidden="true" /></>
        )}
      </button>
      <p className="form-note">No obligation. We use these details only to respond to your enquiry.</p>
    </form>
  );
}
