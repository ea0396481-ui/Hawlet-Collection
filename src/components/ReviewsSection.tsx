/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Star, MessageSquarePlus, Check, User, Calendar, Sparkle, Quote } from 'lucide-react';
import { Review, Product } from '../types';

interface ReviewsSectionProps {
  reviews: Review[];
  products: Product[];
  onAddReview: (review: Omit<Review, "id" | "date">) => void;
}

export default function ReviewsSection({ reviews, products, onAddReview }: ReviewsSectionProps) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [productName, setProductName] = useState(products[0]?.name || "Amaani Embroidered Black Open Abaya");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;

    onAddReview({
      author: name,
      rating,
      text,
      productName
    });

    setSubmitted(true);
    setName('');
    setText('');
    setRating(5);
    setTimeout(() => {
      setSubmitted(false);
      setShowForm(false);
    }, 1500);
  };

  // Helper to get initials
  const getInitials = (author: string) => {
    const parts = author.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return author.slice(0, 2).toUpperCase();
  };

  return (
    <section className="py-24 bg-white border-t border-luxury-border/40" id="reviews-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 select-none">
          <div className="text-left mb-6 md:mb-0">
            <span className="text-[10px] text-rose-pink font-btn font-extrabold uppercase tracking-[0.3em] block mb-2 flex items-center gap-1.5">
              <Sparkle size={10} className="text-soft-gold" />
              Verified Client Impressions
            </span>
            <h2 className="text-3xl md:text-5xl font-editorial italic font-light text-text-primary uppercase leading-tight">
              Loved by Our Global Circle
            </h2>
            <div className="w-16 h-[1.5px] bg-soft-gold mt-4" />
          </div>

          <button
            onClick={() => { setShowForm(!showForm); setSubmitted(false); }}
            className="inline-flex items-center justify-center space-x-2 bg-luxury-burgundy hover:bg-soft-gold text-white hover:text-luxury-burgundy text-[11px] font-btn tracking-[0.25em] font-bold uppercase h-[52px] px-8 rounded-full shadow-elegant transition-all duration-300 focus:outline-none cursor-pointer border border-luxury-burgundy hover:border-soft-gold"
            id="toggle-review-form-btn"
          >
            <MessageSquarePlus size={14} />
            <span>{showForm ? "View All Testimonials" : "Share Your Experience"}</span>
          </button>
        </div>

        {/* Dynamic sliding review form */}
        {showForm ? (
          <div className="bg-luxury-bg border border-luxury-border p-8 rounded-[16px] max-w-xl mx-auto shadow-elegant-lg animate-fadeIn" id="write-review-form-container">
            {submitted ? (
              <div className="text-center py-8 select-none" id="review-submit-success">
                <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4 text-emerald-600 shadow-sm">
                  <Check size={24} className="stroke-[2.5]" />
                </div>
                <h4 className="text-base font-btn font-bold text-text-primary uppercase tracking-widest mb-1.5">
                  Review Posted!
                </h4>
                <p className="text-xs text-text-secondary">
                  Thank you for sharing your Hawlet Collection couture styling experience.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 text-left">
                <h3 className="text-base font-editorial italic font-medium uppercase tracking-wide text-luxury-burgundy mb-2">
                  Post Your Styling Experience
                </h3>

                <div>
                  <label className="block text-[10px] text-rose-pink font-btn font-bold uppercase tracking-widest mb-1.5">
                    Your Full Name:
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aliah Mohammed"
                    className="w-full text-xs font-semibold px-4 py-3.5 border border-luxury-border rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-luxury-burgundy text-text-primary placeholder:text-text-secondary/40"
                    id="review-input-name"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-rose-pink font-btn font-bold uppercase tracking-widest mb-1.5">
                      Silhouette Selected:
                    </label>
                    <select
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      className="w-full text-xs font-semibold px-4 py-3 border border-luxury-border rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-luxury-burgundy text-text-primary"
                      id="review-select-product"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-rose-pink font-btn font-bold uppercase tracking-widest mb-1.5">
                      Rating (Stars):
                    </label>
                    <div className="flex items-center space-x-1.5 h-11 select-none">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          className="text-soft-gold focus:outline-none p-0.5 hover:scale-110 transition-transform cursor-pointer"
                          id={`star-btn-${star}`}
                        >
                          <Star
                            size={18}
                            fill={star <= (hoverRating ?? rating) ? "currentColor" : "none"}
                            className="stroke-[1.5]"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-rose-pink font-btn font-bold uppercase tracking-widest mb-1.5">
                    Your Review &amp; Comments:
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Describe how the drape, embroidery details, and quality met your standard..."
                    className="w-full text-xs font-semibold px-4 py-3.5 border border-luxury-border rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-luxury-burgundy text-text-primary placeholder:text-text-secondary/40 resize-none"
                    id="review-input-text"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full text-[11px] font-btn font-extrabold tracking-widest uppercase h-[52px] bg-luxury-burgundy hover:bg-soft-gold text-white hover:text-luxury-burgundy rounded-full shadow-elegant transition-all duration-300 focus:outline-none cursor-pointer border border-luxury-burgundy hover:border-soft-gold"
                  id="submit-review-btn"
                >
                  Submit Verified Impression
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Grid list of customer reviews with 16px rounded corners and very soft shadows */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="reviews-board">
            {reviews.length === 0 ? (
              <div className="col-span-full py-16 text-center select-none bg-luxury-bg border border-luxury-border rounded-[16px] p-8 shadow-sm" id="reviews-empty-view">
                <Star size={24} className="text-soft-gold mx-auto mb-3 stroke-1 animate-pulse" />
                <h4 className="text-sm font-btn font-bold uppercase tracking-widest text-text-primary mb-1">
                  Be the First to Share
                </h4>
                <p className="text-xs text-text-secondary max-w-xs mx-auto leading-relaxed uppercase">
                  Describe how your custom drape felt upon arrival!
                </p>
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white p-8 border border-luxury-border/60 rounded-[16px] flex flex-col justify-between text-left relative overflow-hidden group hover:shadow-elegant-lg transition-all duration-500 hover:border-soft-gold"
                  id={`review-card-${rev.id}`}
                >
                  {/* Elegant quotes icon */}
                  <Quote size={28} className="absolute right-6 top-6 text-luxury-border/30 rotate-180" />

                  <div>
                    {/* Rating star sequence */}
                    <div className="flex text-soft-gold mb-5 select-none">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={12}
                          fill={idx < rev.rating ? "currentColor" : "none"}
                          className="stroke-[1.5]"
                        />
                      ))}
                    </div>

                    {/* Feedback text */}
                    <p className="text-text-primary text-xs md:text-[13px] leading-relaxed mb-6 font-sans italic opacity-95">
                       &ldquo;{rev.text}&rdquo;
                    </p>
                  </div>

                  {/* Buyer info section with initials badge */}
                  <div className="border-t border-luxury-border/30 pt-5 mt-auto flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-luxury-bg flex items-center justify-center text-luxury-burgundy border border-luxury-border text-xs font-bold font-btn">
                        {getInitials(rev.author)}
                      </div>
                      <div className="text-left font-sans">
                        <h4 className="text-[11px] font-btn font-bold text-text-primary uppercase tracking-wide">
                          {rev.author}
                        </h4>
                        {rev.productName && (
                          <span className="text-[9.5px] text-rose-pink font-semibold block truncate max-w-[155px]" title={rev.productName}>
                            {rev.productName}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center text-[10px] text-text-secondary/60 font-semibold font-sans">
                      <Calendar size={10} className="mr-1" />
                      <span>{rev.date}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}
