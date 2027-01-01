import React, { useEffect, useState } from 'react';
import Icon, { Stars } from './Icon.jsx';
import { lp2, IMAGES, LICENSE, PHONE_DISPLAY, PHONE_TEL, PRIVACY_URL, TERMS_URL } from '../content.js';
import { CLICK_KEYS, getAttribution } from '../lib/attribution.js';
import { PROJECTS, SIZES, FINISHES, LAYOUTS, SAME_LAYOUT, TIMELINES, INCLUDED, estimate, money } from '../calculatorPricing.js';

// /calculator: bathroom remodel price calculator for Sacramento homeowners.
// 5 quick taps, then contact info unlocks the price range (lead is sent first).
// Prices: src/calculatorPricing.js.

const SOURCE = 'Bathroom price calculator';
const TOTAL = 6;
const EMPTY = { project: '', size: '', finish: '', layout: '', timeline: '', firstName: '', lastName: '', email: '', phone: '', zip: '' };

function getUtm() {
  try {
    const p = new URLSearchParams(window.location.search);
    return Object.fromEntries(CLICK_KEYS.filter((k) => p.get(k)).map((k) => [k, p.get(k)]));
  } catch {
    return {};
  }
}

function formatPhone(v) {
  const d = v.replace(/\D/g, '').replace(/^1(?=\d{10})/, '').slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

// Rejects numbers that can't be real US numbers (555s, 123-456-7890, repeats, N11 codes).
export function isRealUsPhone(value) {
  let d = String(value || '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '1') d = d.slice(1);
  if (d.length !== 10) return false;
  const area = d.slice(0, 3);
  const ex = d.slice(3, 6);
  if (/^[01]/.test(area) || /^[01]/.test(ex)) return false;
  if (area[1] === '9') return false;
  if (area.slice(1) === '11' || ex.slice(1) === '11') return false;
  if (area === '555' || ex === '555') return false;
  if (/^(\d)\1+$/.test(d)) return false;
  if (/(\d)\1{6}$/.test(d)) return false;
  if ('01234567890'.includes(d) || '98765432109'.includes(d)) return false;
  return true;
}

const RESULT_KEY = 'hexCalcResult';
export const THANK_YOU_PATH = '/calculator/thank-you';

function Shell({ children }) {
  return (
    <div className="lp2 calc">
      <header className="lp2-header">
        <img src={IMAGES.logo} alt={IMAGES.logoAlt} className="lp2-header__logo" />
        <a className="lp2-header__call" href={PHONE_TEL}><Icon name="phone" size={16} />{PHONE_DISPLAY}</a>
      </header>
      <main className="lp2-main">
        {children}
        <p className="lp2-foot"><Stars size={14} />{lp2.rating} · {LICENSE}</p>
      </main>
    </div>
  );
}

export default function CalculatorPage() {
  useEffect(() => {
    document.title = 'Bathroom Remodel Cost Calculator Sacramento | HEX General Contractors';
  }, []);
  return (
    <Shell>
      <div className="calc-intro">
        <p className="calc-kicker">Sacramento Bathroom Remodel Calculator</p>
        <h1 className="calc-title">Get a Bathroom Remodel Price in <span>60 Seconds</span></h1>
        <p className="calc-sub">Answer 5 quick questions and see what a remodel like yours costs in the Sacramento area. Free, no obligation.</p>
      </div>
      <Calculator />
    </Shell>
  );
}

const layoutLabel = (l) => (l === 'Move walls or make it bigger' ? 'walls moved' : l === 'Move things around' ? 'layout changes' : 'same layout');

function readResult() {
  try { return JSON.parse(sessionStorage.getItem(RESULT_KEY) || 'null'); } catch { return null; }
}

// /calculator/thank-you: shows the price after the lead is sent. Fires the Meta Lead once.
export function CalculatorThankYou() {
  const [r] = useState(readResult);
  useEffect(() => {
    document.title = 'Your Bathroom Remodel Price | HEX General Contractors';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    window.scrollTo(0, 0);
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'calculator_thank_you', projectType: r?.project || '', estimateLow: r?.low || 0, estimateHigh: r?.high || 0 });
    } catch { /* ignore */ }
    try {
      if (r && !r.leadTracked) {
        sessionStorage.setItem(RESULT_KEY, JSON.stringify({ ...r, leadTracked: true }));
        if (typeof window.fbq === 'function') window.fbq('track', 'Lead', { content_name: r.project, value: r.low, currency: 'USD' });
      }
    } catch { /* ignore */ }
    return () => robots.remove();
  }, [r]);

  return (
    <Shell>
      <div className="lp2-card calc-result">
        <p className="calc-result__label"><Icon name="check" size={14} stroke={3} />{r ? `Thanks, ${r.firstName}! Here's your estimated price` : 'Thanks! Your request is in'}</p>
        {r ? (
          <>
            <p className="calc-result__price">{money(r.low)} <span>to</span> {money(r.high)}</p>
            <p className="calc-result__for">{r.project} · {r.size} · {r.finish} finishes · {layoutLabel(r.layout)}</p>
          </>
        ) : (
          <p className="calc-result__for">A HEX project manager will reach out shortly.</p>
        )}
        <div className="calc-steps">
          <h3>What happens next</h3>
          <ol>
            <li><b>1</b><span><strong>We'll call or text you shortly</strong>A HEX project manager reaches out to answer questions and book your visit.</span></li>
            <li><b>2</b><span><strong>Free in-home consultation</strong>We measure, look at your plumbing, and walk through finishes with you.</span></li>
            <li><b>3</b><span><strong>Fixed written quote</strong>Your exact price in writing. No pressure, no surprises.</span></li>
          </ol>
        </div>
        <div className="calc-result__grid">
          <div>
            <h3>What this price includes</h3>
            <ul className="calc-included">
              {INCLUDED.map((i) => <li key={i}><Icon name="check" size={16} stroke={3} />{i}</li>)}
            </ul>
          </div>
          <div className="calc-next">
            <h3>Want to talk now?</h3>
            <p>Call us and we'll walk you through your price and answer any questions.</p>
            <a className="btn-cta btn-cta--full" href={PHONE_TEL}><Icon name="phone" size={20} />Call {PHONE_DISPLAY}</a>
          </div>
        </div>
        <p className="calc-fine">This is an estimate based on typical Sacramento-area projects like yours, not a final quote. Your fixed price is confirmed after the free consultation.</p>
      </div>
    </Shell>
  );
}

function Options({ items, value, onPick }) {
  return (
    <div className="option-list">
      {items.map((o) => {
        const v = typeof o === 'string' ? o : o.value;
        const active = value === v;
        return (
          <button type="button" key={v} className={`option calc-option${active ? ' option--active' : ''}`} aria-pressed={active} onClick={() => onPick(v)}>
            <span className="option__radio" />
            <span className="calc-option__text">
              <strong>{v}</strong>
              {o.desc && <small>{o.desc}</small>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Calculator() {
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
  const skipsLayout = !!PROJECTS.find((p) => p.value === data.project)?.skipLayout;
  const back = () => go(step === 5 && skipsLayout ? 3 : Math.max(1, step - 1));
  const pick = (k) => (v) => {
    set(k, v);
    let next = step + 1;
    // Cosmetic refresh keeps the layout: skip "Will anything move?" and add $0.
    if (k === 'finish' && skipsLayout) { set('layout', SAME_LAYOUT); next = 5; }
    setTimeout(() => go(next), 220);
  };

  const submit = async (e) => {
    e.preventDefault();
    const firstName = data.firstName.trim();
    const lastName = data.lastName.trim();
    const digits = data.phone.replace(/\D/g, '');
    if (firstName.length < 2) return setError('Please enter your first name.');
    if (lastName.length < 2) return setError('Please enter your last name.');
    if (!/^\S+@\S+\.\S+$/.test(data.email.trim())) return setError('Please enter a valid email address.');
    if (digits.length !== 10) return setError('Please enter a 10-digit phone number.');
    if (!isRealUsPhone(digits)) return setError('Please enter a real mobile number so we can reach you.');
    if (!/^\d{5}$/.test(data.zip.trim())) return setError('Please enter your 5-digit ZIP code.');

    const range = estimate(data);
    setSending(true);
    const payload = {
      firstName,
      lastName,
      first_name: firstName,
      last_name: lastName,
      name: `${firstName} ${lastName}`,
      email: data.email.trim(),
      phone: digits,
      zip: data.zip.trim(),
      project_type: data.project,
      bathroom_size: data.size,
      finish_level: data.finish,
      layout: data.layout,
      timeline: data.timeline,
      estimate_low: range.low,
      estimate_high: range.high,
      estimate_range: `${money(range.low)} - ${money(range.high)}`,
      source: SOURCE,
      page: window.location.href,
      submittedAt: new Date().toISOString(),
      ...getAttribution(),
      ...getUtm(),
    };
    try {
      await fetch('/api/lead', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    } catch { /* still show the price */ }
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'lead_submit', form: 'calculator', projectType: data.project, estimateLow: range.low, estimateHigh: range.high });
    } catch { /* ignore */ }
    try {
      sessionStorage.setItem(RESULT_KEY, JSON.stringify({
        firstName, project: data.project, size: data.size, finish: data.finish, layout: data.layout, low: range.low, high: range.high,
      }));
    } catch { /* ignore */ }
    window.location.assign(THANK_YOU_PATH);
  };

  return (
    <div className="lp2-card">
      <div className="lp2-card__top">
        {step > 1 ? (
          <button type="button" className="modal__back" onClick={back}><Icon name="chevronLeft" size={18} stroke={2.5} />Back</button>
        ) : <span />}
        <span className="lp2-pill"><Icon name="check" size={13} stroke={3} />{step === TOTAL ? 'Last step' : `Step ${step} of ${TOTAL}`}</span>
      </div>
      <div className="progress"><span style={{ width: `${(step / TOTAL) * 100}%` }} /></div>

      {step === 1 && (
        <div className="lp2-step">
          <h2 className="lp2-q">What kind of bathroom project is it?</h2>
          <p className="lp2-hint">Tap the closest match to continue. You can go back anytime.</p>
          <div className="photo-grid photo-grid--calc">
            {PROJECTS.map((p) => {
              const active = data.project === p.value;
              return (
                <button type="button" key={p.value} className={`photo-tile${active ? ' photo-tile--active' : ''}`} aria-pressed={active} onClick={() => pick('project')(p.value)}>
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
        <div className="lp2-step calc-size-step">
          <h2 className="lp2-q">How big is the bathroom?</h2>
          <p className="lp2-hint">Pick the layout closest to yours. A rough guess is fine.</p>
          <div className="plan-grid">
            {SIZES.map((s) => {
              const active = data.size === s.value;
              return (
                <button type="button" key={s.value} className={`photo-tile plan-tile${active ? ' photo-tile--active' : ''}`} aria-pressed={active} onClick={() => pick('size')(s.value)}>
                  <span className="plan-tile__img">
                    <img src={s.img} alt={`Floor plan: ${s.value}`} loading="eager" width="800" height="600" />
                    {active && <span className="photo-tile__check"><Icon name="check" size={16} stroke={3} /></span>}
                  </span>
                  <span className="photo-tile__body">
                    <strong>{s.value}</strong>
                    <small>{s.desc}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="lp2-step lp2-narrow">
          <h2 className="lp2-q">What finish level are you after?</h2>
          <p className="lp2-hint">This is the biggest driver of price.</p>
          <Options items={FINISHES} value={data.finish} onPick={pick('finish')} />
        </div>
      )}

      {step === 4 && (
        <div className="lp2-step lp2-narrow">
          <h2 className="lp2-q">Will anything move?</h2>
          <p className="lp2-hint">Moving plumbing adds cost, keeping it in place saves money.</p>
          <Options items={LAYOUTS} value={data.layout} onPick={pick('layout')} />
        </div>
      )}

      {step === 5 && (
        <div className="lp2-step lp2-narrow">
          <h2 className="lp2-q">When would you like to start?</h2>
          <p className="lp2-hint">Last question.</p>
          <Options items={TIMELINES} value={data.timeline} onPick={pick('timeline')} />
        </div>
      )}

      {step === 6 && (
        <form className="lp2-step lp2-narrow" onSubmit={submit} noValidate>
          <h2 className="lp2-q">Your price is ready!</h2>
          <p className="lp2-hint">Enter your info and we'll show your price on the next screen.</p>
          <div className="calc-locked" aria-hidden="true">
            <span className="calc-locked__price">$••,••• <small>to</small> $••,•••</span>
            <span className="calc-locked__for">{data.project} · {data.size} · {data.finish} finishes · {layoutLabel(data.layout)}</span>
          </div>
          <div className="name-row">
            <label className="field">
              <span>First name</span>
              <input autoFocus autoComplete="given-name" placeholder="First name" value={data.firstName} onChange={(e) => set('firstName', e.target.value)} />
            </label>
            <label className="field">
              <span>Last name</span>
              <input autoComplete="family-name" placeholder="Last name" value={data.lastName} onChange={(e) => set('lastName', e.target.value)} />
            </label>
          </div>
          <label className="field">
            <span>Email</span>
            <input type="email" autoComplete="email" placeholder="you@email.com" value={data.email} onChange={(e) => set('email', e.target.value)} />
          </label>
          <div className="name-row">
            <label className="field">
              <span>Mobile phone</span>
              <input type="tel" inputMode="tel" autoComplete="tel" placeholder="(916) 000-0000" value={data.phone} onChange={(e) => set('phone', formatPhone(e.target.value))} />
            </label>
            <label className="field">
              <span>ZIP code</span>
              <input inputMode="numeric" maxLength={5} autoComplete="postal-code" placeholder="95608" value={data.zip} onChange={(e) => set('zip', e.target.value.replace(/\D/g, '').slice(0, 5))} />
            </label>
          </div>
          {error && <p className="field-error">{error}</p>}
          <button type="submit" className="btn-cta btn-cta--full" disabled={sending}>
            {sending ? 'Calculating…' : 'Show My Price'}<Icon name="arrowRight" size={20} stroke={2.5} />
          </button>
          <p className="calc-consent">By submitting, you agree to receive calls, texts and emails from HEX General Contractors about your project, including by automated means. Consent is not a condition of purchase. Msg &amp; data rates may apply. Reply STOP to opt out.</p>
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
