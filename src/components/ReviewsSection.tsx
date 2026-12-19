import { BadgeCheck, MessageSquarePlus, Star } from 'lucide-react';
import type { Review } from '../types/portfolio';

interface ReviewsSectionProps {
  reviews: Review[];
  onLeaveReview: () => void;
}

export function ReviewsSection({ reviews, onLeaveReview }: ReviewsSectionProps) {
  return (
    <section
      id="reviews"
      className="scroll-mt-24 border-t border-[#E7E0D6] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#B45309] uppercase">
              Client Feedback
            </p>
            <h2 className="text-balance mt-2 text-2xl font-semibold tracking-tight text-[#1C1917] sm:text-3xl">
              Reviews &amp; Testimonials
            </h2>
          </div>

          <button
            type="button"
            onClick={onLeaveReview}
            className="inline-flex min-h-[44px] w-fit items-center justify-center gap-2 rounded-lg border border-[#E7E0D6] bg-white px-5 py-2.5 text-sm font-medium text-[#1C1917] shadow-sm transition-colors duration-150 hover:border-amber-600/40 hover:bg-[#F5F0E8]"
          >
            <MessageSquarePlus className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
            Leave a Review
          </button>
        </div>

        {reviews.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[#E7E0D6] bg-white px-6 py-14 text-center shadow-sm">
            <p className="mx-auto max-w-md text-sm leading-relaxed text-[#57534E] sm:text-base">
              No client reviews yet — worked with me? Be the first to leave one!
            </p>
            <button
              type="button"
              onClick={onLeaveReview}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309]"
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              Leave a Review
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm transition-colors duration-150 hover:border-amber-600/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="flex items-center gap-0.5 text-[#D97706]"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating ? 'fill-[#D97706] text-[#D97706]' : 'text-stone-300'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>

                    {review.verified && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B45309]">
                        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Verified
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#1C1917]">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                <footer className="mt-5 border-t border-[#E7E0D6] pt-4">
                  <p className="text-sm font-semibold text-[#1C1917]">{review.authorName}</p>
                  <p className="mt-0.5 text-xs text-[#57534E]">
                    {review.authorRole} · {review.businessName}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#B45309]">{review.projectBuilt}</p>
                </footer>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
