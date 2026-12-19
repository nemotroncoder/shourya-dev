import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, X } from 'lucide-react';
import { saveProjectBrief } from '../lib/storage';
import type { CurrencyCode } from '../types/portfolio';

interface StartProjectModalProps {
  open: boolean;
  onClose: () => void;
}

const PROJECT_TYPES = [
  'Web App / SaaS',
  'Android App',
  'Windows Desktop App',
  'Game / Tournament Tool',
  'Booking / Clinic Website',
];

const FEATURE_OPTIONS = [
  'Login/Auth',
  'Real-Time Chat',
  'Admin Dashboard',
  'Payments',
  'AI Features',
  'Push Notifications',
];

const USD_BUDGETS = ['$50 – $100', '$100 – $200', '$200 – $300', '$300+'];
const INR_BUDGETS = ['₹4,500 – ₹9,000', '₹9,000 – ₹18,500', '₹18,500 – ₹28,000', '₹28,000+'];
const TIMELINES = ['1 Week', '2 Weeks', '1 Month', 'Flexible'];

export function StartProjectModal({ open, onClose }: StartProjectModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [features, setFeatures] = useState<string[]>(['Login/Auth']);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [budget, setBudget] = useState(USD_BUDGETS[1]);
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [handle, setHandle] = useState('');
  const [brief, setBrief] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const budgetOptions = currency === 'USD' ? USD_BUDGETS : INR_BUDGETS;

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    if (nextCurrency === currency) return;
    const currentIndex = budgetOptions.indexOf(budget);
    const nextList = nextCurrency === 'USD' ? USD_BUDGETS : INR_BUDGETS;
    setCurrency(nextCurrency);
    setBudget(nextList[currentIndex >= 0 ? currentIndex : 1]);
  };

  const toggleFeature = (feature: string) => {
    setFeatures((prev) =>
      prev.includes(feature) ? prev.filter((item) => item !== feature) : [...prev, feature]
    );
  };

  const resetAndClose = () => {
    setStep(1);
    setSubmitted(false);
    setError('');
    setName('');
    setEmail('');
    setHandle('');
    setBrief('');
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !brief.trim()) {
      setError('Please complete your name, email, and a short project brief.');
      return;
    }

    saveProjectBrief({
      id: `brief-${Date.now()}`,
      projectType,
      features,
      currency,
      budget,
      timeline,
      name: name.trim(),
      email: email.trim(),
      handle: handle.trim(),
      brief: brief.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      read: false,
    });

    setError('');
    setSubmitted(true);
  };

  const progressWidth = submitted ? '100%' : `${(step / 3) * 100}%`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="start-project-title"
      onClick={resetAndClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E7E0D6] bg-white shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header & Progress Bar */}
        <div className="border-b border-[#E7E0D6] px-4 pb-4 pt-5 sm:px-7 sm:pb-5 sm:pt-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-[#B45309] uppercase">
                {submitted ? 'Brief Received' : `Step ${step} of 3`}
              </p>
              <h2
                id="start-project-title"
                className="mt-1 text-xl font-semibold text-[#1C1917] sm:text-2xl"
              >
                {submitted
                  ? 'Project brief sent'
                  : step === 1
                  ? 'Project Scope'
                  : step === 2
                  ? 'Budget & Timeline'
                  : 'Contact & Brief'}
              </h2>
            </div>

            <button
              type="button"
              onClick={resetAndClose}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] text-[#1C1917] hover:border-amber-600/40"
              aria-label="Close start a project modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE9DF]">
            <div
              className="h-full rounded-full bg-[#D97706] transition-all duration-300 ease-out"
              style={{ width: progressWidth }}
            />
          </div>
        </div>

        <div className="px-4 py-5 sm:px-7 sm:py-7">
          {submitted ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-[#B45309]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-xl font-semibold text-[#1C1917]">
                Thanks, {name.trim()} — I&apos;ve got your brief.
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#57534E]">
                I&apos;ll review the scope for your <strong className="text-[#1C1917]">{projectType}</strong>{' '}
                ({budget}, {timeline}) and follow up at{' '}
                <strong className="text-[#1C1917]">{email.trim()}</strong> shortly.
              </p>

              <div className="mx-auto mt-6 max-w-md rounded-xl border border-[#E7E0D6] bg-[#FAF7F2] p-4 text-left text-xs text-[#57534E]">
                <p>
                  <span className="text-[#78716C]">Scope:</span>{' '}
                  <span className="font-medium text-[#1C1917]">{projectType}</span>
                </p>
                {features.length > 0 && (
                  <p className="mt-1.5">
                    <span className="text-[#78716C]">Features:</span>{' '}
                    <span className="text-[#1C1917]">{features.join(' · ')}</span>
                  </p>
                )}
                <p className="mt-1.5 tabular-nums">
                  <span className="text-[#78716C]">Estimate:</span>{' '}
                  <span className="font-semibold text-[#B45309]">{budget}</span> · {timeline}
                </p>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="mt-7 min-h-[46px] rounded-lg bg-[#D97706] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B45309]"
              >
                Back to Portfolio
              </button>
            </div>
          ) : step === 1 ? (
            <div className="space-y-6">
              <div>
                <p className="text-sm font-semibold text-[#1C1917]">What are we building?</p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {PROJECT_TYPES.map((type) => {
                    const selected = projectType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setProjectType(type)}
                        className={`flex min-h-[46px] items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors duration-150 ${
                          selected
                            ? 'border-[#D97706] bg-amber-50 text-[#1C1917]'
                            : 'border-[#E7E0D6] bg-[#FAF7F2] text-[#57534E] hover:border-amber-600/40 hover:text-[#1C1917]'
                        }`}
                      >
                        <span>{type}</span>
                        {selected && <Check className="h-4 w-4 shrink-0 text-[#B45309]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-[#1C1917]">
                  Key features <span className="text-xs font-normal text-[#78716C]">(select any)</span>
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {FEATURE_OPTIONS.map((feature) => {
                    const selected = features.includes(feature);
                    return (
                      <button
                        key={feature}
                        type="button"
                        onClick={() => toggleFeature(feature)}
                        className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors duration-150 ${
                          selected
                            ? 'border-[#D97706] bg-amber-50 text-[#B45309]'
                            : 'border-[#E7E0D6] bg-[#FAF7F2] text-[#57534E] hover:border-amber-600/40 hover:text-[#1C1917]'
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />}
                        <span>{feature}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end border-t border-[#E7E0D6] pt-5">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#D97706] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309]"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : step === 2 ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[#1C1917]">Estimated Budget</p>
                <div
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] p-1"
                  role="tablist"
                  aria-label="Currency toggle"
                >
                  {(['USD', 'INR'] as CurrencyCode[]).map((code) => {
                    const active = currency === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleCurrencyChange(code)}
                        className={`min-h-[36px] rounded-md px-3.5 py-1 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#D97706] text-white'
                            : 'text-[#57534E] hover:text-[#1C1917]'
                        }`}
                      >
                        {code}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {budgetOptions.map((option) => {
                  const selected = budget === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setBudget(option)}
                      className={`tabular-nums flex min-h-[48px] items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                        selected
                          ? 'border-[#D97706] bg-amber-50 text-[#1C1917]'
                          : 'border-[#E7E0D6] bg-[#FAF7F2] text-[#57534E] hover:border-amber-600/40 hover:text-[#1C1917]'
                      }`}
                    >
                      <span>{option}</span>
                      {selected && <Check className="h-4 w-4 text-[#B45309]" />}
                    </button>
                  );
                })}
              </div>

              <div>
                <p className="text-sm font-semibold text-[#1C1917]">Target Timeline</p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {TIMELINES.map((option) => {
                    const selected = timeline === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setTimeline(option)}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
                          selected
                            ? 'border-[#D97706] bg-amber-50 text-[#1C1917]'
                            : 'border-[#E7E0D6] bg-[#FAF7F2] text-[#57534E] hover:border-amber-600/40 hover:text-[#1C1917]'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#E7E0D6] pt-5">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex min-h-[46px] items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-4 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#FAF7F2]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#D97706] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309]"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="brief-name" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                    Your Name *
                  </label>
                  <input
                    id="brief-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Verma"
                    className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="brief-email" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                    Email Address *
                  </label>
                  <input
                    id="brief-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="brief-handle" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                  Discord / WhatsApp Handle <span className="text-[#78716C]">(optional)</span>
                </label>
                <input
                  id="brief-handle"
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="@username or +91 ..."
                  className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="brief-text" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                  Project Brief *
                </label>
                <textarea
                  id="brief-text"
                  required
                  rows={4}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="Share the main goal, target users, and any reference links..."
                  className="w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 py-3 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>

              {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

              <div className="flex items-center justify-between border-t border-[#E7E0D6] pt-5">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex min-h-[46px] items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-4 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#FAF7F2]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[#D97706] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309]"
                >
                  Send Project Brief
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
