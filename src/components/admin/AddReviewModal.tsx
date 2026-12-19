import { useEffect, useState } from 'react';
import { Star, X } from 'lucide-react';
import type { Review, ReviewStatus } from '../../types/portfolio';

interface AddReviewModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (review: Review) => Promise<void>;
}

export function AddReviewModal({ open, onClose, onSave }: AddReviewModalProps) {
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [projectBuilt, setProjectBuilt] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState<ReviewStatus>('approved');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAuthorName('');
    setAuthorRole('');
    setBusinessName('');
    setProjectBuilt('');
    setRating(5);
    setComment('');
    setStatus('approved');
    setError('');
    setIsSaving(false);
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !businessName.trim() || !comment.trim()) {
      setError('Author name, business name, and quote are required.');
      return;
    }

    setIsSaving(true);
    setError('');
    try {
      await onSave({
        id: `rev-${Date.now()}`,
        authorName: authorName.trim(),
        authorRole: authorRole.trim() || 'Client',
        businessName: businessName.trim(),
        projectBuilt: projectBuilt.trim() || 'Custom Application',
        rating,
        comment: comment.trim(),
        verified: true,
        status,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save review to Supabase.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-review-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-lg sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E7E0D6] pb-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#B45309] uppercase">
              Manual Entry
            </p>
            <h2 id="add-review-title" className="mt-1 text-xl font-semibold text-[#1C1917]">
              Add Client Review
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] text-[#1C1917] hover:border-amber-600/40"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#57534E]">Rating</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setRating(val)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E7E0D6] bg-[#FAF7F2]"
                    aria-label={`${val} stars`}
                  >
                    <Star
                      className={`h-4 w-4 ${
                        val <= rating ? 'fill-[#D97706] text-[#D97706]' : 'text-stone-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="ar-status" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Initial Status
              </label>
              <select
                id="ar-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ReviewStatus)}
                className="min-h-[40px] rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3 text-base text-[#1C1917] focus:border-[#D97706] focus:bg-white focus:outline-none"
              >
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="hidden">Hidden</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ar-name" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Author Name *
              </label>
              <input
                id="ar-name"
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="ar-role" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Role
              </label>
              <input
                id="ar-role"
                type="text"
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ar-biz" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Business Name *
              </label>
              <input
                id="ar-biz"
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="ar-proj" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Project Built
              </label>
              <input
                id="ar-proj"
                type="text"
                value={projectBuilt}
                onChange={(e) => setProjectBuilt(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ar-comment" className="mb-1.5 block text-xs font-medium text-[#57534E]">
              Feedback Quote *
            </label>
            <textarea
              id="ar-comment"
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 py-2.5 text-base text-[#1C1917] focus:border-[#D97706] focus:bg-white focus:outline-none"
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

          <div className="flex justify-end gap-3 border-t border-[#E7E0D6] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-lg border border-[#E7E0D6] bg-white px-5 text-sm font-medium text-[#1C1917] hover:bg-[#FAF7F2]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[44px] rounded-lg bg-[#D97706] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309] disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : 'Save Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
