import React, { useState } from 'react';
import Icon, { Stars } from './Icon.jsx';
import { lp2, IMAGES, LICENSE, PHONE_DISPLAY, PHONE_TEL, PRIVACY_URL, TERMS_URL } from '../content.js';
import { CLICK_KEYS, getAttribution } from '../lib/attribution.js';

const TOTAL = 3;
const EMPTY = { projectType: '', projectDetails: '', firstName: '', lastName: '', email: '', phone: '' };

function getUtm() {
  try {
    const p = new URLSearchParams(window.location.search);
    return Object.fromEntries(CLICK_KEYS.filter((k) => p.get(k)).map((k) => [k, p.get(k)]));
  } catch {
    return {};
  }
}

function formatPhone(v) {
  const d = v.replace(/\D/g, '').slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

export default function Lp2Page() {
  return (
    <div className="lp2">
      <header className="lp2-header">
        <img src={IMAGES.logo} alt={IMAGES.logoAlt} className="lp2-header__logo" />
        <a className="lp2-header__call" href={PHONE_TEL}><Icon name="phone" size={16} />{PHONE_DISPLAY}</a>
      </header>
      <main className="lp2-main">
        <PhotoQuoteForm />
        <p className="lp2-foot"><Stars size={14} />{lp2.rating} · {LICENSE}</p>
      </main>
    </div>
  );
}

function PhotoQuoteForm() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState(EMPTY);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));
  const go = (s) => {
    setError('');
    setStep(s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const next = () => go(step + 1);
  const back = () => go(Math.max(1, step - 1));
  const pick = (k, v) => { set(k, v); setTimeout(() => go(step + 1), 220); };

  const submitDetails = (e) => {
    e.preventDefault();
    next();
  };
  const submitContact = async (e) => {
    e.preventDefault();
    if (data.firstName.trim().length < 2) return setError('Please enter your first name.');
    if (data.lastName.trim().length < 2) return setError('Please enter your last name.');
    if (!/^\S+@\S+\.\S+$/.test(data.email.trim())) return setError('Please enter a valid email address.');
    if (data.phone.replace(/\D/g, '').length !== 10) return setError('Please enter a 10-digit phone number.');
    setSending(true);
    const firstName = data.firstName.trim();
    const lastName = data.lastName.trim();
    const payload = {
      ...data,
      firstName,
      lastName,
      first_name: firstName,
      last_name: lastName,
      name: `${firstName} ${lastName}`,
      email: data.email.trim(),
      project_type: data.projectType,
      project_details: data.projectDetails.trim(),
      source: 'Bathroom landing page LP-2',
      page: window.location.href,
      submittedAt: new Date().toISOString(),
      ...getAttribution(),
      ...getUtm(),
    };
    try {
      await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    } catch { /* still go to thank-you */ }
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'lead_submit', projectType: data.projectType, form: 'lp-2' });
    } catch { /* ignore */ }
    try {
      sessionStorage.setItem('hexLead', JSON.stringify({ firstName, name: `${firstName} ${lastName}`, projectType: data.projectType }));
    } catch { /* ignore */ }
    window.location.assign('/thank-you');
  };

  return (
    <div className="lp2-card">
      <div className="lp2-card__top">
        {step > 1 ? (
          <button type="button" className="modal__back" onClick={back}><Icon name="chevronLeft" size={18} stroke={2.5} />Back</button>
        ) : <span />}
        <span className="lp2-pill"><Icon name="check" size={13} stroke={3} />Step {step} of {TOTAL}</span>
      </div>
      <div className="progress"><span style={{ width: `${(step / TOTAL) * 100}%` }} /></div>

      {step === 1 && (
        <div className="lp2-step">
          <h2 className="lp2-q">What type of bathroom project are you planning?</h2>
          <p className="lp2-hint">Pick the option closest to your project.</p>
          <div className="photo-grid">
            {lp2.projectTypes.map((p) => {
              const active = data.projectType === p.value;
              return (
                <button type="button" key={p.value} className={`photo-tile${active ? ' photo-tile--active' : ''}`} aria-pressed={active} onClick={() => pick('projectType', p.value)}>
                  <span className="photo-tile__img">
                    <img src={p.img} alt="" loading="eager" width="900" height="600" />
                    {active && <span className="photo-tile__check"><Icon name="check" size={16} stroke={3} /></span>}
                  </span>
                  <span className="photo-tile__body">
                    <strong>{p.value}</strong>
                    <small>{p.desc}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === 2 && (
        <form className="lp2-step lp2-narrow" onSubmit={submitDetails} noValidate>
          <h2 className="lp2-q">What are you looking to do?</h2>
          <p className="lp2-hint">Tell us a little about your project, like what you want changed, the size of the bathroom, or any must-haves.</p>
          <label className="field">
            <span>Project details <em>(optional)</em></span>
            <textarea
              autoFocus
              rows={5}
              maxLength={1000}
              placeholder="e.g. Replace our old tub with a walk-in shower, new vanity and tile floor in the master bath."
              value={data.projectDetails}
              onChange={(e) => set('projectDetails', e.target.value)}
            />
          </label>
          <button type="submit" className="btn-cta btn-cta--full">Continue<Icon name="arrowRight" size={20} stroke={2.5} /></button>
        </form>
      )}

      {step === 3 && (
        <form className="lp2-step lp2-narrow" onSubmit={submitContact} noValidate>
          <h2 className="lp2-q">Where should we send your free estimate?</h2>
          <p className="lp2-hint">A member of the Hex team will reach out to set up your free consultation.</p>
          <div className="name-row">
            <label className="field">
              <span>First name <em>(required)</em></span>
              <input autoFocus autoComplete="given-name" placeholder="First name" value={data.firstName} onChange={(e) => set('firstName', e.target.value)} />
            </label>
            <label className="field">
              <span>Last name <em>(required)</em></span>
              <input autoComplete="family-name" placeholder="Last name" value={data.lastName} onChange={(e) => set('lastName', e.target.value)} />
            </label>
          </div>
          <label className="field">
            <span>Email <em>(required)</em></span>
            <input type="email" autoComplete="email" placeholder="you@email.com" value={data.email} onChange={(e) => set('email', e.target.value)} />
          </label>
          <label className="field">
            <span>Phone <em>(required)</em></span>
            <input type="tel" inputMode="tel" autoComplete="tel" placeholder="(916) 000-0000" value={data.phone} onChange={(e) => set('phone', formatPhone(e.target.value))} />
          </label>
          {error && <p className="field-error">{error}</p>}
          <button type="submit" className="btn-cta btn-cta--full" disabled={sending}>
            {sending ? 'Sending…' : 'Get My Free Estimate'}<Icon name="arrowRight" size={20} stroke={2.5} />
          </button>
          <p className="modal__legal">
            <a href={PRIVACY_URL} target="_blank" rel="noreferrer">Privacy Policy</a>
            <span> | </span>
            <a href={TERMS_URL} target="_blank" rel="noreferrer">Terms of Service</a>
          </p>
        </form>
      )}
    </div>
  );
}
