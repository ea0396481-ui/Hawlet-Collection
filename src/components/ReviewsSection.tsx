/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Star, MessageSquarePlus, Check, User, Calendar } from 'lucide-react';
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

  return (
    <section className="py-16 bg-white border-t border-stone-150" id="reviews-section">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        {/* Section Title Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 select-none">
          <div className="text-left mb-4 md:mb-0">
            <span className="text-[10px] text-stone-400 font-extrabold uppercase tracking-[0.2em] block mb-1">
              Testimonials from around the globe
            </span>
            <h2 className="text-xl md:text-2xl font-black font-sans tracking-[0.15em] text-stone-900 uppercase">
              LOVED BY 1000+ CUSTOMERS
            </h2>
            <div className="w-12 h-0.5 bg-stone-900 mt-2" />
          </div>

          <button
            onClick={() => { setShowForm(!showForm); setSubmitted(false); }}
            className="inline-flex items-center space-x-2 border border-stone-900 hover:bg-stone-900 hover:text-white text-stone-950 text-xs font-bold uppercase tracking-widest py-2.5 px-5 rounded-sm transition-all focus:outline-none"
            id="toggle-review-form-btn"
          >
            <MessageSquarePlus size={14} />
            <span>{showForm ? "View Reviews" : "Write a Review"}</span>
          </button>
        </div>

        {/* Dynamic sliding review form */}
        {showForm ? (
          <div className="bg-stone-50 border border-stone-200/80 p-6 md:p-8 rounded-sm max-w-xl mx-auto shadow-sm animate-fadeIn" id="write-review-form-container">
            {submitted ? (
              <div className="text-center py-6 select-none" id="review-submit-success">
                <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-3 text-emerald-600">
                  <Check size={20} className="stroke-[2.5]" />
                </div>
                <h4 className="text-sm font-black text-stone-900 uppercase tracking-wider mb-1">
                  Review Received!
                </h4>
                <p className="text-xs text-stone-500">
                  Thank you for sharing your Hawlet Collection couture styling experience.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                <h3 className="text-sm font-black uppercase tracking-wider text-stone-900 mb-2">
                  Post Your Styling Experience
                </h3>

                <div>
                  <label className="block text-[10px] text-stone-400 font-bold uppercase tracking-wider mb-1">
                    Your Full Name:
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aliah Mohammed"
                    className="w-full text-xs font-semibold px-3 py-2.5 border border-stone-200 rounded-sm bg-white focus:outline-none focus:ring-1 focus:ring-stone-600"
                    id="review-input-name"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-stone-400 font-bold uppercase tracking-wider mb-1">
                      Product Purchased:
                    </label>
                    <select
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      className="w-full text-xs font-semibold px-3 py-2.5 border border-stone-200 rounded-sm bg-white focus:outline-none focus:ring-1 focus:ring-stone-600"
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
                    <label className="block text-[10px] text-stone-400 font-bold uppercase tracking-wider mb-1">
                      Rating (Stars):
                    </label>
                    <div className="flex items-center space-x-1.5 h-10 select-none">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          className="text-amber-500 focus:outline-none p-0.5 hover:scale-110 transition-transform"
                          id={`star-btn-${star}`}
                        >
                          <Star
                            size={18}
                            fill={star <= (hoverRating ?? rating) ? "currentColor" : "none"}
                            className="stroke-1.5"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-stone-400 font-bold uppercase tracking-wider mb-1">
                    Your Review &amp; Comments:
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Describe how the abaya drape, embroidery, weight, and Zoom material fitted you..."
                    className="w-full text-xs font-semibold px-3 py-2.5 border border-stone-200 rounded-sm bg-white focus:outline-none focus:ring-1 focus:ring-stone-600 resize-none"
                    id="review-input-text"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full text-xs font-black tracking-widest uppercase py-3 px-4 bg-stone-950 hover:bg-stone-850 text-white rounded-sm shadow-md transition-all focus:outline-none"
                  id="submit-review-btn"
                >
                  Submit verified Buyer Review
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Grid list of customer reviews (matching screenshot aesthetic) */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="reviews-board">
            {reviews.length === 0 ? (
              <div className="col-span-full py-12 text-center select-none bg-stone-50 border border-stone-200/50 rounded-sm p-8" id="reviews-empty-view">
                <Star size={24} className="text-stone-300 mx-auto mb-3 stroke-1" />
                <h4 className="text-xs font-black uppercase tracking-wider text-stone-600 mb-1">
                  No Reviews Posted Yet
                </h4>
                <p className="text-[11px] text-stone-400 max-w-xs mx-auto leading-relaxed uppercase">
                  Be the first to share your couture modest styling experience!
                </p>
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-neutral-50 p-6 border border-stone-200/60 rounded-sm flex flex-col justify-between text-left relative overflow-hidden group hover:scale-[1.01] hover:shadow-md duration-300"
                  id={`review-card-${rev.id}`}
                >
                  {/* Micro accent */}
                  <span className="absolute right-3.5 top-3.5 text-stone-150 text-5xl font-serif select-none pointer-events-none">
                    &ldquo;
                  </span>

                  <div>
                    {/* Rating star sequence */}
                    <div className="flex text-amber-500 mb-3 select-none">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={12}
                          fill={idx < rev.rating ? "currentColor" : "none"}
                          className="stroke-1.5"
                        />
                      ))}
                    </div>

                    {/* Feedback text */}
                    <p className="text-stone-700 text-xs md:text-[13px] leading-relaxed mb-4 italic font-sans">
                       &ldquo;{rev.text}&rdquo;
                    </p>
                  </div>

                  {/* Buyer info section */}
                  <div className="border-t border-stone-200/50 pt-3 mt-4 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-stone-500 border border-stone-200/50">
                        <User size={12} />
                      </div>
                      <div className="text-left font-sans">
                        <h4 className="text-[11px] font-black text-stone-900 uppercase">
                          {rev.author}
                        </h4>
                        {rev.productName && (
                          <span className="text-[9px] text-stone-400 font-bold block truncate max-w-[150px]" title={rev.productName}>
                            {rev.productName}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center text-[10px] text-stone-400 font-bold font-sans">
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
