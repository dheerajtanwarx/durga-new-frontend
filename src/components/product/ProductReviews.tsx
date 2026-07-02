"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { apiFetch, apiJSON, fetchReviewsClient, type ReviewsResponse } from "@/lib/api";
import { cn } from "@/lib/utils";

/** Read-only star row. */
function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn("h-4 w-4", s <= Math.round(value) ? "fill-gold-deep text-gold-deep" : "text-charcoal/20")}
        />
      ))}
    </span>
  );
}

export function ProductReviews({ slug, initial }: { slug: string; initial: ReviewsResponse }) {
  const [data, setData] = useState<ReviewsResponse>(initial);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch("/api/auth/me")
      .then((r) => r.json())
      .then(({ user }) => active && setSignedIn(Boolean(user)))
      .catch(() => active && setSignedIn(false));
    return () => {
      active = false;
    };
  }, []);

  const refresh = async () => {
    try {
      setData(await fetchReviewsClient(slug));
    } catch {
      /* keep current */
    }
  };

  const { summary, reviews } = data;

  return (
    <section className="bg-white py-14 lg:py-16" id="reviews">
      <div className="container-lux">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">What buyers say</span>
            <h2 className="mt-2 font-display text-3xl text-charcoal">Customer reviews</h2>
          </div>
          {signedIn && !showForm && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="rounded-full bg-burgundy px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-burgundy-deep"
            >
              Write a review
            </button>
          )}
        </div>

        <div className="grid gap-10 lg:grid-cols-[300px_1fr]">
          {/* Summary */}
          <div>
            {summary.count > 0 ? (
              <div className="rounded-2xl border border-charcoal/10 p-6">
                <div className="flex items-end gap-3">
                  <span className="font-display text-5xl text-charcoal">{summary.average.toFixed(1)}</span>
                  <div className="pb-1">
                    <Stars value={summary.average} />
                    <p className="mt-1 text-xs text-charcoal-muted">
                      {summary.count} {summary.count === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex flex-col gap-1.5">
                  {([5, 4, 3, 2, 1] as const).map((star) => {
                    const n = summary.distribution[star];
                    const pct = summary.count ? (n / summary.count) * 100 : 0;
                    return (
                      <div key={star} className="flex items-center gap-2 text-xs text-charcoal-muted">
                        <span className="w-3 tabular-nums">{star}</span>
                        <Star className="h-3 w-3 fill-gold-deep text-gold-deep" />
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-charcoal/10">
                          <span className="block h-full rounded-full bg-gold-deep" style={{ width: `${pct}%` }} />
                        </span>
                        <span className="w-5 text-right tabular-nums">{n}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-charcoal/15 p-6 text-sm text-charcoal-muted">
                No reviews yet — be the first to share your experience.
              </div>
            )}

            {signedIn === false && (
              <p className="mt-4 text-sm text-charcoal-muted">
                <Link
                  href={`/account/login?returnTo=${encodeURIComponent(`/product/${slug}#reviews`)}`}
                  className="font-medium text-burgundy hover:text-burgundy-deep"
                >
                  Sign in
                </Link>{" "}
                to write a review.
              </p>
            )}
          </div>

          {/* Form + list */}
          <div>
            {showForm && signedIn && (
              <ReviewForm
                slug={slug}
                onDone={async () => {
                  setShowForm(false);
                  await refresh();
                }}
                onCancel={() => setShowForm(false)}
              />
            )}

            {reviews.length > 0 ? (
              <ul className="flex flex-col divide-y divide-charcoal/8">
                {reviews.map((r) => (
                  <li key={r.id} className="py-5 first:pt-0">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Stars value={r.rating} />
                        <span className="text-sm font-medium text-charcoal">{r.authorName}</span>
                      </div>
                      <time className="text-xs text-charcoal-muted" dateTime={r.createdAt}>
                        {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </time>
                    </div>
                    {r.title && <p className="mt-2 font-display text-lg text-charcoal">{r.title}</p>}
                    <p className="mt-1 text-pretty text-sm leading-relaxed text-charcoal-soft">{r.body}</p>
                  </li>
                ))}
              </ul>
            ) : (
              !showForm && (
                <p className="py-8 text-sm text-charcoal-muted">Reviews from verified buyers will appear here.</p>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function ReviewForm({
  slug,
  onDone,
  onCancel,
}: {
  slug: string;
  onDone: () => void | Promise<void>;
  onCancel: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setError(null);
    if (rating < 1) return setError("Please choose a star rating");
    if (body.trim().length < 4) return setError("Please write a little more");
    setSaving(true);
    try {
      const res = await apiJSON(`/api/products/${slug}/reviews`, "POST", {
        rating,
        title: title.trim() || undefined,
        body: body.trim(),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || "Could not submit review");
      await onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not submit review");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mb-8 rounded-2xl border border-charcoal/10 bg-ivory-50 p-5">
      <h3 className="font-display text-xl text-charcoal">Share your experience</h3>

      <div className="mt-3 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            type="button"
            aria-label={`${s} star${s === 1 ? "" : "s"}`}
            onMouseEnter={() => setHover(s)}
            onClick={() => setRating(s)}
            className="p-0.5"
          >
            <Star className={cn("h-7 w-7 transition-colors", s <= (hover || rating) ? "fill-gold-deep text-gold-deep" : "text-charcoal/25")} />
          </button>
        ))}
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a headline (optional)"
        maxLength={120}
        className="mt-4 h-11 w-full rounded-xl border border-charcoal/15 px-3 text-sm text-charcoal outline-none focus:border-burgundy"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Tell others what you loved…"
        rows={4}
        maxLength={2000}
        className="mt-3 w-full resize-none rounded-xl border border-charcoal/15 px-3 py-2.5 text-sm text-charcoal outline-none focus:border-burgundy"
      />

      {error && <p role="alert" className="mt-2 text-sm text-burgundy">{error}</p>}

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={submit}
          disabled={saving}
          className="rounded-full bg-burgundy px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-burgundy-deep disabled:opacity-60"
        >
          {saving ? "Submitting…" : "Submit review"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-charcoal/20 px-5 py-2.5 text-sm font-medium text-charcoal-soft hover:border-charcoal/40"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
