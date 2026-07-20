/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Calendar, Clock, X, ArrowUpRight, AlertCircle } from 'lucide-react';
import { BlogPost } from '../types';
import ImageWithFallback from './ImageWithFallback';

interface BlogSectionProps {
  posts?: BlogPost[];
}

export default function BlogSection({ posts = [] }: BlogSectionProps) {
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  return (
    <section className="py-16 bg-sand-50 border-t border-[#ffb3c1]/35" id="blog-section">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        {/* Title header */}
        <div className="text-center mb-10 select-none">
          <span className="text-[10px] text-[#ff4970] font-extrabold uppercase tracking-[0.25em] block mb-1">
            Abaya couture and traditional insights
          </span>
          <h2 className="text-xl md:text-2xl font-black font-sans tracking-[0.2em] text-stone-900 uppercase">
            HAWLET COLLECTION EDITORIALS
          </h2>
          <div className="w-12 h-1 bg-[#ff4970] mx-auto mt-2 mb-4" />
        </div>

        {posts.length === 0 ? (
          <div className="py-12 text-center select-none bg-white border border-[#ffb3c1]/20 rounded-sm p-8" id="blog-empty-view">
            <BookOpen size={32} className="text-stone-300 mx-auto mb-3 stroke-1" />
            <h4 className="text-xs font-black uppercase tracking-wider text-stone-600 mb-1">
              No Editorial Articles Available
            </h4>
            <p className="text-[11px] text-stone-400 max-w-xs mx-auto leading-relaxed uppercase">
              Check back soon for the latest modest fashion insights.
            </p>
          </div>
        ) : (
          /* Posts grid */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {posts.map((post) => (
              <article
                key={post.id}
                className="bg-white border border-[#ffb3c1]/30 rounded-sm overflow-hidden flex flex-col hover:shadow-lg hover:border-[#ff4970]/30 transition-all duration-300 group"
                id={`blog-post-card-${post.id}`}
              >
                <div className="aspect-[16/10] bg-sand-100 overflow-hidden relative">
                  <ImageWithFallback
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-102 duration-300 ease-out"
                  />
                  <span className="absolute bottom-3 left-3 bg-[#ff4970] text-white font-sans text-[8px] font-extrabold px-2.5 py-1 uppercase tracking-wider">
                    {post.category}
                  </span>
                </div>

                <div className="p-6 text-left flex-1 flex flex-col justify-between font-sans">
                  <div>
                    {/* Meta tag date and read time */}
                    <div className="flex items-center space-x-3 text-[10px] text-[#ff4970]/80 font-bold uppercase tracking-wider mb-2.5">
                      <span className="flex items-center">
                        <Calendar size={11} className="mr-1" />
                        {post.date}
                      </span>
                      <span>•</span>
                      <span className="flex items-center">
                        <Clock size={11} className="mr-1" />
                        {post.readTime}
                      </span>
                    </div>

                    <h3 className="text-stone-950 font-black text-sm md:text-base tracking-wide leading-snug line-clamp-2 mb-3 group-hover:text-[#ff4970] transition-colors duration-200">
                      {post.title}
                    </h3>

                    <p className="text-stone-500 text-xs md:text-[13px] leading-relaxed line-clamp-3 mb-5">
                      {post.snippet}
                    </p>
                  </div>

                  <button
                    onClick={() => setActivePost(post)}
                    className="inline-flex items-center space-x-1 text-stone-950 text-xs font-black tracking-widest uppercase hover:text-[#ff4970] mt-auto pt-4 border-t border-stone-100 focus:outline-none w-full cursor-pointer transition-colors duration-200"
                    id={`read-article-btn-${post.id}`}
                  >
                    <span>Read Full Article</span>
                    <ArrowUpRight size={13} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 duration-150" />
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
                className="fixed inset-0 bg-[#4a0e17]/50 backdrop-blur-xs"
                id="blog-modal-backdrop"
              />

              {/* Sheet layer */}
              <motion.div
                initial={{ scale: 0.95, y: 15, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.95, y: 15, opacity: 0 }}
                className="relative bg-white w-full max-w-2xl rounded-sm shadow-2xl overflow-hidden z-10 flex flex-col border border-[#ffb3c1]/30 max-h-[85vh] text-left font-sans"
                id="blog-reading-view"
              >
                {/* Close handle button */}
                <button
                  onClick={() => setActivePost(null)}
                   className="absolute right-4 top-4 p-2 bg-white/95 text-stone-700 hover:text-[#ff4970] hover:bg-sand-100 border border-stone-200/50 rounded-full transition-all z-20 focus:outline-none cursor-pointer"
                  aria-label="Close blog article reader"
                  id="close-blog-reader"
                >
                  <X size={15} />
                </button>

                {/* Banner visual */}
                <div className="w-full aspect-video md:aspect-[21/9] overflow-hidden bg-sand-100 shrink-0">
                  <img
                    src={activePost.imageUrl}
                    alt={activePost.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="p-6 md:p-8 overflow-y-auto">
                  <div className="flex items-center space-x-3 text-[10px] text-stone-400 font-bold uppercase tracking-wider mb-3">
                    <span className="bg-[#ff4970] text-white px-2 py-0.5 rounded-sm font-extrabold">{activePost.category}</span>
                    <span>•</span>
                    <span>{activePost.date}</span>
                    <span>•</span>
                    <span>{activePost.readTime}</span>
                  </div>

                  <h3 className="text-xl md:text-2xl font-black text-stone-950 tracking-wide leading-tight mb-4">
                    {activePost.title}
                  </h3>

                  <div className="w-12 h-0.5 bg-[#ff4970] mb-6" />

                  {/* HTML formatted body of text */}
                  <p className="text-stone-700 text-[13px] md:text-sm leading-relaxed whitespace-pre-line">
                    {activePost.content}
                  </p>

                  <div className="mt-8 pt-6 border-t border-stone-100 flex justify-between items-center text-xs text-stone-400 font-medium">
                    <span>By Hawlet Collection couture editorial team.</span>
                    <button
                      onClick={() => setActivePost(null)}
                      className="text-stone-950 hover:text-[#ff4970] font-black tracking-widest uppercase focus:outline-none cursor-pointer transition-colors duration-200"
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
