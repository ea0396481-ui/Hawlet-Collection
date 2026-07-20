/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Calendar, Clock, X, ArrowUpRight, Star } from 'lucide-react';
import { BlogPost } from '../types';
import ImageWithFallback from './ImageWithFallback';

interface BlogSectionProps {
  posts?: BlogPost[];
}

export default function BlogSection({ posts = [] }: BlogSectionProps) {
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  return (
    <section className="py-24 bg-luxury-bg border-t border-luxury-border/40" id="blog-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title header */}
        <div className="text-center mb-16 select-none">
          <span className="text-[10px] text-rose-pink font-btn font-extrabold uppercase tracking-[0.3em] block mb-2 flex items-center justify-center gap-1.5">
            <Star size={8} className="text-soft-gold fill-soft-gold" />
            Couture Insights & Style Guides
            <Star size={8} className="text-soft-gold fill-soft-gold" />
          </span>
          <h2 className="text-3xl md:text-5xl font-editorial italic font-light text-text-primary uppercase leading-tight">
            Hawlet Collection Editorials
          </h2>
          <div className="w-16 h-[1.5px] bg-soft-gold mx-auto mt-4 mb-3" />
          <p className="text-text-secondary text-xs tracking-widest uppercase font-medium">
            Discover the artistry behind modern luxury modest silhouettes
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="py-16 text-center select-none bg-white border border-luxury-border/60 rounded-[16px] p-8 shadow-elegant" id="blog-empty-view">
            <BookOpen size={32} className="text-soft-gold mx-auto mb-3 stroke-1 animate-pulse" />
            <h4 className="text-sm font-btn font-bold uppercase tracking-widest text-text-primary mb-1">
              No Editorial Articles Available
            </h4>
            <p className="text-xs text-text-secondary max-w-xs mx-auto leading-relaxed uppercase">
              Check back soon for the latest modest fashion insights.
            </p>
          </div>
        ) : (
          /* Posts grid */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {posts.map((post) => (
              <article
                key={post.id}
                className="bg-white border border-luxury-border/60 rounded-[16px] overflow-hidden flex flex-col shadow-elegant hover:shadow-elegant-lg hover:border-soft-gold transition-all duration-500 group"
                id={`blog-post-card-${post.id}`}
              >
                <div className="aspect-[16/10] bg-luxury-bg overflow-hidden relative">
                  <ImageWithFallback
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <span className="absolute bottom-4 left-4 bg-luxury-burgundy text-white font-btn text-[9px] font-bold px-3 py-1 uppercase tracking-widest rounded-md shadow-sm">
                    {post.category}
                  </span>
                </div>

                <div className="p-6 text-left flex-1 flex flex-col justify-between font-sans">
                  <div>
                    {/* Meta tag date and read time */}
                    <div className="flex items-center space-x-3 text-[10px] text-rose-pink font-btn font-extrabold uppercase tracking-widest mb-3">
                      <span className="flex items-center">
                        <Calendar size={11} className="mr-1 text-soft-gold" />
                        {post.date}
                      </span>
                      <span className="text-luxury-border">•</span>
                      <span className="flex items-center">
                        <Clock size={11} className="mr-1 text-soft-gold" />
                        {post.readTime}
                      </span>
                    </div>

                    <h3 className="text-text-primary font-editorial text-base md:text-lg tracking-wide leading-snug line-clamp-2 mb-3 group-hover:text-luxury-burgundy transition-colors duration-300">
                      {post.title}
                    </h3>

                    <p className="text-text-secondary text-xs md:text-[13px] leading-relaxed line-clamp-3 mb-6">
                      {post.snippet}
                    </p>
                  </div>

                  <button
                    onClick={() => setActivePost(post)}
                    className="inline-flex items-center space-x-1 text-text-primary text-xs font-btn font-bold tracking-widest uppercase hover:text-luxury-burgundy mt-auto pt-4 border-t border-luxury-border/30 focus:outline-none w-full cursor-pointer transition-colors duration-300"
                    id={`read-article-btn-${post.id}`}
                  >
                    <span>Read Full Article</span>
                    <ArrowUpRight size={13} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 duration-150 text-soft-gold" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Modal display viewer for reading full blogs */}
        <AnimatePresence>
          {activePost && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
              {/* Back layer */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActivePost(null)}
                className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs"
                id="blog-modal-backdrop"
              />

              {/* Sheet layer with 16px rounded corners */}
              <motion.div
                initial={{ scale: 0.95, y: 15, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.95, y: 15, opacity: 0 }}
                className="relative bg-white w-full max-w-2xl rounded-[16px] shadow-elegant-lg overflow-hidden z-10 flex flex-col border border-luxury-border max-h-[85vh] text-left font-sans"
                id="blog-reading-view"
              >
                {/* Close handle button */}
                <button
                  onClick={() => setActivePost(null)}
                  className="absolute right-4 top-4 p-2.5 bg-white/95 text-luxury-burgundy hover:text-white hover:bg-luxury-burgundy border border-luxury-border rounded-full transition-all z-20 focus:outline-none cursor-pointer"
                  aria-label="Close blog article reader"
                  id="close-blog-reader"
                >
                  <X size={15} />
                </button>

                {/* Banner visual */}
                <div className="w-full aspect-video md:aspect-[21/9] overflow-hidden bg-luxury-bg shrink-0">
                  <img
                    src={activePost.imageUrl}
                    alt={activePost.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="p-6 md:p-8 overflow-y-auto">
                  <div className="flex items-center space-x-3 text-[10px] text-rose-pink font-btn font-extrabold uppercase tracking-widest mb-4">
                    <span className="bg-luxury-burgundy text-white px-2.5 py-1 rounded-md font-bold">{activePost.category}</span>
                    <span className="text-luxury-border">•</span>
                    <span>{activePost.date}</span>
                    <span className="text-luxury-border">•</span>
                    <span>{activePost.readTime}</span>
                  </div>

                  <h3 className="text-xl md:text-2xl font-editorial font-light text-text-primary tracking-wide leading-tight mb-4">
                    {activePost.title}
                  </h3>

                  <div className="w-16 h-[1.5px] bg-soft-gold mb-6" />

                  {/* HTML formatted body of text */}
                  <p className="text-text-secondary text-xs md:text-sm leading-relaxed whitespace-pre-line font-sans">
                    {activePost.content}
                  </p>

                  <div className="mt-8 pt-6 border-t border-luxury-border/40 flex justify-between items-center text-xs text-text-secondary/60 font-semibold">
                    <span>By Hawlet Collection Couture Editorial Team.</span>
                    <button
                      onClick={() => setActivePost(null)}
                      className="text-luxury-burgundy hover:text-soft-gold font-btn font-bold tracking-widest uppercase focus:outline-none cursor-pointer transition-colors duration-300"
                      id="close-reader-footer-btn"
                    >
                      Close Article
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
