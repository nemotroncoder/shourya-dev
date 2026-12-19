import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Star, X } from 'lucide-react';
import { addReview } from '../lib/storage';

interface LeaveReviewModalProps {
  open: boolean;
  onClose: () => void;
}

export function LeaveReviewModal({ open, onClose }: LeaveReviewModalProps) {
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [projectBuilt, setProjectBuilt] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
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

  const resetAndClose = () => {
    setSubmitted(false);
    setError('');
    setAuthorName('');
    setAuthorRole('');
    setBusinessName('');
    setProjectBuilt('');
    setRating(5);
    setComment('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !businessName.trim() || !comment.trim()) {
      setError('Please enter your name, business name, and feedback.');
      return;
    }

    setIsSaving(true);
    setError('');
    try {
      await addReview({
        id: `rev-${Date.now()}`,
        authorName: authorName.trim(),
        authorRole: authorRole.trim() || 'Client',
        businessName: businessName.trim(),
        projectBuilt: projectBuilt.trim() || 'Custom Application',
        rating,
        comment: comment.trim(),
        verified: true,
        status: 'pending',
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to submit review to Supabase.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-review-title"
      onClick={resetAndClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#E7E0D6] bg-white p-4 shadow-lg sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#B45309] uppercase">
              Client Review
            </p>
            <h2 id="leave-review-title" className="mt-1 text-xl font-semibold text-[#1C1917]">
              Share Your Experience
            </h2>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] text-[#1C1917] hover:border-amber-600/40"
            aria-label="Close review modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-[#B45309]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[#1C1917]">Thank you for the review</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[#57534E]">
              Your feedback has been saved as pending and will appear publicly once approved.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-6 min-h-[44px] rounded-lg bg-[#D97706] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B45309]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#57534E]">Rating</label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] transition-colors hover:border-amber-600/40"
                    aria-label={`Rate ${value} stars`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        value <= rating ? 'fill-[#D97706] text-[#D97706]' : 'text-stone-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="rev-name" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                  Your Name *
                </label>
                <input
                  id="rev-name"
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Your name"
                  className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="rev-role" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                  Role
                </label>
                <input
                  id="rev-role"
                  type="text"
                  value={authorRole}
                  onChange={(e) => setAuthorRole(e.target.value)}
                  placeholder="Founder / Client"
                  className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="rev-business" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                  Business Name *
                </label>
                <input
                  id="rev-business"
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Your company or brand"
                  className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="rev-project" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                  Project Built
                </label>
                <input
                  id="rev-project"
                  type="text"
                  value={projectBuilt}
                  onChange={(e) => setProjectBuilt(e.target.value)}
                  placeholder="Booking Website"
                  className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rev-comment" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Feedback *
              </label>
              <textarea
                id="rev-comment"
                required
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share what we built together and how it helped your team..."
                className="w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 py-3 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309] disabled:opacity-60"
            >
              {isSaving ? 'Submitting...' : 'Submit Review for Approval'}
            </button>

            <p className="pt-1 text-center text-xs text-[#78716C]">
              Prefer external forms?{' '}
              <a
                href="https://forms.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#B45309] underline-offset-4 hover:underline"
              >
                Submit via Google Form
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
