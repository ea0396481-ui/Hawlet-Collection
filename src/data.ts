/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Review, BlogPost, Category } from "./types";

export const CATEGORIES: Category[] = [
  {
    id: "plain-abayas",
    name: "Plain Abayas",
    displayTitle: "Plain Abayas",
    imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
    itemCount: 12
  },
  {
    id: "modest-dresses",
    name: "Modest Dresses",
    displayTitle: "Modest Dresses",
    imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80",
    itemCount: 8
  },
  {
    id: "occasional-wear",
    name: "Occasional Wear",
    displayTitle: "Occasional Wear",
    imageUrl: "https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&w=600&q=80",
    itemCount: 15
  },
  {
    id: "hijabs-khimars",
    name: "Hijabs & Khimars",
    displayTitle: "Hijabs & Khimars",
    imageUrl: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=600&q=80",
    itemCount: 22
  },
  {
    id: "thobes-jubbas",
    name: "Men's Thobe & Jubbas",
    displayTitle: "Men's Thobe & Jubbas",
    imageUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80",
    itemCount: 10
  },
  {
    id: "premium-bags",
    name: "Premium Bags",
    displayTitle: "Abaya Accessories & Bags",
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80",
    itemCount: 6
  }
];

export const PRODUCTS: Product[] = [
  {
    id: "amaani-embroidered",
    name: "Amaani Embroidered Black Open Abaya",
    category: "occasional-wear",
    originalPrice: 8520,
    price: 7617,
    discountPercent: 11,
    isSale: true,
    imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=85",
    description: "Our signature Amaani open abaya features custom floral calligraphy embroidery on the sleeve drape. Beautifully tailored using our premium medium-weight Zoom crepe, ideal for celebratory wearing and special events.",
    rating: 4.9,
    reviewCount: 14,
    sizes: ["52", "54", "56", "58", "60", "62"],
    colors: ["Jet Black", "Midnight Blue"],
    features: [
      "Crafted from premium heavy Zoom Crepe material",
      "Delicate high-density embroidery details on the sleeves",
      "Can be worn open or closed with push buttons",
      "Includes premium matching chiffon hijab and waist belt"
    ],
    zoomMaterial: "Zoom Premium Crepe",
    quantity: 3,
    isBestSeller: true
  },
  {
    id: "dilshah-embellished",
    name: "Dilshah Embellished Mauve Open Abaya",
    category: "occasional-wear",
    originalPrice: 9800,
    price: 8900,
    discountPercent: 9,
    isSale: true,
    imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85",
    description: "An elegant, mauve pink embellished open abaya with exquisite hand-stitched crystal droplets across the shoulders and front lapel. Adds high-contrast sparkle and maximum drape weight.",
    rating: 5.0,
    reviewCount: 9,
    sizes: ["52", "54", "56", "58", "60"],
    colors: ["Mauve Pink", "Rose Ash", "Silver Gray"],
    features: [
      "Dazzling hand-stitched beadwork and premium crystals",
      "Ultra-soft fabric flow with structured sleeve crowns",
      "Comes with a matching bead-accented tie wrap",
      "Machine-washable on low setting"
    ],
    zoomMaterial: "Luxe Crushed Chiffon & Silk blend",
    quantity: 12,
    isNew: true
  },
  {
    id: "sahara-embellished-closed",
    name: "Sahara Embellished Closed Butterfly Abaya",
    category: "plain-abayas",
    originalPrice: 9795,
    price: 9358,
    discountPercent: 4,
    isSale: true,
    imageUrl: "https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&w=800&q=85",
    description: "Traditional closed butterfly cut offering complete ease-of-motion. Enhanced with elegant geometric rhinestone line-work running along the chest line down to the side borders. Fitted with an internal comfort belt.",
    rating: 4.8,
    reviewCount: 22,
    sizes: ["54", "56", "58", "60", "62"],
    colors: ["Sahara Taupe", "Deep Olive", "Charcoal Slate"],
    features: [
      "Breathable, non-transparent Zoom weave",
      "Internal adjustable silk tie-belt designed for perfect sizing",
      "Beautiful sleeve-cuffs with subtle snap button fasteners",
      "Understated geometric crystal lining"
    ],
    zoomMaterial: "Zoom Premium Breathable weave",
    quantity: 2,
    isBestSeller: true
  },
  {
    id: "denim-blue-linen",
    name: "Denim Blue Soft Linen Mix Embroidered Butterfly",
    category: "plain-abayas",
    originalPrice: 9795,
    price: 8705,
    discountPercent: 11,
    isSale: true,
    imageUrl: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=800&q=85",
    description: "A comfortable linen blend abaya combining maximum durability with summer-breeze wearing. Styled as an oversized butterfly drape with crisp, neat white folk-inspired sleeve stitch accents.",
    rating: 4.7,
    reviewCount: 11,
    sizes: ["52", "54", "56", "58", "60"],
    colors: ["Denim Blue", "Flax Sage"],
    features: [
      "Natural linen and high-grade modal blend",
      "Side seam comfort pockets on either side",
      "Highly absorbent and perfectly suited for humid conditions",
      "Embellished cuffs with white line details"
    ],
    zoomMaterial: "Natural Flax Linen / Modal weave"
  },
  {
    id: "frayed-colourblock",
    name: "Frayed Colourblock Closed Loose Abaya",
    category: "plain-abayas",
    originalPrice: 7615,
    price: 7615,
    isSale: false,
    imageUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=85",
    description: "For day-to-day work-life balance, this relaxed closed-cut abaya utilizes horizontal color panels. Frayed cuff endings give a tactile, cozy feeling that needs zero ironing.",
    rating: 4.6,
    reviewCount: 1,
    sizes: ["54", "56", "58", "60"],
    colors: ["Forest Green / Tan", "Navy / Pearl Grey"],
    features: [
      "Wrinkle-resistant luxury Nida weave",
      "Generous side hidden slit pockets",
      "Clean double-stitch fray resistance",
      "Relaxed A-line draping suitable for styling matching overcoats"
    ],
    zoomMaterial: "Korean Nida Grade A"
  },
  {
    id: "asiyah-embroidered",
    name: "Asiyah Embroidered Closed Abaya with Pockets",
    category: "modest-dresses",
    originalPrice: 7617,
    price: 7617,
    isSale: false,
    imageUrl: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=85",
    description: "A highly demanded modest gown structure with elegant button fronts and hand-embroidered vine branches framing the front yoke. Full elasticated wristbands.",
    rating: 5.0,
    reviewCount: 8,
    sizes: ["52", "54", "56", "58", "60", "62"],
    colors: ["Plum Wine", "Deep Black", "Sage"],
    features: [
      "Premium breathable Nidha fabric built for heat",
      "Front buttons make it perfectly nursing-friendly",
      "Large functional drop-pockets for absolute convenience",
      "Tight non-slip cuffs keeping sleeves securely raised when doing wudu"
    ],
    zoomMaterial: "Soft Nidha Fabric",
    isBestSeller: true
  },
  {
    id: "misty-gardens-v2",
    name: "Misty Gardens V2 Closed Abaya with Pockets",
    category: "modest-dresses",
    originalPrice: 9795,
    price: 7617,
    discountPercent: 22,
    isSale: true,
    imageUrl: "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=800&q=85",
    description: "A stunning celebration of earthy tones. Mint green closed abaya features lovely floral vines lining the long sleeves. The high collar offers direct neck-line coverage.",
    rating: 4.9,
    reviewCount: 2,
    sizes: ["54", "56", "58", "60"],
    colors: ["Mint Sage", "Desert Clay"],
    features: [
      "Earthy floral leaf sleeve-cuff stitching",
      "High mock neck styled without needing inner collars",
      "Fitted with functional deep pockets",
      "Includes extra wide matching crepe wrap"
    ],
    zoomMaterial: "Medium Crepe Blend"
  },
  {
    id: "pinstripe-closed",
    name: "Pinstripe Closed Loose Abaya with Hijab",
    category: "plain-abayas",
    originalPrice: 8964,
    price: 7171,
    discountPercent: 20,
    isSale: true,
    imageUrl: "https://images.unsplash.com/photo-1490273017833-3d1679075d94?auto=format&fit=crop&w=800&q=85",
    description: "Modern professional aesthetic featuring vertical chalk-stripe weaving. Creates a tall, structural slimming silhouette with a luxurious wool-like drape that remains incredibly breezy.",
    rating: 4.8,
    reviewCount: 6,
    sizes: ["56", "58", "60", "62"],
    colors: ["Chalk Navy", "Pencil Grey"],
    features: [
      "Semi-formal structural design built for office use",
      "Ultra fine pinstripe pattern woven directly into the fabric threads",
      "Comes with a formal black cotton comfort hijab",
      "Wrinkle-free material designed for low maintenance"
    ],
    zoomMaterial: "Poly-viscose lightweight blend"
  },
  {
    id: "luxury-wave-closed",
    name: "Luxury Wave Embellished Closed Butterfly Abaya",
    category: "occasional-wear",
    originalPrice: 9795,
    price: 8705,
    discountPercent: 11,
    isSale: true,
    imageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=85",
    description: "Make a memorable impression with this wave drape statement. Ripple-textured folds move with every step, showcasing hand-pressed silver metal leaf shapes scattered down the outer edges.",
    rating: 4.9,
    reviewCount: 3,
    sizes: ["52", "54", "56", "58", "60"],
    colors: ["Ember Gold", "Midnight Onyx", "Steel Grey"],
    features: [
      "Exclusive wavy luxury textured surface and weave",
      "Silver foil pressed metal accents made resistant to oxidizing",
      "Hidden waist-adjustment ropes to structure flow",
      "Comes with an exclusive embroidered matching chiffon scarf"
    ],
    zoomMaterial: "Textured Premium Wave Crepe"
  },
  {
    id: "watercolour-butterfly-open",
    name: "Watercolour Watercolour Butterfly Open Abaya",
    category: "occasional-wear",
    originalPrice: 10200,
    price: 8950,
    discountPercent: 12,
    isSale: true,
    imageUrl: "https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&w=800&q=85",
    description: "A gorgeous, dreamy watercolour silk-chiffon abaya that presents elegant shades of blue, sand, and pink swirling in absolute harmony. The butterfly wide-arm drop structures premium fluid luxury.",
    rating: 5.0,
    reviewCount: 7,
    sizes: ["54", "56", "58", "60"],
    colors: ["Watercolor Pastels", "Ocean Pearl drapes"],
    features: [
      "Premium heavy-flow Silk-Chiffon layer",
      "Complete non-transparent lining included for confidence",
      "Highly flowy sleeves with elastic loops at the finger tips",
      "Luxurious hand-rolled borders and finish"
    ],
    zoomMaterial: "Silk Chiffon with soft Satin linings",
    isNew: true
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: "rev-1",
    author: "Fatima Mohammed",
    rating: 5,
    text: "SubhanAllah, the Amaani abaya is absolutely exquisite! The Zoom crepe weight is perfect, drape is majestic, and the sleeve calligraphy received so many beautiful compliments during Eid! I will definitely order more from Hawlet Collection.",
    date: "2026-05-18",
    productName: "Amaani Embroidered Black Open Abaya"
  },
  {
    id: "rev-2",
    author: "Rubina Akhtar",
    rating: 5,
    text: "Dilshah Embellished is a masterpiece! Hand-pressed crystals feel extremely high quality and they catch the lights so elegantly. Extremely quick delivery to Addis Ababa. Very pleased and content.",
    date: "2026-04-12",
    productName: "Dilshah Embellished Mauve Open Abaya"
  },
  {
    id: "rev-3",
    author: "Sarah J.",
    rating: 5,
    text: "Genuinely surprised by the soft linen mix, it is so difficult to find loose pockets and airy butterfly sleeves of this quality. Perfect for daily office use and warm afternoons.",
    date: "2026-03-30",
    productName: "Denim Blue Soft Linen Mix Embroidered Butterfly"
  }
];

export const RECENT_POSTS: BlogPost[] = [
  {
    id: "post-1",
    title: "The Hijab: A Symbol of Modesty and Empowerment",
    category: "Modest Living",
    snippet: "Delve deep into the historical legacy, contemporary expression, and beautiful personal journeys behind traditional draping and styled hijab choices.",
    content: "The hijab is vastly more than a simple fabric choice; it is an active statement of values, personal sovereignty, and divine association. Historically, modest head coverings represent dignity across deep cultural lineages. Modern fashion has elevated the conversation with soft chiffons, premium cotton modal fabrics, and versatile styling choices that respect physical comfort and custom styles. Finding the perfect pairings of drapes lets every woman express her spiritual alignment and creative identity simultaneously.",
    date: "2026-05-28",
    readTime: "4 min read",
    imageUrl: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "post-2",
    title: "Empowering Modesty in Muslim Fashion Trends",
    category: "Fibre & Fashion",
    snippet: "Uncovering the history and design of the Abaya across dynamic regions and its stunning rise in today's high-fashion circles.",
    content: "The Abaya has made a monumental transition from traditional uniform black outer cloaks into a global standard of elegant canvas, textured crepes, colored silk panels, and exquisite hand embroidery. Today's global runways embrace the loose folds, oversized silhouettes, and breathable drapes for their comfort-driven structure and aesthetic rhythm. Modesty is no longer just sub-cultural; it is a rapid global fashion phenomenon representing fine craftsmanship and beautiful values.",
    date: "2026-04-15",
    readTime: "6 min read",
    imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "post-3",
    title: "Understanding Fabric Types: Choosing the Perfect Abaya Material",
    category: "Fabric Guide",
    snippet: "Nida, Crepe, Zoom or Linen? Demystifying clothing weaves to help you purchase the ideal weight and durability.",
    content: "When selecting a high-end abaya, the fiber and fabric structures make all the difference. Grade A Korean Nida is revered for its slight silk-sheen, ultra-slippery soft feel and anti-crease durability. Zoom crepe represents structural elegance with small ripple lines that capture three-dimensional drape weights beautifully. Lightweight Flax mixtures and linen blends are perfect defaults for active daily errand-running, providing porous breathability that is unmatched. Find your matching weight to wear with total ease.",
    date: "2026-03-05",
    readTime: "5 min read",
    imageUrl: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=600&q=80"
  }
];
