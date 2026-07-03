/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Instagram, Heart, MessageCircle, ExternalLink, 
  ShoppingBag, Sparkles, RefreshCw, AlertCircle, CheckCircle, ArrowRight
} from 'lucide-react';
import { Product, InstagramPost } from '../types';
import { Language } from '../translations';

interface InstagramFeedProps {
  products: Product[];
  onQuickView: (product: Product) => void;
  language: Language;
  instagramPosts: InstagramPost[];
  instagramAccessToken: string;
  instagramHandle: string;
  instagramUrl: string;
}

export default function InstagramFeed({
  products,
  onQuickView,
  language,
  instagramPosts,
  instagramAccessToken,
  instagramHandle,
  instagramUrl,
}: InstagramFeedProps) {
  const [syncedPosts, setSyncedPosts] = useState<InstagramPost[]>(instagramPosts);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [hoveredPostId, setHoveredPostId] = useState<string | null>(null);
  const [selectedShopLookPost, setSelectedShopLookPost] = useState<InstagramPost | null>(null);

  // Auto-sync or load posts
  useEffect(() => {
    // If we have an access token, attempt live fetch from Instagram Graph API
    if (instagramAccessToken && instagramAccessToken.trim() !== "") {
      fetchLiveInstagramFeed();
    } else {
      setSyncedPosts(instagramPosts);
    }
  }, [instagramAccessToken, instagramPosts]);

  const fetchLiveInstagramFeed = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      // Instagram Business/Basic Display API Request:
      const response = await fetch(
        `https://graph.instagram.com/me/media?fields=id,media_type,media_url,caption,timestamp,permalink,thumbnail_url,like_count,comments_count&access_token=${instagramAccessToken}`
      );
      
      if (!response.ok) {
        throw new Error(`API response status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data && data.data) {
        // Map native Instagram fields into our high-level structure
        const mapped: InstagramPost[] = data.data.map((item: any, idx: number) => {
          // Pre-tag random products dynamically to demonstrate Shoppable Feed
          const matchingProds = [
            "amaani-embroidered", 
            "dilshah-embellished", 
            "sahara-embellished-closed", 
            "denim-blue-linen"
          ];
          const assignedProduct = matchingProds[idx % matchingProds.length];

          return {
            id: item.id || `insta-${idx}`,
            imageUrl: item.media_type === 'VIDEO' ? (item.thumbnail_url || item.media_url) : item.media_url,
            caption: item.caption || "Exquisite modest couture drapes from Hawlet Collection.",
            likes: item.like_count || Math.floor(Math.random() * 200) + 120,
            comments: item.comments_count || Math.floor(Math.random() * 30) + 10,
            timestamp: item.timestamp || new Date().toISOString(),
            permalink: item.permalink || `https://instagram.com/p/${item.id}`,
            taggedProductIds: [assignedProduct]
          };
        });

        if (mapped.length > 0) {
          setSyncedPosts(mapped.slice(0, 8)); // Display latest 8
          setSuccessMsg("Connected live with Instagram API!");
          setTimeout(() => setSuccessMsg(null), 4000);
        } else {
          setSyncedPosts(instagramPosts);
        }
      } else {
        throw new Error("Missing array in Instagram feed content.");
      }
    } catch (err: any) {
      console.warn("Instagram API live fetch failed, using beautiful cached/customized database feed:", err.message);
      setErrorMsg("Instagram API token rejected. Using customized brand feed.");
      setTimeout(() => setErrorMsg(null), 5000);
      setSyncedPosts(instagramPosts);
    } finally {
      setLoading(false);
    }
  };

  // Find products tagged in a post
  const getTaggedProducts = (post: InstagramPost): Product[] => {
    if (!post.taggedProductIds || post.taggedProductIds.length === 0) return [];
    return products.filter(p => post.taggedProductIds?.includes(p.id));
  };

  return (
    <section className="bg-white text-stone-850 py-16 px-4 md:px-8 border-t border-stone-100 relative overflow-hidden font-sans select-none" id="instagram-feed-section">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Section Header with Instagram Branding */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-stone-100 pb-6 text-left shrink-0">
          <div className="space-y-3">
            <div className="inline-flex items-center space-x-2 text-[#ff4970] bg-[#ffe5ec] px-3.5 py-1.5 rounded-full border border-[#ffccd5]">
              <Instagram size={13} className="animate-pulse" />
              <span className="text-[10px] font-black tracking-widest uppercase">
                {language === 'am' ? 'ማህበራዊ ሚዲያ ሰነድ' : 'SOCIAL SHOPPING EXPERIENCE'}
              </span>
            </div>
            
            <div>
              <h2 className="text-xl md:text-2xl font-black tracking-widest uppercase text-stone-900 leading-tight">
                {language === 'am' ? 'ኢንስታግራም ገጻችንን ይግዙ' : 'SHOP THE LOOK'}
              </h2>
              <p className="text-stone-500 text-xs md:text-[13px] mt-1 pr-4 leading-relaxed max-w-xl">
                {language === 'am' 
                  ? 'ከእኛ የኢንስታግራም ተከታታዮች አባያዎችን በተመቻቸ ሁኔታ ይመልከቱ። ምስሉን በመንካት የቀጥታ ልብሶችን በቀጥታ ይግዙ።'
                  : 'Get styling inspiration directly from our brand journal page. Tap any photo below to instantly explore or add tagged pieces to your bag.'}
              </p>
            </div>
          </div>

          {/* Profile Badge Tracker */}
          <div className="mt-6 md:mt-0 flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-stone-50 border border-stone-150 p-4 rounded-xs shrink-0">
            <div className="flex items-center space-x-3.5">
              {/* Profile Avatar */}
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] p-[1.5px] shadow-sm shrink-0">
                <div className="w-full h-full bg-stone-950 rounded-full flex items-center justify-center text-white font-extrabold text-[13px]">
                  HC
                </div>
              </div>
              
              <div className="text-left font-sans">
                <h4 className="text-xs font-black text-stone-900 tracking-wide uppercase leading-none">@{instagramHandle}</h4>
                <span className="text-[10px] text-stone-400 font-bold block mt-1 uppercase tracking-wider">HAWLET BOUTIQUE</span>
                
                {/* Stats */}
                <div className="flex items-center space-x-3.5 mt-1.5 text-[9px] text-stone-500 font-black tracking-wider">
                  <span><strong>14.5K</strong> FOLLOWERS</span>
                  <span><strong>192</strong> POSTS</span>
                </div>
              </div>
            </div>

            {/* CTA action buttons */}
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <a
                href={instagramHandle.startsWith('http') ? instagramHandle : `https://instagram.com/${instagramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-1 px-4 py-2 bg-stone-900 hover:bg-[#ff4970] text-white border border-stone-900 hover:border-[#ff4970] text-[10px] font-black tracking-widest uppercase rounded-xs transition-all cursor-pointer"
                id="follow-brand-insta-btn"
              >
                <span>FOLLOW US</span>
                <ArrowRight size={10} className="ml-0.5" />
              </a>

              {instagramAccessToken && (
                <button
                  onClick={fetchLiveInstagramFeed}
                  disabled={loading}
                  className="p-2 border border-stone-250 hover:border-stone-900 text-stone-500 hover:text-stone-900 rounded-xs bg-white transition-all focus:outline-none cursor-pointer"
                  title="Sync Feed with Instagram"
                  aria-label="Synchronize feed"
                  id="sync-insta-btn"
                >
                  <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sync API feedback line */}
        <AnimatePresence>
          {(errorMsg || successMsg) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="text-center font-sans tracking-wide text-[10px] font-bold"
            >
              {errorMsg && (
                <div className="inline-flex items-center space-x-1.5 bg-yellow-50 text-yellow-800 px-3 py-1 rounded-sm border border-yellow-200">
                  <AlertCircle size={11} />
                  <span>{errorMsg}</span>
                </div>
              )}
              {successMsg && (
                <div className="inline-flex items-center space-x-1.5 bg-green-50 text-green-800 px-3 py-1 rounded-sm border border-green-200">
                  <CheckCircle size={11} />
                  <span>{successMsg}</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* LOADING SHIMMER GRID */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="insta-loading-grid">
            {[...Array(4)].map((_, idx) => (
              <div key={idx} className="aspect-square bg-stone-100 rounded-sm animate-pulse flex items-center justify-center border border-stone-200/40">
                <Instagram size={24} className="text-stone-300 animate-spin" />
              </div>
            ))}
          </div>
        ) : (
          /* INSTAGRAM GRID VIEW */
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5" id="instagram-posts-container">
            {syncedPosts.map((post) => {
              const tagged = getTaggedProducts(post);
              const hasTags = tagged.length > 0;

              return (
                <div
                  key={post.id}
                  className="group relative aspect-square bg-[#faf9f6] border border-stone-150/80 rounded-sm overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 transform"
                  onMouseEnter={() => setHoveredPostId(post.id)}
                  onMouseLeave={() => {
                    setHoveredPostId(null);
                    setSelectedShopLookPost(null);
                  }}
                  id={`insta-card-${post.id}`}
                >
                  {/* Post Image Content */}
                  <img
                    src={post.imageUrl}
                    alt={post.caption}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />

                  {/* Tag Indicator Anchor on Top-Left */}
                  {hasTags && (
                    <div className="absolute top-2.5 left-2.5 bg-stone-900/85 backdrop-blur-xs text-white p-1.5 rounded-full z-25 border border-stone-800 pointer-events-none group-hover:opacity-0 transition-opacity">
                      <ShoppingBag size={11} className="text-[#ff4970] animate-bounce" />
                    </div>
                  )}

                  {/* HOVER OVERLAY SYSTEM */}
                  <div className="absolute inset-0 bg-stone-950/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex flex-col justify-between p-4 text-white">
                    {/* Top Row: Meta stats */}
                    <div className="flex items-center justify-between text-[11px] font-black tracking-wider text-stone-200">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-1 hover:text-red-400 cursor-pointer">
                          <Heart size={12} fill="currentColor" className="text-red-500" />
                          <span>{post.likes}</span>
                        </div>
                        <div className="flex items-center space-x-1 hover:text-blue-400 cursor-pointer">
                          <MessageCircle size={12} fill="currentColor" className="text-[#ffe5ec]" />
                          <span>{post.comments}</span>
                        </div>
                      </div>

                      {/* Link to Instagram post */}
                      <a
                        href={post.permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 bg-stone-800/80 hover:bg-stone-700/80 rounded-full transition-colors focus:outline-none"
                        title="View original on Instagram"
                        aria-label="View Instagram post page"
                      >
                        <ExternalLink size={11} />
                      </a>
                    </div>

                    {/* Middle: Caption */}
                    <p className="text-[10px] text-stone-300 text-left line-clamp-3 select-none leading-relaxed italic pr-2 font-medium">
                      "{post.caption}"
                    </p>

                    {/* Bottom: Interactive shoppable connection */}
                    <div className="space-y-2 select-none" id="shoppable-overlay-container">
                      {hasTags ? (
                        <div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedShopLookPost(selectedShopLookPost?.id === post.id ? null : post);
                            }}
                            className="w-full bg-[#ff4970] hover:bg-[#e23b5f] text-white text-[9.5px] font-extrabold tracking-widest uppercase py-2 rounded-xs shadow-sm focus:outline-none transition-colors flex items-center justify-center space-x-1 cursor-pointer"
                            id={`shop-btn-${post.id}`}
                          >
                            <ShoppingBag size={11} />
                            <span>SHOP THE LOOK</span>
                          </button>
                        </div>
                      ) : (
                        <a
                          href={post.permalink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full bg-stone-800 hover:bg-stone-700 text-stone-100 text-[9px] font-extrabold tracking-widest uppercase py-2 rounded-xs focus:outline-none transition-colors text-center block cursor-pointer"
                        >
                          View Gallery Post
                        </a>
                      )}
                    </div>
                  </div>

                  {/* DETAILED INTERACTIVE SHOP LOOK DRAWER OVERLAY */}
                  <AnimatePresence>
                    {selectedShopLookPost?.id === post.id && (
                      <motion.div
                        initial={{ y: "100%", opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: "100%", opacity: 0 }}
                        transition={{ type: "spring", damping: 25, stiffness: 350 }}
                        className="absolute inset-x-0 bottom-0 bg-white text-stone-900 border-t border-stone-250 p-3.5 z-30 flex flex-col space-y-2"
                        id={`shop-look-box-${post.id}`}
                      >
                        <div className="flex items-center justify-between text-left select-none border-b border-stone-100 pb-1.5">
                          <span className="text-[8.5px] text-stone-400 font-extrabold tracking-widest uppercase">TAGGED APPAREL ({tagged.length})</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedShopLookPost(null);
                            }}
                            className="text-stone-400 hover:text-stone-950 font-black text-[10px] focus:outline-none cursor-pointer"
                          >
                            CLOSE
                          </button>
                        </div>

                        {tagged.map((prod) => (
                          <div
                            key={prod.id}
                            className="flex items-center justify-between py-1 text-left"
                            id={`look-item-${prod.id}`}
                          >
                            <div className="flex items-center">
                              <img
                                src={prod.imageUrl}
                                alt={prod.name}
                                className="w-8 h-10 object-cover rounded-xs border border-stone-100 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                              <div className="ml-2.5 font-sans">
                                <h5 className="text-[10px] font-black tracking-tight text-stone-900 line-clamp-1 pr-1 w-28 sm:w-36">{prod.name}</h5>
                                <span className="text-[9px] text-stone-600 font-extrabold mt-0.5">Br {prod.price.toLocaleString('en-US')}</span>
                              </div>
                            </div>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onQuickView(prod);
                              }}
                              className="bg-stone-950 hover:bg-stone-850 text-white text-[9px] font-black tracking-widest uppercase px-3 py-1.5 rounded-sm focus:outline-none transition-colors cursor-pointer"
                              id={`quick-look-btn-${prod.id}`}
                            >
                              QUICK VIEW
                            </button>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
