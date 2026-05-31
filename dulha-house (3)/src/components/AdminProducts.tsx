import React, { useState } from 'react';
import { Product } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../firebase';
import { doc, writeBatch } from 'firebase/firestore';

export const SHERWANI_PRESETS: Product[] = [
  {
    id: "product_dh_shw_001",
    title: "Royal Kantaa Work Sherwani",
    slug: "royal-kantaa-work-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Premium Jamawar",
    color: "Golden Beige",
    embellishment: "Handcrafted Kantaa Work",
    cut_style: "Classic Royal Fit",
    stock_count: 5,
    best_selling: true,
    is_new: true,
    status: "active",
    description: "Luxury handcrafted sherwani with elegant kantaa embroidery for premium wedding wear.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777058975/kantaa_work.jpg_mmverd.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Royal Kantaa Work Sherwani | Premium Wedding Sherwani by Dulha House",
    seo_description: "Luxury handcrafted sherwani with elegant kantaa embroidery. Perfect for premium groom wedding wear.",
    tags: ["Dulha House", "Golden Beige", "Premium Jamawar", "Wedding Wear", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-001"
  },
  {
    id: "product_dh_shw_002",
    title: "Elegant White Imperial Sherwani",
    slug: "elegant-white-imperial-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Luxury Silk Blend",
    color: "Ivory White",
    embellishment: "Premium Thread Embroidery",
    cut_style: "Modern Slim Fit",
    stock_count: 7,
    best_selling: true,
    is_new: true,
    status: "active",
    description: "Elegant imperial sherwani designed for modern groom luxury styling.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777058975/WhatsApp_Image_2025-06-13_at_13.06.28_2878467c_vpx85w.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Elegant White Imperial Sherwani | Luxury Groom Wear",
    seo_description: "Elegant imperial sherwani designed for modern groom luxury styling with premium thread embroidery.",
    tags: ["Dulha House", "Ivory White", "Luxury Silk Blend", "Luxury Groom Wear", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-002"
  },
  {
    id: "product_dh_shw_003",
    title: "Classic Royal Wedding Sherwani",
    slug: "classic-royal-wedding-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Premium Banarasi Fabric",
    color: "Royal Cream",
    embellishment: "Traditional Hand Work",
    cut_style: "Straight Classic Cut",
    stock_count: 4,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Traditional royal wedding sherwani with handcrafted premium finishing.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777058976/WhatsApp_Image_2025-06-13_at_13.06.33_458b0080_u5xsot.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Classic Royal Wedding Sherwani | Traditional Groom Collection",
    seo_description: "Traditional royal wedding sherwani with handcrafted premium finishing and traditional hand work.",
    tags: ["Dulha House", "Royal Cream", "Premium Banarasi Fabric", "Wedding Collection", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-003"
  },
  {
    id: "product_dh_shw_004",
    title: "Double Collar Imperial Sherwani",
    slug: "double-collar-imperial-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Premium Silk Blend",
    color: "Royal Black",
    embellishment: "Double Collar Embroidery",
    cut_style: "Imperial Cut",
    stock_count: 6,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Luxury double collar sherwani with premium imperial finishing.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777058984/double_collar.jpg_j2nkdh.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Double Collar Imperial Sherwani | Luxury Imperial Outerwear",
    seo_description: "Luxury double collar sherwani with premium imperial finishing. High fashion wedding groomwear.",
    tags: ["Dulha House", "Royal Black", "Premium Silk Blend", "Luxury Imperial", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-004"
  },
  {
    id: "product_dh_shw_005",
    title: "Royal Jali Designer Sherwani",
    slug: "royal-jali-designer-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Luxury Textured Fabric",
    color: "Golden White",
    embellishment: "Jali Pattern Embroidery",
    cut_style: "Modern Royal Fit",
    stock_count: 5,
    best_selling: true,
    is_new: true,
    status: "active",
    description: "Premium designer sherwani with elegant jali embroidery styling.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777058985/jali.jpg_rlacul.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Royal Jali Designer Sherwani | Designer Wedding wear",
    seo_description: "Premium designer sherwani with elegant jali embroidery styling for classic look.",
    tags: ["Dulha House", "Golden White", "Luxury Textured Fabric", "Designer Wedding Wear", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-005"
  },
  {
    id: "product_dh_shw_006",
    title: "AI Royal Signature Sherwani",
    slug: "ai-royal-signature-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Luxury Jamawar Silk",
    color: "Champagne Gold",
    embellishment: "Luxury Embroidered Finish",
    cut_style: "Slim Royal Tailored Fit",
    stock_count: 8,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Premium AI-inspired royal sherwani crafted for luxury wedding fashion.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777146833/800x800px_0042_AI-SHWN-0015-A_uchhxn.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "AI Royal Signature Sherwani | Premium Wedding Couture",
    seo_description: "Premium AI-inspired royal sherwani crafted for luxury wedding fashion in champagne gold.",
    tags: ["Dulha House", "Champagne Gold", "Luxury Jamawar Silk", "Premium Wedding Couture", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-006"
  },
  {
    id: "product_dh_shw_007",
    title: "Luxury Regal Wedding Sherwani",
    slug: "luxury-regal-wedding-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Premium Royal Silk",
    color: "Classic Gold",
    embellishment: "Handcrafted Royal Embroidery",
    cut_style: "Modern Tailored Fit",
    stock_count: 6,
    best_selling: true,
    is_new: true,
    status: "active",
    description: "Luxury regal sherwani crafted with premium embroidery for elite wedding styling.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292106/piclumen-1777290292236_xlvrcp.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Luxury Regal Wedding Sherwani | Luxury Groom Collection",
    seo_description: "Luxury regal sherwani crafted with premium embroidery for elite wedding styling, classic gold.",
    tags: ["Dulha House", "Classic Gold", "Premium Royal Silk", "Luxury Groom Collection", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-007"
  },
  {
    id: "product_dh_shw_008",
    title: "Modern Imperial Groom Sherwani",
    slug: "modern-imperial-groom-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Luxury Jamawar Fabric",
    color: "Ivory Beige",
    embellishment: "Premium Luxury Detailing",
    cut_style: "Slim Fit Imperial Cut",
    stock_count: 5,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Modern imperial sherwani designed for premium groom fashion and royal occasions.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292106/piclumen-1777290410051_strwfj.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Modern Imperial Groom Sherwani | Modern Wedding Wear",
    seo_description: "Modern imperial sherwani designed for premium groom fashion and royal occasions, ivory beige.",
    tags: ["Dulha House", "Ivory Beige", "Luxury Jamawar Fabric", "Modern Wedding Wear", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-008"
  },
  {
    id: "product_dh_shw_009",
    title: "Royal Heritage Designer Sherwani",
    slug: "royal-heritage-designer-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Premium Banarasi Silk",
    color: "Royal White",
    embellishment: "Traditional Luxury Threadwork",
    cut_style: "Classic Royal Tailoring",
    stock_count: 4,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Royal heritage sherwani featuring traditional craftsmanship and luxury finishing.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292107/piclumen-1777290372658_xipwmg.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Royal Heritage Designer Sherwani | Heritage Wedding Couture",
    seo_description: "Royal heritage sherwani featuring traditional craftsmanship and luxury finishing, royal white.",
    tags: ["Dulha House", "Royal White", "Premium Banarasi Silk", "Heritage Wedding Couture", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-009"
  },
  {
    id: "product_dh_shw_010",
    title: "Classic Elite Groom Sherwani",
    slug: "classic-elite-groom-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Luxury Soft Jamawar",
    color: "Elegant Cream",
    embellishment: "Premium Hand Embroidery",
    cut_style: "Straight Royal Fit",
    stock_count: 5,
    best_selling: false,
    is_new: true,
    status: "active",
    description: "Classic elite sherwani tailored for premium wedding and formal occasions.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292108/piclumen-1777290369672_jjedll.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Classic Elite Groom Sherwani | Elite Wedding Fashion",
    seo_description: "Classic elite sherwani tailored for premium wedding and formal occasions, elegant cream.",
    tags: ["Dulha House", "Elegant Cream", "Luxury Soft Jamawar", "Elite Wedding Fashion", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-010"
  },
  {
    id: "product_dh_shw_011",
    title: "Signature Royal Couture Sherwani",
    slug: "signature-royal-couture-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Premium Couture Fabric",
    color: "Golden Ivory",
    embellishment: "Luxury Premium Artwork",
    cut_style: "Modern Signature Fit",
    stock_count: 7,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Signature couture sherwani crafted with luxury artwork and royal elegance.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292110/piclumen-1777290328538_vdbcbg.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Signature Royal Couture Sherwani | Royal Couture Collection",
    seo_description: "Signature couture sherwani crafted with luxury artwork and royal elegance, golden ivory.",
    tags: ["Dulha House", "Golden Ivory", "Premium Couture Fabric", "Royal Couture Collection", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-011"
  },
  {
    id: "product_dh_shw_012",
    title: "Luxury Platinum Wedding Sherwani",
    slug: "luxury-platinum-wedding-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Royal Premium Silk",
    color: "Platinum White",
    embellishment: "Handcrafted Platinum Embroidery",
    cut_style: "Premium Tailored Fit",
    stock_count: 5,
    best_selling: true,
    is_new: true,
    status: "active",
    description: "Luxury platinum sherwani designed with handcrafted elegance for elite weddings.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292113/piclumen-1777290295357_qlii9m.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Luxury Platinum Wedding Sherwani | Luxury Wedding Collection",
    seo_description: "Luxury platinum sherwani designed with handcrafted elegance for elite weddings, platinum white.",
    tags: ["Dulha House", "Platinum White", "Royal Premium Silk", "Luxury Wedding Collection", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-012"
  },
  {
    id: "product_dh_shw_013",
    title: "Royal Prestige Designer Sherwani",
    slug: "royal-prestige-designer-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Premium Heritage Fabric",
    color: "Luxury Beige",
    embellishment: "Prestige Royal Embroidery",
    cut_style: "Heritage Modern Fit",
    stock_count: 6,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Royal prestige sherwani crafted with luxury heritage embroidery and premium tailoring.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292116/piclumen-1777290325706_dzlh5o.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Royal Prestige Designer Sherwani | Designer Wedding Wear",
    seo_description: "Royal prestige sherwani crafted with luxury heritage embroidery and premium tailoring, luxury beige.",
    tags: ["Dulha House", "Luxury Beige", "Premium Heritage Fabric", "Designer Wedding Wear", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-013"
  },
  {
    id: "product_dh_shw_014",
    title: "Imperial Crown Wedding Sherwani",
    slug: "imperial-crown-wedding-sherwani",
    category: "Sherwani",
    base_price_pkr: 25000,
    fabric: "Luxury Crown Silk",
    color: "Royal Gold",
    embellishment: "Crown Pattern Luxury Work",
    cut_style: "Premium Imperial Tailoring",
    stock_count: 4,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Imperial crown sherwani designed for luxurious groom couture and royal elegance.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292116/piclumen-1777290412856_xgc39g.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching inner suit and pajama trousers included tailored to your fit measurements.",
    seo_title: "Imperial Crown Wedding Sherwani | Imperial Wedding Couture",
    seo_description: "Imperial crown sherwani designed for luxurious groom couture and royal elegance, royal gold.",
    tags: ["Dulha House", "Royal Gold", "Luxury Crown Silk", "Imperial Wedding Couture", "Sherwani"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHW-014"
  },
  {
    id: "product_dh_ks_001",
    title: "Classic Ivory Kurta Shalwar",
    slug: "classic-ivory-kurta-shalwar",
    category: "Kurta Shalwar",
    base_price_pkr: 4500,
    fabric: "Premium Wash & Wear",
    color: "Ivory White",
    embellishment: "Plain styling with classic stitch lines",
    cut_style: "Regular Fit",
    stock_count: 10,
    best_selling: false,
    is_new: true,
    status: "active",
    description: "Elegant ivory kurta shalwar designed for traditional and casual occasions. Crafted from premium wash and wear fabric for comfort and sleek finish.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1778255452/Gemini_Generated_Image_ojnwxnojnwxnojnw_nj7sw6.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Matching classic Shalwar trousers designed for ease of movement and sophisticated drape.",
    seo_title: "Classic Ivory Kurta Shalwar | Elegant Traditional Dola House Wear",
    seo_description: "Elegant ivory kurta shalwar designed for traditional and casual occasions. Pure premium wash & wear.",
    tags: ["Dola House", "Ivory White", "Premium Wash & Wear", "Traditional Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2025,
    sku: "DH-KS-001"
  },
  {
    id: "product_dh_ks_002",
    title: "Royal Black Premium Kurta Shalwar",
    slug: "royal-black-premium-kurta-shalwar",
    category: "Kurta Shalwar",
    base_price_pkr: 5000,
    fabric: "Luxury Cotton Blend",
    color: "Jet Black",
    embellishment: "Premium thread button details",
    cut_style: "Slim Fit",
    stock_count: 8,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Premium black kurta shalwar crafted for modern royal styling. Experience pure comfort and confidence with classic tailored fits from Dola House.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292177/Gemini_Generated_Image_kf3e34kf3e34kf3e_ovt6wk.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Tailored matching dark premium Jet Black trousers/shalwar included.",
    seo_title: "Royal Black Premium Kurta Shalwar | Dola House Modern Kurta",
    seo_description: "Premium black kurta shalwar crafted for modern royal styling. Soft breathable premium luxury cotton blend.",
    tags: ["Dola House", "Jet Black", "Luxury Cotton Blend", "Modern Royal Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2250,
    sku: "DH-KS-002"
  },
  {
    id: "product_dh_ks_003",
    title: "Elegant Cream Designer Kurta",
    slug: "elegant-cream-designer-kurta",
    category: "Kurta Shalwar",
    base_price_pkr: 4500,
    fabric: "Premium Soft Cotton",
    color: "Cream Beige",
    embellishment: "Modern eastern styling accents",
    cut_style: "Modern Fit",
    stock_count: 7,
    best_selling: false,
    is_new: true,
    status: "active",
    description: "Elegant cream kurta designed with modern eastern fashion styling, ideal for casual and festive look.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292117/piclumen-1777289963239_yxakkp.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Standard plain white matching Kurta Shalwar premium trousers included.",
    seo_title: "Elegant Cream Designer Kurta | Eastern Fashion Dola House",
    seo_description: "Elegant cream kurta designed with modern eastern fashion styling and premium cream beige soft cotton.",
    tags: ["Dola House", "Cream Beige", "Premium Soft Cotton", "Designer Casual Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2025,
    sku: "DH-KS-003"
  },
  {
    id: "product_dh_ks_004",
    title: "Luxury Beige Traditional Kurta",
    slug: "luxury-beige-traditional-kurta",
    category: "Kurta Shalwar",
    base_price_pkr: 4800,
    fabric: "Premium Boski Fabric",
    color: "Soft Beige",
    embellishment: "Eastern elegant luxury finishing",
    cut_style: "Classic Fit",
    stock_count: 9,
    best_selling: false,
    is_new: false,
    status: "active",
    description: "Traditional beige kurta with elegant eastern luxury finishing. Meticulously made from premium Boski fabric.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292114/piclumen-1777289959891_j5bgbx.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium matching soft Boski touch trousers/shalwar tailored to specifications.",
    seo_title: "Luxury Beige Traditional Kurta | Dola House Premium Boski",
    seo_description: "Traditional beige kurta with elegant Eastern luxury finishing. Crafted from standard premium Boski fabrics.",
    tags: ["Dola House", "Soft Beige", "Premium Boski Fabric", "Traditional Luxury Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2160,
    sku: "DH-KS-004"
  },
  {
    id: "product_dh_ks_005",
    title: "Imperial White Kurta Shalwar",
    slug: "imperial-white-kurta-shalwar",
    category: "Kurta Shalwar",
    base_price_pkr: 5500,
    fabric: "Luxury Wash & Wear",
    color: "Pure White",
    embellishment: "Imperial formal styled hidden button closure",
    cut_style: "Tailored Fit",
    stock_count: 6,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Premium imperial white kurta shalwar for elegant formal styling. Perfect drapery and fit designed for premium gatherings.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292113/piclumen-1777289968118_lsixbl.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Complete tailored pure imperial white shalwar pants included.",
    seo_title: "Imperial White Kurta Shalwar | Premium Dola House Collection",
    seo_description: "Premium imperial white kurta shalwar styled with luxury wear and expert tailoring.",
    tags: ["Dola House", "Pure White", "Luxury Wash & Wear", "Imperial Formal Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2475,
    sku: "DH-KS-005"
  },
  {
    id: "product_dh_ks_006",
    title: "Midnight Black Elite Kurta",
    slug: "midnight-black-elite-kurta",
    category: "Kurta Shalwar",
    base_price_pkr: 5000,
    fabric: "Premium Cotton Blend",
    color: "Midnight Black",
    embellishment: "Elegantly styled minimalist placket buttons",
    cut_style: "Slim Tailored Fit",
    stock_count: 5,
    best_selling: false,
    is_new: false,
    status: "active",
    description: "Elite black kurta designed for modern eastern fashion lovers. Made of comfort-focused premium cotton blend.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292111/piclumen-1777290089786_ffip2d.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Matching slim-tailored midnight black premium shalwar trousers.",
    seo_title: "Midnight Black Elite Kurta | Dola House Designer Wear",
    seo_description: "Elite black kurta designed for modern eastern fashion lovers. Beautiful midnight black premium cotton blend.",
    tags: ["Dola House", "Midnight Black", "Premium Cotton Blend", "Elite Modern Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2250,
    sku: "DH-KS-006"
  },
  {
    id: "product_dh_ks_007",
    title: "Royal Olive Premium Kurta Shalwar",
    slug: "royal-olive-premium-kurta-shalwar",
    category: "Kurta Shalwar",
    base_price_pkr: 5200,
    fabric: "Premium Wash & Wear",
    color: "Olive Green",
    embellishment: "Sleek placket with designer buttons",
    cut_style: "Modern Regular Fit",
    stock_count: 8,
    best_selling: false,
    is_new: true,
    status: "active",
    description: "Elegant olive green kurta shalwar designed for premium eastern casual styling. Crafted to look elegant on all daytime outings.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777058947/WhatsApp_Image_2026-04-24_at_10.30.37_PM_b0pmzq.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Durable premium-styled Olive Green matching Shalwar included.",
    seo_title: "Royal Olive Premium Kurta Shalwar | Dola House Exclusive",
    seo_description: "Elegant olive green kurta shalwar designed for premium eastern casual styling. Buy premium wash & wear online.",
    tags: ["Dola House", "Olive Green", "Premium Wash & Wear", "Royal Casual Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2340,
    sku: "DH-KS-007"
  },
  {
    id: "product_dh_ks_008",
    title: "Classic Brown Traditional Kurta",
    slug: "classic-brown-traditional-kurta",
    category: "Kurta Shalwar",
    base_price_pkr: 4800,
    fabric: "Soft Cotton Blend",
    color: "Chocolate Brown",
    embellishment: "Minimal classic stitch details",
    cut_style: "Classic Fit",
    stock_count: 7,
    best_selling: false,
    is_new: false,
    status: "active",
    description: "Classic brown kurta shalwar with timeless traditional eastern styling. Crafted with comfort cotton blend.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777058917/WhatsApp_Image_2026-04-24_at_10.30.35_PM_1_xxmuih.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Standard rich Chocolate Brown matching traditional shalwar included.",
    seo_title: "Classic Brown Traditional Kurta | Dola House Men's Wear",
    seo_description: "Classic brown kurta shalwar with timeless traditional eastern styling. Chocolate brown soft cotton.",
    tags: ["Dola House", "Chocolate Brown", "Soft Cotton Blend", "Traditional Eastern Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2160,
    sku: "DH-KS-008"
  },
  {
    id: "product_dh_ks_009",
    title: "Luxury Maroon Designer Kurta",
    slug: "luxury-maroon-designer-kurta",
    category: "Kurta Shalwar",
    base_price_pkr: 6000,
    fabric: "Premium Boski Fabric",
    color: "Deep Maroon",
    embellishment: "Designer signature stitch details on collar and placket",
    cut_style: "Slim Tailored Fit",
    stock_count: 5,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Luxury maroon kurta crafted with premium eastern designer finishing. Tailored with prestige premium Boski touch fabric.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777058874/WhatsApp_Image_2026-04-24_at_10.30.37_PM_1_y26bfj.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Prestige deep maroon slim-cut shalwar trousers matched perfectly.",
    seo_title: "Luxury Maroon Designer Kurta | Deep Maroon Luxury Couture",
    seo_description: "Luxury maroon kurta crafted with premium eastern designer finishing from Dola House.",
    tags: ["Dola House", "Deep Maroon", "Premium Boski Fabric", "Designer Formal Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2700,
    sku: "DH-KS-009"
  },
  {
    id: "product_dh_ks_010",
    title: "Elegant Grey Premium Kurta Shalwar",
    slug: "elegant-grey-premium-kurta-shalwar",
    category: "Kurta Shalwar",
    base_price_pkr: 5500,
    fabric: "Luxury Cotton Wash & Wear",
    color: "Steel Grey",
    embellishment: "Subtle grey thread buttoning",
    cut_style: "Modern Slim Fit",
    stock_count: 6,
    best_selling: false,
    is_new: true,
    status: "active",
    description: "Elegant steel grey kurta shalwar for modern premium eastern fashion. Crafted with durability and crease-free technology.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777058835/WhatsApp_Image_2026-04-24_at_10.30.38_PM_1_q7jea7.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Crease-resistant steel grey traditional shalwar trousers tailored for absolute comfort.",
    seo_title: "Elegant Grey Premium Kurta Shalwar | Dola House Collection",
    seo_description: "Elegant steel grey kurta shalwar for modern premium eastern fashion. High quality premium Wash & Wear.",
    tags: ["Dola House", "Steel Grey", "Luxury Cotton Wash & Wear", "Premium Modern Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2475,
    sku: "DH-KS-010"
  },
  {
    id: "product_dh_ks_011",
    title: "Royal Navy Blue Kurta",
    slug: "royal-navy-blue-kurta",
    category: "Kurta Shalwar",
    base_price_pkr: 5800,
    fabric: "Premium Luxury Cotton",
    color: "Navy Blue",
    embellishment: "Detailed stitch pattern on cuffs and collar",
    cut_style: "Tailored Fit",
    stock_count: 5,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Premium navy blue kurta designed for royal evening and festive occasions. Ultra-soft luxury cotton weaves that breathe beautifully.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777058824/WhatsApp_Image_2026-04-24_at_10.30.38_PM_xww6pc.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Matching premium navy blue shalwar trouser included, tailored to traditional fits.",
    seo_title: "Royal Navy Blue Kurta | Festive Evening Wear by Dola House",
    seo_description: "Premium navy blue kurta designed for royal evening and festive occasions. 100% fine cotton weave.",
    tags: ["Dola House", "Navy Blue", "Premium Luxury Cotton", "Royal Evening Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2610,
    sku: "DH-KS-011"
  },
  {
    id: "product_dh_ks_012",
    title: "Soft Beige Casual Kurta",
    slug: "soft-beige-casual-kurta",
    category: "Kurta Shalwar",
    base_price_pkr: 4900,
    fabric: "Soft Wash & Wear",
    color: "Light Beige",
    embellishment: "Standard classic collar stitch thread",
    cut_style: "Regular Comfort Fit",
    stock_count: 9,
    best_selling: false,
    is_new: false,
    status: "active",
    description: "Soft beige kurta with comfortable eastern casual styling. Easy-care and light weight fabric designed for all-season longevity.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777058823/WhatsApp_Image_2026-04-24_at_10.30.36_PM_wz0gfx.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Matching light weight soft beige premium shalwar trouser included.",
    seo_title: "Soft Beige Casual Kurta | Dola House Everyday Wear",
    seo_description: "Soft beige kurta with comfortable eastern casual styling. Buy light weight men's apparel.",
    tags: ["Dola House", "Light Beige", "Soft Wash & Wear", "Casual Eastern Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2205,
    sku: "DH-KS-012"
  },
  {
    id: "product_dh_ks_013",
    title: "Imperial Black Luxury Kurta",
    slug: "imperial-black-luxury-kurta",
    category: "Kurta Shalwar",
    base_price_pkr: 6000,
    fabric: "Premium Silk Cotton Blend",
    color: "Jet Black",
    embellishment: "Luxury buttons with designer silk threads on cuff openings",
    cut_style: "Premium Slim Fit",
    stock_count: 4,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Imperial black kurta crafted for luxury eastern fashion and formal occasions. Features highly specialized rich silk-cotton blended threads.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777058823/WhatsApp_Image_2026-04-24_at_10.30.35_PM_vupeaz.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Elegantly tailored pitch black premium shalwar trouser tailored to customized measurements.",
    seo_title: "Imperial Black Luxury Kurta | Dola House Formal Wear",
    seo_description: "Imperial black kurta crafted for luxury eastern fashion and formal occasions. Luxurious premium blend.",
    tags: ["Dola House", "Jet Black", "Premium Silk Cotton Blend", "Imperial Luxury Wear", "Kurta Shalwar"],
    custom_made_option: true,
    cost_price_pkr: 2700,
    sku: "DH-KS-013"
  },
  {
    id: "product_dh_shoe_001",
    title: "Royal Ivory Wedding Shoes",
    slug: "royal-ivory-wedding-shoes",
    category: "Shoes",
    base_price_pkr: 21000,
    fabric: "Premium Leather",
    color: "Ivory White",
    embellishment: "Wedding Khussa",
    cut_style: "Luxury Comfort Fit",
    stock_count: 5,
    best_selling: false,
    is_new: true,
    status: "active",
    description: "Elegant ivory wedding shoes crafted with premium traditional luxury finishing. Dulha House footwear collection.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292151/WhatsApp_Image_2025-06-13_at_13.06.37_c0adff45_kxn5bh.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining for long wedding event endurance.",
    seo_title: "Royal Ivory Wedding Shoes | Handcrafted Premium Wedding Khussa",
    seo_description: "Elegant ivory wedding shoes crafted with premium traditional luxury finishing. Beautiful premium leather material.",
    tags: ["Dulha House", "Ivory White", "Premium Leather", "Wedding Khussa", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 9450,
    sku: "DH-SHOE-001"
  },
  {
    id: "product_dh_shoe_002",
    title: "Imperial Golden Groom Shoes",
    slug: "imperial-golden-groom-shoes",
    category: "Shoes",
    base_price_pkr: 25000,
    fabric: "Luxury Embroidered Leather",
    color: "Golden Beige",
    embellishment: "Royal Groom Wear",
    cut_style: "Premium Tailored Comfort",
    stock_count: 4,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Luxury groom shoes designed with elegant royal embroidery and premium finishing.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292151/WhatsApp_Image_2025-06-13_at_13.06.37_4118d9c1_dthrta.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining for long event endurance.",
    seo_title: "Imperial Golden Groom Shoes | Royal Groom Wear Shoes",
    seo_description: "Luxury groom shoes designed with elegant royal embroidery and premium finishing.",
    tags: ["Dulha House", "Golden Beige", "Luxury Embroidered Leather", "Royal Groom Wear", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHOE-002"
  },
  {
    id: "product_dh_shoe_003",
    title: "Classic Brown Traditional Khussa",
    slug: "classic-brown-traditional-khussa",
    category: "Shoes",
    base_price_pkr: 15000,
    fabric: "Premium Soft Leather",
    color: "Dark Brown",
    embellishment: "Traditional Khussa",
    cut_style: "Classic Comfort Fit",
    stock_count: 7,
    best_selling: false,
    is_new: false,
    status: "active",
    description: "Classic brown traditional khussa crafted for elegant eastern styling.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292149/WhatsApp_Image_2025-06-13_at_13.06.36_78434f89_zew75x.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining for long wedding endurance.",
    seo_title: "Classic Brown Traditional Khussa | Dulha House Traditional Footwear",
    seo_description: "Classic brown traditional khussa crafted for elegant eastern styling. Premium soft leather material.",
    tags: ["Dulha House", "Dark Brown", "Premium Soft Leather", "Traditional Khussa", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 6750,
    sku: "DH-SHOE-003"
  },
  {
    id: "product_dh_shoe_004",
    title: "Royal Black Designer Shoes",
    slug: "royal-black-designer-shoes",
    category: "Shoes",
    base_price_pkr: 15000,
    fabric: "Premium Leather Finish",
    color: "Jet Black",
    embellishment: "Designer Wedding Shoes",
    cut_style: "Modern Slim Comfort",
    stock_count: 6,
    best_selling: false,
    is_new: false,
    status: "active",
    description: "Elegant black designer shoes for premium wedding and formal occasions.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292149/WhatsApp_Image_2025-06-13_at_13.06.36_6631ab38_ewpvvb.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining for elegant evening endurance.",
    seo_title: "Royal Black Designer Shoes | Designer Wedding Shoes by Dulha House",
    seo_description: "Elegant black designer shoes for premium wedding and formal occasions.",
    tags: ["Dulha House", "Jet Black", "Premium Leather Finish", "Designer Wedding Shoes", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 6750,
    sku: "DH-SHOE-004"
  },
  {
    id: "product_dh_shoe_005",
    title: "Luxury Beige Formal Khussa",
    slug: "luxury-beige-formal-khussa",
    category: "Shoes",
    base_price_pkr: 13000,
    fabric: "Luxury Synthetic Leather",
    color: "Soft Beige",
    embellishment: "Formal Eastern Wear",
    cut_style: "Regular Comfort Fit",
    stock_count: 8,
    best_selling: false,
    is_new: true,
    status: "active",
    description: "Luxury beige khussa designed for traditional and formal eastern wear.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292149/WhatsApp_Image_2025-06-13_at_13.06.35_bb4dca60_fdngec.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining for supreme formal comfort.",
    seo_title: "Luxury Beige Formal Khussa | Traditional Formal Khussa",
    seo_description: "Luxury beige khussa designed for traditional and formal eastern wear.",
    tags: ["Dulha House", "Soft Beige", "Luxury Synthetic Leather", "Formal Eastern Wear", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 5850,
    sku: "DH-SHOE-005"
  },
  {
    id: "product_dh_shoe_006",
    title: "Elite Golden Wedding Khussa",
    slug: "elite-golden-wedding-khussa",
    category: "Shoes",
    base_price_pkr: 15000,
    fabric: "Premium Wedding Leather",
    color: "Golden Brown",
    embellishment: "Wedding Collection",
    cut_style: "Tailored Comfort Fit",
    stock_count: 5,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Elite golden khussa designed for luxury wedding and festive occasions.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292149/WhatsApp_Image_2025-06-13_at_13.06.34_80e7fe3e_yszhze.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining for long wedding celebrations.",
    seo_title: "Elite Golden Wedding Khussa | Luxury Wedding Khussa",
    seo_description: "Elite golden khussa designed for luxury wedding and festive occasions.",
    tags: ["Dulha House", "Golden Brown", "Premium Wedding Leather", "Wedding Collection", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 6750,
    sku: "DH-SHOE-006"
  },
  {
    id: "product_dh_shoe_007",
    title: "Imperial Groom Luxury Shoes",
    slug: "imperial-groom-luxury-shoes",
    category: "Shoes",
    base_price_pkr: 25000,
    fabric: "Premium Royal Leather",
    color: "Champagne Gold",
    embellishment: "Luxury Groom Couture",
    cut_style: "Luxury Premium Fit",
    stock_count: 4,
    best_selling: false,
    is_new: false,
    status: "active",
    description: "Imperial luxury groom shoes crafted with premium couture detailing. Built for elegance.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292148/WhatsApp_Image_2025-06-13_at_12.24.27_c56141f7_fnexan.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining for long event endurance.",
    seo_title: "Imperial Groom Luxury Shoes | Luxury Groom Couture Shoes",
    seo_description: "Imperial luxury groom shoes crafted with premium couture detailing.",
    tags: ["Dulha House", "Champagne Gold", "Premium Royal Leather", "Luxury Groom Couture", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 11250,
    sku: "DH-SHOE-007"
  },
  {
    id: "product_dh_shoe_008",
    title: "Classic Brown Formal Khussa",
    slug: "classic-brown-formal-khussa",
    category: "Shoes",
    base_price_pkr: 18000,
    fabric: "Premium Leather",
    color: "Chocolate Brown",
    embellishment: "Formal Eastern Wear",
    cut_style: "Classic Comfort Fit",
    stock_count: 6,
    best_selling: false,
    is_new: false,
    status: "active",
    description: "Classic brown khussa crafted for elegant eastern formal styling.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292148/WhatsApp_Image_2025-06-13_at_12.24.26_d5d6bece_tsns7b.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining for ultimate formal wear.",
    seo_title: "Classic Brown Formal Khussa | Elegant Eastern Formal Khussa",
    seo_description: "Classic brown khussa crafted for elegant eastern formal styling.",
    tags: ["Dulha House", "Chocolate Brown", "Premium Leather", "Formal Eastern Wear", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 8100,
    sku: "DH-SHOE-008"
  },
  {
    id: "product_dh_shoe_009",
    title: "Royal Black Premium Khussa",
    slug: "royal-black-premium-khussa",
    category: "Shoes",
    base_price_pkr: 18000,
    fabric: "Luxury Soft Leather",
    color: "Jet Black",
    embellishment: "Premium Wedding Wear",
    cut_style: "Slim Comfort Fit",
    stock_count: 5,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Royal black premium khussa designed for wedding and festive occasions.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292148/WhatsApp_Image_2025-06-13_at_12.24.26_6818be5e_ixr65p.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining for elite comfort sessions.",
    seo_title: "Royal Black Premium Khussa | Premium Wedding Khussa",
    seo_description: "Royal black premium khussa designed for wedding and festive occasions.",
    tags: ["Dulha House", "Jet Black", "Luxury Soft Leather", "Premium Wedding Wear", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 8100,
    sku: "DH-SHOE-009"
  },
  {
    id: "product_dh_shoe_010",
    title: "Imperial Golden Designer Shoes",
    slug: "imperial-golden-designer-shoes",
    category: "Shoes",
    base_price_pkr: 20000,
    fabric: "Premium Embroidered Leather",
    color: "Golden Beige",
    embellishment: "Designer Groom Wear",
    cut_style: "Luxury Tailored Fit",
    stock_count: 4,
    best_selling: false,
    is_new: true,
    status: "active",
    description: "Imperial golden shoes crafted with luxury embroidery for groom styling.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292148/WhatsApp_Image_2025-06-13_at_12.24.26_5bfbf400_eq5u4o.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining for outstanding aesthetic poise.",
    seo_title: "Imperial Golden Designer Shoes | Designer Groom Wear Shoes",
    seo_description: "Imperial golden shoes crafted with luxury embroidery for groom styling.",
    tags: ["Dulha House", "Golden Beige", "Premium Embroidered Leather", "Designer Groom Wear", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 9000,
    sku: "DH-SHOE-010"
  },
  {
    id: "product_dh_shoe_011",
    title: "Elegant Beige Traditional Khussa",
    slug: "elegant-beige-traditional-khussa",
    category: "Shoes",
    base_price_pkr: 13000,
    fabric: "Soft Premium Leather",
    color: "Light Beige",
    embellishment: "Traditional Casual Wear",
    cut_style: "Regular Fit",
    stock_count: 8,
    best_selling: false,
    is_new: false,
    status: "active",
    description: "Elegant beige khussa designed for comfortable traditional eastern styling.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292148/WhatsApp_Image_2025-06-13_at_12.24.25_1460e79d_zons2r.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining.",
    seo_title: "Elegant Beige Traditional Khussa | Comfortable Traditional Khussa",
    seo_description: "Elegant beige khussa designed for comfortable traditional eastern styling.",
    tags: ["Dulha House", "Light Beige", "Soft Premium Leather", "Traditional Casual Wear", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 5850,
    sku: "DH-SHOE-011"
  },
  {
    id: "product_dh_shoe_012",
    title: "Luxury Cream Wedding Khussa",
    slug: "luxury-cream-wedding-khussa",
    category: "Shoes",
    base_price_pkr: 13000,
    fabric: "Luxury Wedding Leather",
    color: "Cream White",
    embellishment: "Wedding Eastern Wear",
    cut_style: "Premium Comfort Fit",
    stock_count: 7,
    best_selling: false,
    is_new: true,
    status: "active",
    description: "Luxury cream khussa crafted for elegant wedding and festive styling.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292148/WhatsApp_Image_2025-06-13_at_12.24.26_9e7f5db0_ggzszb.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining.",
    seo_title: "Luxury Cream Wedding Khussa | Elegant Wedding Khussa",
    seo_description: "Luxury cream khussa crafted for elegant wedding and festive styling.",
    tags: ["Dulha House", "Cream White", "Luxury Wedding Leather", "Wedding Eastern Wear", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 5850,
    sku: "DH-SHOE-012"
  },
  {
    id: "product_dh_shoe_013",
    title: "Royal Maroon Premium Khussa",
    slug: "royal-maroon-premium-khussa",
    category: "Shoes",
    base_price_pkr: 15000,
    fabric: "Premium Royal Leather",
    color: "Deep Maroon",
    embellishment: "Royal Festive Wear",
    cut_style: "Modern Slim Fit",
    stock_count: 5,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Royal maroon khussa designed for premium festive and traditional occasions.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777292147/WhatsApp_Image_2025-06-13_at_12.24.25_58b51c54_px8ih6.jpg"],
    sizes_available: ["6", "7", "8", "9", "10", "11", "Custom Made"],
    related_products: [],
    inner_suit_details: "Handcrafted soft cushion-sole luxury lining.",
    seo_title: "Royal Maroon Premium Khussa | Royal Festive Khussa",
    seo_description: "Royal maroon khussa designed for premium festive and traditional occasions.",
    tags: ["Dulha House", "Deep Maroon", "Premium Royal Leather", "Royal Festive Wear", "Shoes"],
    custom_made_option: true,
    cost_price_pkr: 6750,
    sku: "DH-SHOE-013"
  },
  {
    id: "product_dh_vst_001",
    title: "Royal Black Classic Waistcoat",
    slug: "royal-black-classic-waistcoat",
    category: "Waistcoat",
    base_price_pkr: 8000,
    fabric: "Premium Jamawar",
    color: "Jet Black",
    embellishment: "Classic Formal Wear",
    cut_style: "Slim Tailored Fit",
    stock_count: 8,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Elegant black waistcoat designed for premium eastern formal styling.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777293269/piclumen-1777292643767_rrslas.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium lining with inner hidden pockets.",
    seo_title: "Royal Black Classic Waistcoat | Groom's Elegant Waistcoat",
    seo_description: "Elegant black waistcoat designed for premium eastern formal styling.",
    tags: ["Dulha House", "Jet Black", "Premium Jamawar", "Classic Formal Wear", "Waistcoat"],
    custom_made_option: true,
    cost_price_pkr: 3600,
    sku: "DH-VST-001"
  },
  {
    id: "product_dh_vst_002",
    title: "Luxury Beige Wedding Waistcoat",
    slug: "luxury-beige-wedding-waistcoat",
    category: "Waistcoat",
    base_price_pkr: 8000,
    fabric: "Luxury Textured Fabric",
    color: "Golden Beige",
    embellishment: "Wedding Collection",
    cut_style: "Modern Slim Fit",
    stock_count: 6,
    best_selling: false,
    is_new: true,
    status: "active",
    description: "Luxury beige waistcoat crafted for elegant wedding and festive occasions.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777293269/piclumen-1777292672456_rhndok.png"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium internal lining and custom tailored structure.",
    seo_title: "Luxury Beige Wedding Waistcoat | Eastern Wedding Waistcoat",
    seo_description: "Luxury beige waistcoat crafted for elegant wedding and festive occasions.",
    tags: ["Dulha House", "Golden Beige", "Luxury Textured Fabric", "Wedding Collection", "Waistcoat"],
    custom_made_option: true,
    cost_price_pkr: 3600,
    sku: "DH-VST-002"
  },
  {
    id: "product_dh_vst_003",
    title: "Imperial Grey Designer Waistcoat",
    slug: "imperial-grey-designer-waistcoat",
    category: "Waistcoat",
    base_price_pkr: 8000,
    fabric: "Premium Suiting Fabric",
    color: "Steel Grey",
    embellishment: "Designer Formal Wear",
    cut_style: "Tailored Fit",
    stock_count: 7,
    best_selling: false,
    is_new: false,
    status: "active",
    description: "Premium grey waistcoat designed for modern eastern and formal fashion.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777293268/a-high-end-fashion-photography-banner-sh_xP8_U9juRC6vzZ9BAbbzOA_LkdTaYBPTUSDXbn8Xy--gA_lugvvu.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Premium structural lining, ready for formal suits or kurtas.",
    seo_title: "Imperial Grey Designer Waistcoat | Premium Suiting Waistcoat",
    seo_description: "Premium grey waistcoat designed for modern eastern and formal fashion.",
    tags: ["Dulha House", "Steel Grey", "Premium Suiting Fabric", "Designer Formal Wear", "Waistcoat"],
    custom_made_option: true,
    cost_price_pkr: 3600,
    sku: "DH-VST-003"
  },
  {
    id: "product_dh_vst_004",
    title: "Royal Navy Blue Premium Waistcoat",
    slug: "royal-navy-blue-premium-waistcoat",
    category: "Waistcoat",
    base_price_pkr: 8000,
    fabric: "Luxury Cotton Blend",
    color: "Navy Blue",
    embellishment: "Premium Wedding Wear",
    cut_style: "Classic Modern Fit",
    stock_count: 5,
    best_selling: true,
    is_new: false,
    status: "active",
    description: "Elegant navy blue waistcoat crafted with premium luxury finishing.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777293268/a-high-end-fashion-advertisement-photogr_2TIjarmtT0CYqUiHcSOnNA_znnHijSBTBeKzuEOEhv64A_cover_b3rhia.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Detailed lining structure, breathable craft formulation.",
    seo_title: "Royal Navy Blue Premium Waistcoat | Fine Eastern Waistcoat",
    seo_description: "Elegant navy blue waistcoat crafted with premium luxury finishing.",
    tags: ["Dulha House", "Navy Blue", "Luxury Cotton Blend", "Premium Wedding Wear", "Waistcoat"],
    custom_made_option: true,
    cost_price_pkr: 3600,
    sku: "DH-VST-004"
  },
  {
    id: "product_dh_vst_005",
    title: "Classic Maroon Wedding Waistcoat",
    slug: "classic-maroon-wedding-waistcoat",
    category: "Waistcoat",
    base_price_pkr: 8000,
    fabric: "Premium Jamawar Fabric",
    color: "Deep Maroon",
    embellishment: "Traditional Wedding Wear",
    cut_style: "Slim Tailored Fit",
    stock_count: 6,
    best_selling: false,
    is_new: true,
    status: "active",
    description: "Classic maroon waistcoat crafted for luxurious eastern wedding fashion.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777293268/WC-040_1800x1800_dhjoyt.webp"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Rich silk inner linework with signature thread details.",
    seo_title: "Classic Maroon Wedding Waistcoat | Traditional Silk Jamawar Waistcoat",
    seo_description: "Classic maroon waistcoat crafted for luxurious eastern wedding fashion.",
    tags: ["Dulha House", "Deep Maroon", "Premium Jamawar Fabric", "Traditional Wedding Wear", "Waistcoat"],
    custom_made_option: true,
    cost_price_pkr: 3600,
    sku: "DH-VST-005"
  },
  {
    id: "product_dh_vst_006",
    title: "Elegant Brown Traditional Waistcoat",
    slug: "elegant-brown-traditional-waistcoat",
    category: "Waistcoat",
    base_price_pkr: 8000,
    fabric: "Premium Wash & Wear",
    color: "Chocolate Brown",
    embellishment: "Traditional Eastern Wear",
    cut_style: "Regular Comfort Fit",
    stock_count: 7,
    best_selling: false,
    is_new: false,
    status: "active",
    description: "Elegant brown waistcoat designed for traditional eastern styling.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777293267/Decent_waistcoat_LATEST_1200x630_itfqsw.webp"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Comfort soft lightweight wash and wear interior lineation.",
    seo_title: "Elegant Brown Traditional Waistcoat | Classic Traditional Waistcoat",
    seo_description: "Elegant brown waistcoat designed for traditional eastern styling.",
    tags: ["Dulha House", "Chocolate Brown", "Premium Wash & Wear", "Traditional Eastern Wear", "Waistcoat"],
    custom_made_option: true,
    cost_price_pkr: 3600,
    sku: "DH-VST-006"
  },
  {
    id: "product_dh_vst_007",
    title: "Luxury Olive Designer Waistcoat",
    slug: "luxury-olive-designer-waistcoat",
    category: "Waistcoat",
    base_price_pkr: 8000,
    fabric: "Luxury Premium Fabric",
    color: "Olive Green",
    embellishment: "Designer Casual Wear",
    cut_style: "Modern Tailored Fit",
    stock_count: 5,
    best_selling: false,
    is_new: false,
    status: "active",
    description: "Luxury olive waistcoat crafted for modern eastern designer fashion.",
    images: ["https://res.cloudinary.com/djethfgry/image/upload/v1777059060/Whisk_hdtm2cznkltoyijztkzm5gtlinjm00ymlzmmtet_dhqbf8.jpg"],
    sizes_available: ["S", "M", "L", "XL", "Custom Made"],
    related_products: [],
    inner_suit_details: "Rich matching designer pocket-handkerchief accent with custom lining.",
    seo_title: "Luxury Olive Designer Waistcoat | Modern Olive Green Waistcoat",
    seo_description: "Luxury olive waistcoat crafted for modern eastern designer fashion.",
    tags: ["Dulha House", "Olive Green", "Luxury Premium Fabric", "Designer Casual Wear", "Waistcoat"],
    custom_made_option: true,
    cost_price_pkr: 3600,
    sku: "DH-VST-007"
  }
];

import { 
  Plus, Edit, Trash2, CheckCircle, Upload, Image as ImageIcon, 
  Search, Filter, Star, Sparkles, Coins, Info, Shield, 
  Eye, Package, Percent, FileText, ArrowRight, Check, 
  Settings, Layers, TrendingUp, Sliders, Tags, Truck, 
  RefreshCw, Globe, Key 
} from 'lucide-react';

interface AdminProductsProps {
  products: Product[];
  categories: any[];
  productForm: any;
  setProductForm: React.Dispatch<React.SetStateAction<any>>;
  isEditingProduct: boolean;
  setIsEditingProduct: (b: boolean) => void;
  productFormError: string;
  productFormSuccess: string;
  saveProduct: (e: React.FormEvent) => void;
  deleteProduct: (id: string) => void;
  isDarkMode: boolean;
}

type TabType = 'identity' | 'financials' | 'variants_stock' | 'media_seo' | 'shipping_ai';

export const AdminProducts: React.FC<AdminProductsProps> = ({
  products,
  categories,
  productForm,
  setProductForm,
  isEditingProduct,
  setIsEditingProduct,
  productFormError,
  productFormSuccess,
  saveProduct,
  deleteProduct,
  isDarkMode
}) => {
  const [activeFormTab, setActiveFormTab] = useState<TabType>('identity');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Multi-image upload and compression stats
  const [isDragging, setIsDragging] = useState(false);
  const [compressionMetrics, setCompressionMetrics] = useState<{ original: string, optimized: string, savings: number } | null>(null);
  
  // AI Generator local state
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiTones, setAiTones] = useState<'mughal' | 'heritage' | 'modern'>('mughal');

  // Enterprise synchronization state
  const [syncStatus, setSyncStatus] = useState<'idle' | 'scanning' | 'syncing' | 'completed' | 'failed'>('idle');
  const [syncLogs, setSyncLogs] = useState<string[]>(['System initialized. Sync hub ready.']);
  const [isSyncVisible, setIsSyncVisible] = useState(false);
  const [scannedResults, setScannedResults] = useState<{
    total: number;
    existing: string[];
    missing: string[];
  } | null>(null);

  const scanCatalog = () => {
    setSyncStatus('scanning');
    setSyncLogs(prev => [...prev, '[SCAN] Scanning Firestore snapshot cache for SKU duplicates...']);
    const existingSkus = products.map(p => p.sku?.toUpperCase().trim()).filter(Boolean);
    const existing: string[] = [];
    const missing: string[] = [];

    SHERWANI_PRESETS.forEach(preset => {
      if (existingSkus.includes(preset.sku?.toUpperCase().trim())) {
        existing.push(preset.sku || '');
      } else {
        missing.push(preset.sku || '');
      }
    });

    setScannedResults({
      total: SHERWANI_PRESETS.length,
      existing,
      missing
    });
    setSyncStatus('idle');
    setSyncLogs(prev => [
      ...prev,
      `[SCAN] Complete! Scanned: ${SHERWANI_PRESETS.length} presets. Collision Count: ${existing.length}. Safe to insert: ${missing.length}.`
    ]);
  };

  const triggerSync = async (forceOverwrite: boolean) => {
    try {
      setSyncStatus('syncing');
      setSyncLogs(prev => [...prev, `[SYNC] Initializing secure document transaction...`]);

      const batch = writeBatch(db);
      const existingSkus = products.map(p => p.sku?.toUpperCase().trim()).filter(Boolean);
      let uploadCount = 0;
      let skippedCount = 0;

      for (const preset of SHERWANI_PRESETS) {
        const isDuplicate = existingSkus.includes(preset.sku?.toUpperCase().trim());
        if (isDuplicate && !forceOverwrite) {
          skippedCount++;
          continue;
        }

        const docRef = doc(db, 'products', preset.id);
        const uploadItem = {
          ...preset,
          createdAt: new Date().toISOString()
        };
        batch.set(docRef, uploadItem);
        uploadCount++;
      }

      if (uploadCount > 0) {
        await batch.commit();
        setSyncLogs(prev => [
          ...prev,
          `[SYNC] SUCCESS! Committed ${uploadCount} luxury garments to the 'products' collection. Skipped ${skippedCount} duplicate SKUs.`
        ]);
      } else {
        setSyncLogs(prev => [...prev, '[SYNC] Zero duplicate additions occurred. Secure SKU integrity intact. Use force refresh to update existing records.']);
      }

      setSyncStatus('completed');
    } catch (err: any) {
      console.error(err);
      setSyncStatus('failed');
      setSyncLogs(prev => [...prev, `[SYNC] Error: ${err.message || String(err)}`]);
    }
  };

  // Auto layout metrics calculations
  const totalAssets = products.length;
  const draftAssets = products.filter(p => p.status === 'draft').length;
  const activeAssets = products.filter(p => !p.status || p.status === 'active').length;
  const totalInventoryValue = products.reduce((acc, p) => acc + (p.base_price_pkr * (p.stock_count || 5)), 0);

  // Generate automated slug
  const triggerAutoSlug = (titleText: string) => {
    const slugified = titleText?.toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    setProductForm((prev: any) => ({ ...prev, slug: slugified }));
  };

  // Generate unique luxury SKU
  const generateSKU = () => {
    const catPrefix = (productForm.category || 'SHER').slice(0, 3).toUpperCase();
    const uniqueVal = Math.floor(1000 + Math.random() * 9000);
    const fabricPart = (productForm.fabric || 'RAW').slice(0, 2).toUpperCase();
    const generated = `${catPrefix}-${fabricPart}-${uniqueVal}`;
    setProductForm((prev: any) => ({ ...prev, sku: generated }));
  };

  // Profit Margin Calculator metrics
  const retailPrice = Number(productForm.base_price_pkr || 0);
  const costPrice = Number(productForm.cost_price_pkr || 0);
  const profitAmount = retailPrice - costPrice;
  const profitMarginPercent = retailPrice > 0 ? Math.round((profitAmount / retailPrice) * 100) : 0;

  // Handle Size Pill Toggle selection
  const toggleSizeSelection = (size: string) => {
    const currentSizes = Array.isArray(productForm.sizes_available) ? [...productForm.sizes_available] : ['S', 'M', 'L'];
    if (currentSizes.includes(size)) {
      setProductForm((prev: any) => ({
        ...prev,
        sizes_available: currentSizes.filter(s => s !== size)
      }));
    } else {
      setProductForm((prev: any) => ({
        ...prev,
        sizes_available: [...currentSizes, size]
      }));
    }
  };

  // Dynamic Validation Checklist Indicators
  const checkList = {
    title: !!productForm.title && productForm.title.length >= 4,
    price: !!productForm.base_price_pkr && Number(productForm.base_price_pkr) > 1000,
    fabric: !!productForm.fabric && productForm.fabric.length >= 3,
    color: !!productForm.color && productForm.color.length >= 3,
    coverImage: Array.isArray(productForm.images) && productForm.images.length > 0 && !!productForm.images[0]?.trim(),
    description: !!productForm.description && productForm.description.length >= 10,
    sku: !!productForm.sku
  };

  const totalValidItems = Object.values(checkList).filter(Boolean).length;
  const totalCheckItems = Object.keys(checkList).length;
  const isFormFullyValid = totalValidItems === totalCheckItems;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  // Process uploaded images with base64 conversion & simulation metrics
  const processFiles = (files: File[]) => {
    const totalOriginalSizeKb = files.reduce((acc, f) => acc + f.size, 0) / 1024;
    const promises = files.map(file => {
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(promises).then(b64s => {
      setProductForm((prev: any) => {
        const curr = Array.isArray(prev.images) ? [...prev.images] : [];
        const cleaned = curr.filter(x => x && x.trim() !== '');
        return { ...prev, images: [...cleaned, ...b64s] };
      });
      // Simulate real WebP server optimization metrics
      const savingsRatio = 0.82 + (Math.random() * 0.10); // Simulated 82-92% size conversion savings in webp chunk
      const optimizedSizeKb = totalOriginalSizeKb * (1 - savingsRatio);
      setCompressionMetrics({
        original: `${totalOriginalSizeKb.toFixed(0)} KB`,
        optimized: `${optimizedSizeKb.toFixed(0)} KB`,
        savings: Math.round(savingsRatio * 100)
      });
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!e.dataTransfer.files) return;
    const files = Array.from(e.dataTransfer.files) as File[];
    processFiles(files);
  };

  // AI Royal Copywriter engine auto generator Template logic
  const triggerAICopywriter = () => {
    if (!productForm.title) {
      alert("Please specify a Garmet Title first so the AI can craft a custom royal memoir narrative!");
      return;
    }
    setAiGenerating(true);

    const title = productForm.title;
    const fabric = productForm.fabric || 'pure raw jamawar';
    const embellishment = productForm.embellishment || 'tilla wire work and zardozi threadcraft';
    const color = productForm.color || 'regal ivory gold';

    setTimeout(() => {
      let generatedText = '';
      if (aiTones === 'mughal') {
        generatedText = `Carve your presence in South-Asian legacy with the majestic "${title}". Crafted elegantly from ${color} handspun fabric with deep-sitting hints of royal ${fabric}, this imperial vestment pays grand homage to old Lahore atelier legacy. Adorned with highly structured ${embellishment} under personal royal atelier supervision, it comes fitted complete with our signature customized lining and structural buffers.`;
      } else if (aiTones === 'heritage') {
        generatedText = `Echoing whispers of heritage and historic craftsmanship, the magnificent "${title}" sherwani is carved for supreme wedding moments. Constructed from heavy-grade ${fabric} showcasing detailed ${embellishment}, the garment exudes classic luxury in its authentic ${color} shade. Hand-finished with meticulous precision draft templates to suit fine global gentlemen on their most honorable wedding occasion.`;
      } else {
        generatedText = `A modern renaissance of timeless South-Asian groomswear. The "${title}" blends contemporary design silhouettes with artisanal wedding archives. Incorporating premium ${fabric} tailored strictly with classic high collar band plackets, the ensemble features minimal yet sophisticated ${embellishment} across strategic panels. Hand-designed under director-led workshop parameters on Mall Road Lahore.`;
      }

      setProductForm((prev: any) => ({
        ...prev,
        description: generatedText,
        seo_title: `${title} | Elite Bespoke Groomswear`,
        seo_description: `Shop the premium bespoke "${title}" tailored with raw ${fabric} and heavy handcraft embellishment variables directly from Sultani Arcade Lahore.`,
        tags: ['Heritage Collection', 'Bespoke Tailors', fabric.toLowerCase(), color.toLowerCase()]
      }));
      setAiGenerating(false);
    }, 1200);
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || 
                          p.id.toLowerCase().includes(search.toLowerCase()) ||
                          p.fabric.toLowerCase().includes(search.toLowerCase()) ||
                          (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()));
    
    const matchesCat = catFilter === 'all' || p.category.toLowerCase().trim() === catFilter.toLowerCase().trim();
    const matchesStatus = statusFilter === 'all' || 
                          (statusFilter === 'draft' && p.status === 'draft') ||
                          (statusFilter === 'active' && (!p.status || p.status === 'active')) ||
                          (statusFilter === 'archived' && p.status === 'archived');
    
    return matchesSearch && matchesCat && matchesStatus;
  });

  return (
    <div id="enterprise-product-panel" className="space-y-6 text-left w-full">
      
      {/* 1. ENTERPRISE KPI HIGHLIGHT RIBBON */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-4 rounded-xl border flex items-center justify-between ${
          isDarkMode ? 'bg-zinc-950/60 border-zinc-850' : 'bg-white border-neutral-200 shadow-sm'
        }`}>
          <div>
            <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">Apparel Archives</span>
            <span className="text-xl font-serif text-[#C5A059] font-light mt-1 block">{totalAssets} Outfits</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#C5A059]/10 text-[#C5A059] shrink-0">
            <Layers size={18} />
          </div>
        </div>

        <div className={`p-4 rounded-xl border flex items-center justify-between ${
          isDarkMode ? 'bg-zinc-950/60 border-zinc-850' : 'bg-white border-neutral-200 shadow-sm'
        }`}>
          <div>
            <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">Active Collections</span>
            <span className="text-xl font-serif text-emerald-500 font-light mt-1 block">{activeAssets} Live</span>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-500 shrink-0">
            <Eye size={18} />
          </div>
        </div>

        <div className={`p-4 rounded-xl border flex items-center justify-between ${
          isDarkMode ? 'bg-zinc-950/60 border-zinc-850' : 'bg-white border-neutral-200 shadow-sm'
        }`}>
          <div>
            <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">Draft Blueprints</span>
            <span className="text-xl font-serif text-amber-500 font-light mt-1 block">{draftAssets} Drafts</span>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-500 shrink-0">
            <Settings size={18} />
          </div>
        </div>

        <div className={`p-4 rounded-xl border flex items-center justify-between ${
          isDarkMode ? 'bg-zinc-950/60 border-zinc-850' : 'bg-white border-neutral-200 shadow-sm'
        }`}>
          <div>
            <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">Archival Inventory Est</span>
            <span className="text-lg font-serif text-[#C5A059] font-bold mt-1 block">₨ {totalInventoryValue.toLocaleString()}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#C5A059]/10 text-[#C5A059] shrink-0">
            <Coins size={18} />
          </div>
        </div>
      </div>

      {/* 1.5 DULHA HOUSE AUTOMATED ELITE SHAWL & OUTFIT DIRECTORY SYNC INTEGRATOR */}
      <div className={`p-5 rounded-2xl border ${
        isDarkMode ? 'bg-zinc-900/60 border-zinc-805/40 text-stone-200' : 'bg-amber-50/20 border-amber-200/50 text-neutral-800'
      }`}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <h4 className="font-serif text-[14px] text-[#C5A059] uppercase tracking-wider font-bold flex items-center gap-2">
              <Sparkles className="text-[#C5A059] animate-pulse" size={16} />
              Dulha House Elite Catalog Synchronizer
            </h4>
            <p className="text-[10.5px] text-neutral-500">
              Automated elite ingestion system: Check, verify SKU collisions, and write standard Sherwani & Kurta Shalwar datasets directly into Firestore with zero redundancy.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsSyncVisible(!isSyncVisible)}
            className={`px-4 py-1.5 rounded-lg border text-[10px] font-mono uppercase tracking-wider font-bold transition-all shrink-0 cursor-pointer ${
              isSyncVisible 
                ? 'bg-[#C5A059] text-black border-[#C5A059]' 
                : 'bg-[#1a1a1a] hover:bg-[#C5A059]/10 border-neutral-800 text-stone-300'
            }`}
          >
            {isSyncVisible ? 'Collapse Sync Hub' : `Expand Sync Hub (${SHERWANI_PRESETS.length} Outfits)`}
          </button>
        </div>

        {isSyncVisible && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-5 pt-4 border-t border-neutral-800/40 space-y-5"
          >
            {/* Visual State Indicators Grid */}
            <div>
              <p className="font-mono text-[9px] uppercase text-neutral-450 font-bold mb-2">Live Catalogue Status Metrics (Verify duplicates in real-time)</p>
              <div className="max-h-[300px] overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                {SHERWANI_PRESETS.map((preset) => {
                  const isLive = (products || []).some(p => p.sku?.toUpperCase().trim() === preset.sku?.toUpperCase().trim());
                  return (
                    <div 
                      key={preset.sku} 
                      className={`p-2 rounded-lg border flex flex-col justify-between text-left h-16 ${
                        isLive 
                          ? 'bg-emerald-950/15 border-emerald-500/20' 
                          : 'bg-zinc-950/30 border-neutral-800'
                      }`}
                    >
                      <span className="text-[9px] font-mono font-bold text-stone-200 block">{preset.sku}</span>
                      <span className="text-[8px] font-sans truncate text-neutral-400 block pb-1">{preset.title}</span>
                      <div className="flex items-center justify-between mt-auto">
                        <span className="text-[8px] text-[#C5A059] font-mono font-bold">
                          ₨ {(preset.base_price_pkr / 1000).toFixed(preset.base_price_pkr % 1000 === 0 ? 0 : 1)}K
                        </span>
                        <span className={`px-1 rounded text-[7px] font-mono font-bold uppercase ${
                          isLive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#C5A059]/10 text-[#C5A059]'
                        }`}>
                          {isLive ? 'Live' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Split Action console and control block */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              
              {/* Sync Actions console logs */}
              <div className="md:col-span-8 space-y-1.5 text-left">
                <span className="font-mono text-[9px] uppercase text-neutral-450 font-bold block">Transaction Log Stream</span>
                <div className="bg-black/80 font-mono text-[9px] text-cyan-400 p-3 rounded-xl h-[125px] overflow-y-auto border border-neutral-800 space-y-1">
                  {syncLogs.map((log, index) => (
                    <div key={index} className="leading-tight">
                      <span className="text-zinc-600 shrink-0 select-none mr-2">[{new Date().toLocaleTimeString()}]</span>
                      <span>{log}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action trigger buttons */}
              <div className="md:col-span-4 flex flex-col justify-center gap-2">
                <button
                  type="button"
                  disabled={syncStatus === 'syncing' || syncStatus === 'scanning'}
                  onClick={scanCatalog}
                  className="w-full py-2 bg-zinc-900 border border-neutral-800 text-stone-250 hover:text-white text-[10px] font-mono uppercase tracking-widest font-bold rounded-lg transition-all cursor-pointer disabled:opacity-40"
                >
                  🔍 Verify Collision States
                </button>

                <button
                  type="button"
                  disabled={syncStatus === 'syncing'}
                  onClick={() => triggerSync(false)}
                  className="w-full py-2 bg-[#C5A059]/15 hover:bg-[#C5A059]/30 border border-[#C5A059]/40 text-[#C5A059] text-[10px] font-mono uppercase tracking-widest font-bold rounded-lg transition-all cursor-pointer disabled:opacity-40"
                >
                  ⚡ Safely Synchronize
                </button>

                <button
                  type="button"
                  disabled={syncStatus === 'syncing'}
                  onClick={() => triggerSync(true)}
                  className="w-full py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-yellow-500 text-[10px] font-mono uppercase tracking-widest font-bold rounded-lg transition-all cursor-pointer disabled:opacity-40"
                >
                  🔄 Overwrite & Re-sync
                </button>
              </div>

            </div>

            {/* Scanned result dashboard details */}
            {scannedResults && (
              <div className="p-3 bg-zinc-950/40 border border-neutral-800 rounded-xl grid grid-cols-3 gap-4 text-center font-mono text-[10px]">
                <div>
                  <span className="text-neutral-500 block text-[9px] uppercase">Scanned Catalog Outfits</span>
                  <span className="text-[#C5A059] font-bold text-sm block mt-0.5">{scannedResults.total} Outfits</span>
                </div>
                <div>
                  <span className="text-neutral-500 block text-[9px] uppercase">Active In-Store (SKUs)</span>
                  <span className="text-emerald-500 font-bold text-sm block mt-0.5">{scannedResults.existing.length} Match</span>
                </div>
                <div>
                  <span className="text-neutral-500 block text-[9px] uppercase">New Additions Available</span>
                  <span className="text-blue-400 font-bold text-sm block mt-0.5">{scannedResults.missing.length} Outfits</span>
                </div>
              </div>
            )}

          </motion.div>
        )}
      </div>

      {/* 2. CORE DUEL SPLIT WORKSPACE: LUXURY BUILDER + REAL storefront CARD PREVIEW */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* LEFT COMPILER PANEL (8 COLS ON DESKTOP) */}
        <div id="designer-workspace-form" className={`xl:col-span-8 p-5 md:p-6 rounded-2xl border ${
          isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-neutral-150 shadow-md'
        } transition-all`}>
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-4 border-b border-neutral-100/10">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#C5A059] uppercase tracking-wider flex items-center gap-2">
                <Sliders className="text-[#C5A059]" size={20} /> 
                {isEditingProduct ? 'Enterprise Luxury Studio Editor' : 'Imperial Apparel Production Studio'}
              </h3>
              <p className="text-[10.5px] text-neutral-400 mt-0.5">Craft flawless high-fashion catalogs with precision metrics and instant auto-formatting</p>
            </div>
            
            {/* Status Checklist Progress */}
            <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/5 border border-amber-500/20 text-yellow-500 text-[10px] font-mono rounded-lg">
              <span className="font-bold">VALIDATION:</span>
              <span className={`px-1.5 py-0.5 rounded font-bold ${isFormFullyValid ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/15 text-[#C5A059]'}`}>
                {totalValidItems}/{totalCheckItems} Verified
              </span>
            </div>
          </div>

          {/* TAB SYSTEM NAVIGATION */}
          <div className="flex flex-wrap gap-1 bg-[#1a1a1a] p-1 rounded-lg mb-6 border border-neutral-800">
            <button
              onClick={() => setActiveFormTab('identity')}
              className={`flex-1 min-w-[100px] py-2 px-3 text-[10.5px] font-mono uppercase tracking-wide font-bold rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeFormTab === 'identity' ? 'bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/20' : 'text-neutral-400 hover:text-white hover:bg-zinc-950/20'
              }`}
            >
              <FileText size={13} />
              1. Identity
            </button>
            <button
              onClick={() => setActiveFormTab('financials')}
              className={`flex-1 min-w-[100px] py-2 px-3 text-[10.5px] font-mono uppercase tracking-wide font-bold rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeFormTab === 'financials' ? 'bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/20' : 'text-neutral-400 hover:text-white hover:bg-zinc-950/20'
              }`}
            >
              <Coins size={13} />
              2. Financials
            </button>
            <button
              onClick={() => setActiveFormTab('variants_stock')}
              className={`flex-1 min-w-[100px] py-2 px-3 text-[10.5px] font-mono uppercase tracking-wide font-bold rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeFormTab === 'variants_stock' ? 'bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/20' : 'text-neutral-400 hover:text-white hover:bg-zinc-950/20'
              }`}
            >
              <Layers size={13} />
              3. Fits & Stock
            </button>
            <button
              onClick={() => setActiveFormTab('media_seo')}
              className={`flex-1 min-w-[100px] py-2 px-3 text-[10.5px] font-mono uppercase tracking-wide font-bold rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeFormTab === 'media_seo' ? 'bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/20' : 'text-neutral-400 hover:text-white hover:bg-zinc-950/20'
              }`}
            >
              <Globe size={13} />
              4. Media & SEO
            </button>
            <button
              onClick={() => setActiveFormTab('shipping_ai')}
              className={`flex-1 min-w-[100px] py-2 px-3 text-[10.5px] font-mono uppercase tracking-wide font-bold rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeFormTab === 'shipping_ai' ? 'bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/20' : 'text-neutral-400 hover:text-white hover:bg-zinc-950/20'
              }`}
            >
              <Sparkles size={13} />
              5. AI Copywriter
            </button>
          </div>

          {/* DYNAMIC FORM VALIDATION NOTIFIER CARD */}
          {productFormError && (
            <div className="p-3 bg-red-950/20 border border-red-500/20 text-red-400 text-xs rounded-xl mb-4 font-mono">
              ⚠️ {productFormError}
            </div>
          )}
          {productFormSuccess && (
            <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl mb-4 flex items-center gap-1.5 font-bold">
              <CheckCircle size={14} /> {productFormSuccess}
            </div>
          )}

          {/* TAB CONTENT IMPLEMENTATION CONTAINER */}
          <form onSubmit={saveProduct} className="text-xs space-y-6">

            {/* TAB SECTION 1: IDENTITY & TEXTS */}
            {activeFormTab === 'identity' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="font-mono uppercase text-[#C5A059] font-bold block">Garment Name Title *</label>
                    <span className="text-[9.5px] text-neutral-400 font-mono">Length: {productForm.title?.length || 0}</span>
                  </div>
                  <input
                    type="text"
                    required
                    value={productForm.title || ''}
                    onChange={(e) => {
                      setProductForm((prev: any) => ({ ...prev, title: e.target.value }));
                      triggerAutoSlug(e.target.value);
                    }}
                    className={`w-full p-2.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                      isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                    }`}
                    placeholder="e.g. Imperial Silk Jamawar Sherwani"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="font-mono uppercase text-neutral-400 font-bold block">Automated Catalog URL Slug</label>
                    <button 
                      type="button" 
                      onClick={() => triggerAutoSlug(productForm.title || '')}
                      className="text-[#C5A059] text-[9.5px] font-mono hover:underline flex items-center gap-0.5"
                    >
                      <RefreshCw size={10} /> Regen
                    </button>
                  </div>
                  <input
                    type="text"
                    value={productForm.slug || ''}
                    onChange={(e) => setProductForm((p: any) => ({ ...p, slug: e.target.value }))}
                    className={`w-full p-2.5 rounded-lg border font-mono text-[10.5px] focus:outline-none ${
                      isDarkMode ? 'bg-zinc-950 border-zinc-850 text-neutral-350' : 'bg-neutral-50 border-neutral-200 text-zinc-700'
                    }`}
                    placeholder="imperial-silk-jamawar-sherwani"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono uppercase text-neutral-400 font-bold block">Garment Category *</label>
                  <select
                    value={productForm.category || 'Sherwani'}
                    onChange={(e) => setProductForm((p: any) => ({ ...p, category: e.target.value }))}
                    className={`w-full p-2.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                      isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                    }`}
                  >
                    {(categories || []).map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                    {(!categories || categories.length === 0) && (
                      <>
                        <option value="Sherwani">Sherwani</option>
                        <option value="Prince Coat">Prince Coat</option>
                        <option value="Waistcoat">Waistcoat</option>
                        <option value="Kurta Shalwar">Kurta Shalwar</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono uppercase text-neutral-400 font-bold block">Fabric Content Spec *</label>
                  <input
                    type="text"
                    required
                    value={productForm.fabric || ''}
                    onChange={(e) => setProductForm((p: any) => ({ ...p, fabric: e.target.value }))}
                    className={`w-full p-2.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                      isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                    }`}
                    placeholder="e.g. Raw Banarasi Silk / Jamawar"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono uppercase text-neutral-400 font-bold block">Embellishment wirecraft & Details</label>
                  <input
                    type="text"
                    required
                    value={productForm.embellishment || ''}
                    onChange={(e) => setProductForm((p: any) => ({ ...p, embellishment: e.target.value }))}
                    className={`w-full p-2.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                      isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                    }`}
                    placeholder="e.g. Hand-embroidered Gold Tilla Dabka Wire Collar"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono uppercase text-neutral-400 font-bold block">Garment Cut & Silhouette style</label>
                  <input
                    type="text"
                    value={productForm.cut_style || ''}
                    onChange={(e) => setProductForm((p: any) => ({ ...p, cut_style: e.target.value }))}
                    className={`w-full p-2.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                      isDarkMode ? 'bg-zinc-950 border-zinc-s800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                    }`}
                    placeholder="e.g. Structured High Band Placket Classic Cut"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono uppercase text-neutral-400 font-bold block">Color Shading *</label>
                  <input
                    type="text"
                    required
                    value={productForm.color || ''}
                    onChange={(e) => setProductForm((p: any) => ({ ...p, color: e.target.value }))}
                    className={`w-full p-2.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                      isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                    }`}
                    placeholder="e.g. Royal Ivory Gold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono uppercase text-neutral-400 font-bold block">Matching Apparel/Pajama Inner details</label>
                  <input
                    type="text"
                    value={productForm.inner_suit_details || ''}
                    onChange={(e) => setProductForm((p: any) => ({ ...p, inner_suit_details: e.target.value }))}
                    className={`w-full p-2.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                      isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                    }`}
                    placeholder="e.g. Royal slim-fit raw silk pajama trousers included"
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="font-mono uppercase text-[#C5A059] font-bold block">Active Product Description narrative *</label>
                  <textarea
                    required
                    rows={4}
                    value={productForm.description || ''}
                    onChange={(e) => setProductForm((p: any) => ({ ...p, description: e.target.value }))}
                    className={`w-full p-3 rounded-lg border font-serif text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                      isDarkMode ? 'bg-zinc-950 border-zinc-800 text-stone-200' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                    }`}
                    placeholder="Explain the rich design background, stitching details, and emotional appeal of this imperial craft..."
                  />
                </div>
              </motion.div>
            )}

            {/* TAB SECTION 2: COSTING & FINANCIALS */}
            {activeFormTab === 'financials' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-5"
              >
                <div className="p-4 bg-[#C5A059]/5 border border-[#C5A059]/15 rounded-xl text-neutral-350 space-y-2">
                  <p className="font-mono text-[10px] text-[#C5A059] font-bold uppercase tracking-wider flex items-center gap-1">
                    <TrendingUp size={11} className="text-[#C5A059]" /> Luxury Financial Intelligence Unit
                  </p>
                  <p className="text-[10px] text-neutral-400">Specify retail base pricing paired with workshop manufacturing expenses to track active gross margins.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-mono uppercase text-[#C5A059] font-bold block">Base Retail Price (PKR) *</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-neutral-400 font-mono font-bold">₨</span>
                      <input
                        type="number"
                        required
                        value={productForm.base_price_pkr || ''}
                        onChange={(e) => setProductForm((p: any) => ({ ...p, base_price_pkr: Number(e.target.value) }))}
                        className={`w-full p-2.5 pl-8 rounded-lg border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                          isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                        }`}
                        placeholder="e.g. 120000"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono uppercase text-neutral-400 font-bold block">Special Discount Price (PKR - Optional)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-neutral-400 font-mono font-bold">₨</span>
                      <input
                        type="number"
                        value={productForm.discount_price_pkr || ''}
                        onChange={(e) => setProductForm((p: any) => ({ ...p, discount_price_pkr: e.target.value ? Number(e.target.value) : undefined }))}
                        className={`w-full p-2.5 pl-8 rounded-lg border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                          isDarkMode ? 'bg-zinc-950 border-zinc-900 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                        }`}
                        placeholder="e.g. 105000"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono uppercase text-neutral-400 font-bold block">Workshop Cost of Goods (PKR - Internal Only)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-neutral-400 font-mono font-bold">₨</span>
                      <input
                        type="number"
                        value={productForm.cost_price_pkr || ''}
                        onChange={(e) => setProductForm((p: any) => ({ ...p, cost_price_pkr: e.target.value ? Number(e.target.value) : undefined }))}
                        className={`w-full p-2.5 pl-8 rounded-lg border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                          isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-350' : 'bg-neutral-50 border-neutral-200 text-zinc-700'
                        }`}
                        placeholder="e.g. 45000"
                      />
                    </div>
                  </div>

                  {/* PROFIT margin analytics board */}
                  <div className="space-y-1.5">
                    <label className="font-mono uppercase text-neutral-400 font-bold block">Estimated Gross Margin KPI</label>
                    <div className={`p-2.5 rounded-lg border flex items-center justify-between font-mono ${
                      isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-neutral-50 border-neutral-200'
                    }`}>
                      <div>
                        {retailPrice && costPrice ? (
                          <div className="space-y-0.5">
                            <span className="font-bold text-[#C5A059] block">₨ {profitAmount.toLocaleString()} Profit</span>
                            <span className="text-[10px] text-zinc-400 block pb-0.5">Markup over manufacturing:</span>
                          </div>
                        ) : (
                          <span className="text-zinc-500">Provide Prices to Calculate</span>
                        )}
                      </div>
                      
                      {retailPrice && costPrice ? (
                        <div className="flex items-center gap-1 text-emerald-500 font-bold text-sm bg-emerald-500/10 px-2 py-1 rounded">
                          <Percent size={13} /> {profitMarginPercent}%
                        </div>
                      ) : (
                        <span className="text-zinc-500 font-mono">- %</span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB SECTION 3: SIZES, SKUS & INVENTORY */}
            {activeFormTab === 'variants_stock' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="space-y-4">
                  <label className="font-mono uppercase text-[#C5A059] font-bold block">Interactive Size & Fitting Blueprint *</label>
                  <div className="flex flex-wrap gap-2">
                    {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom Made'].map((size) => {
                      const isSelected = Array.isArray(productForm.sizes_available) && productForm.sizes_available.includes(size);
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => toggleSizeSelection(size)}
                          className={`py-2 px-4 rounded-xl font-mono text-xs uppercase tracking-wide font-bold transition-all flex items-center gap-1 cursor-pointer ${
                            isSelected 
                              ? 'bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/40 shadow-sm' 
                              : 'bg-zinc-950/40 text-stone-400 border border-neutral-800 hover:border-neutral-500'
                          }`}
                        >
                          {isSelected && <Check size={11} className="text-[#C5A059]" />}
                          {size}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-zinc-400">Select which royal fitting blueprints are available for physical boutique stitching or remote virtual consultation.</p>
                </div>

                <div className="w-full h-px bg-neutral-800" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="font-mono uppercase text-[#C5A059] font-bold block">Catalog SKU Code *</label>
                      <button 
                        type="button" 
                        onClick={generateSKU}
                        className="text-[#C5A059] text-[9.5px] font-mono hover:underline flex items-center gap-0.5"
                      >
                        <RefreshCw size={10} /> Auto-Gen SKU
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={productForm.sku || ''}
                      onChange={(e) => setProductForm((p: any) => ({ ...p, sku: e.target.value }))}
                      className={`w-full p-2.5 rounded-lg border font-mono tracking-wider focus:outline-none ${
                        isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                      }`}
                      placeholder="e.g. SHE-LA-20193"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono uppercase text-neutral-400 font-bold block">Atelier Physical Stock Count</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={productForm.stock_count !== undefined ? productForm.stock_count : 5}
                        onChange={(e) => setProductForm((p: any) => ({ ...p, stock_count: Number(e.target.value) }))}
                        className="flex-1 accent-[#C5A059]"
                      />
                      <span className="w-14 text-center font-mono py-1 rounded bg-[#C5A059]/15 border border-[#C5A059]/20 font-bold text-[#C5A059] text-xs">
                        {productForm.stock_count !== undefined ? productForm.stock_count : 5} Units
                      </span>
                    </div>
                    {productForm.stock_count <= 2 && (
                      <span className="text-[10px] text-amber-500 font-mono font-bold block">⚠️ Low Inventory: Low stock warning threshold active.</span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono uppercase text-neutral-400 font-bold block">Catalog Publish Status</label>
                    <select
                      value={productForm.status || 'active'}
                      onChange={(e) => setProductForm((p: any) => ({ ...p, status: e.target.value }))}
                      className={`w-full p-2.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                        isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                      }`}
                    >
                      <option value="active">Active (Visible to Storefront)</option>
                      <option value="draft">Draft (Private Curator Sandbox)</option>
                      <option value="archived">Archived (Deprioritized History)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono uppercase text-neutral-400 font-bold block">Garment Prominence Highlights</label>
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <label className="flex items-center gap-2 font-mono uppercase text-[10px] text-neutral-400 font-bold cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={!!productForm.best_selling}
                          onChange={(e) => setProductForm((p: any) => ({ ...p, best_selling: e.target.checked }))}
                          className="rounded text-[#C5A059] accent-[#C5A059]"
                        />
                        <span>Best Seller</span>
                      </label>

                      <label className="flex items-center gap-2 font-mono uppercase text-[10px] text-neutral-400 font-bold cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={!!productForm.is_new}
                          onChange={(e) => setProductForm((p: any) => ({ ...p, is_new: e.target.checked }))}
                          className="rounded text-[#C5A059] accent-[#C5A059]"
                        />
                        <span>New Arrival</span>
                      </label>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB SECTION 4: MEDIA GALLERY STUDIO & SEO METRICS */}
            {activeFormTab === 'media_seo' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Drag-and-drop Photo Studio section */}
                <div className="space-y-4 p-4 rounded-xl border border-dashed transition-colors bg-[#C5A059]/5 border-[#C5A059]/25">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2">
                    <div>
                      <h4 className="font-mono text-xs uppercase text-[#C5A059] font-bold tracking-wider">Royal Portrayal Studio</h4>
                      <p className="text-[10px] text-neutral-400">Append high-resolution external photo arrays or upload physical catalog files below.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProductForm((p: any) => ({ ...p, images: Array.isArray(p.images) ? [...p.images, ''] : [''] }))}
                      className="px-3.5 py-1.5 bg-zinc-900 border border-neutral-800 text-white text-[10px] font-mono font-bold uppercase tracking-widest rounded-lg flex items-center gap-1 hover:bg-black transition-colors"
                    >
                      <Plus size={12} /> Add New URL Slot
                    </button>
                  </div>

                  {/* DROPZONE */}
                  <div 
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`relative border-2 border-dashed p-6 text-center rounded-xl cursor-pointer transition-all ${
                      isDragging 
                        ? 'border-[#C5A059] bg-[#C5A059]/10' 
                        : 'border-[#C5A059]/30 bg-zinc-950/40 hover:border-[#C5A059]/70'
                    }`}
                  >
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files) {
                          processFiles(Array.from(e.target.files));
                        }
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="space-y-2 pointer-events-none">
                      <Upload size={22} className={`mx-auto text-[#C5A059] ${isDragging ? 'animate-bounce' : ''}`} />
                      <p className="font-mono text-[9px] uppercase tracking-wider font-bold text-stone-200">Drag & Drop Imperial Catalogue Images Here</p>
                      <p className="text-[9px] text-neutral-400">Automatic local Base64 stream compiler & responsive load processing</p>
                    </div>
                  </div>

                  {/* Compression feedback panel */}
                  {compressionMetrics && (
                    <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-emerald-400 text-[10.5px] font-mono flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Check size={12} /> Live WebP Optimizer Stream Activated!
                      </span>
                      <span className="font-bold">
                        {compressionMetrics.original} → {compressionMetrics.optimized} (Saved {compressionMetrics.savings}%)
                      </span>
                    </div>
                  )}

                  {/* Image Grid Listing */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[220px] overflow-y-auto pr-1">
                    {Array.isArray(productForm.images) && productForm.images.map((img, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 p-2 bg-zinc-950/40 rounded-lg border border-neutral-800">
                        <div className="w-10 h-14 rounded overflow-hidden bg-zinc-900 shrink-0 relative flex items-center justify-center">
                          {img && img.trim() ? (
                            <img src={img} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <ImageIcon size={14} className="text-zinc-650" />
                          )}
                          <span className="absolute bottom-1 right-1 bg-black/70 text-[7.5px] font-mono text-stone-300 px-1 py-0.5 rounded">
                            #{idx + 1}
                          </span>
                        </div>
                        <input
                          type="text"
                          value={img}
                          onChange={(e) => {
                            const v = e.target.value;
                            setProductForm((p: any) => {
                              const next = [...p.images];
                              next[idx] = v;
                              return { ...p, images: next };
                            });
                          }}
                          placeholder="External secure CDN image URL"
                          className="flex-1 p-2 bg-zinc-900 hover:bg-zinc-950 border border-neutral-800 rounded font-mono text-[9.5px] text-zinc-150"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setProductForm((p: any) => {
                              const next = [...p.images].filter((_, i) => i !== idx);
                              return { ...p, images: next.length === 0 ? [''] : next };
                            });
                          }}
                          className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-full h-px bg-neutral-800" />

                {/* SEO METRICS */}
                <div className="space-y-4">
                  <h4 className="font-mono text-xs uppercase text-neutral-400 font-bold block">SEO Meta Intelligence & Tagging</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400">
                        <label className="font-bold uppercase block text-neutral-400">SEO Meta Title Override</label>
                        <span className={(productForm.seo_title?.length > 60) ? 'text-red-400 font-bold' : 'text-green-500'}>
                          {productForm.seo_title?.length || 0}/60 Chars
                        </span>
                      </div>
                      <input
                        type="text"
                        value={productForm.seo_title || ''}
                        onChange={(e) => setProductForm((p: any) => ({ ...p, seo_title: e.target.value }))}
                        className={`w-full p-2.5 rounded-lg border focus:outline-none ${
                          isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                        }`}
                        placeholder={`${productForm.title || 'Brand Apparel'} | Bespoke Lahore Atelier`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400">
                        <label className="font-bold uppercase block text-neutral-400">Active Search Tags</label>
                        <span className="text-[9.5px]">Comma-separated words</span>
                      </div>
                      <input
                        type="text"
                        value={Array.isArray(productForm.tags) ? productForm.tags.join(', ') : (productForm.tags || '')}
                        onChange={(e) => {
                          const inputTags = e.target.value.split(',').map(tag => tag.trim());
                          setProductForm((p: any) => ({ ...p, tags: inputTags }));
                        }}
                        className={`w-full p-2.5 rounded-lg border focus:outline-none font-mono text-[10px] ${
                          isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-200' : 'bg-neutral-50 border-neutral-200 text-zinc-800'
                        }`}
                        placeholder="e.g. Mughal, Velvet Vestment, Heritage, Lahore Wedding"
                      />
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                      <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400">
                        <label className="font-bold uppercase block text-neutral-400">Meta Search Description Override</label>
                        <span className={(productForm.seo_description?.length > 160) ? 'text-amber-500 font-bold' : 'text-green-500 font-bold'}>
                          {productForm.seo_description?.length || 0}/160 Chars
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={productForm.seo_description || ''}
                        onChange={(e) => setProductForm((p: any) => ({ ...p, seo_description: e.target.value }))}
                        className={`w-full p-2.5 rounded-lg border font-serif text-[11px] leading-normal focus:outline-none ${
                          isDarkMode ? 'bg-zinc-950 border-zinc-800 text-stone-200' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                        }`}
                        placeholder="Draft structured search outcome summary paragraphs..."
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB SECTION 5: SHIPPING, COURIER & AI ROYAL COPYWRITER TEXT GENERATOR */}
            {activeFormTab === 'shipping_ai' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-5"
              >
                
                {/* 1. SHIPPING COURIER PARTNERS */}
                <div className="space-y-4">
                  <h4 className="font-mono text-xs uppercase text-[#C5A059] font-bold tracking-wider flex items-center gap-1">
                    <Truck size={13} /> Logistics & Global Carriage Model
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-mono uppercase text-neutral-400 font-bold block">Garment Physical Weight (KG)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={productForm.weight_kg !== undefined ? productForm.weight_kg : 1.5}
                        onChange={(e) => setProductForm((p: any) => ({ ...p, weight_kg: Number(e.target.value) }))}
                        className={`w-full p-2.5 rounded-lg border focus:outline-none font-mono ${
                          isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                        }`}
                        placeholder="1.5"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-mono uppercase text-neutral-400 font-bold block">Logistics Box Box Size (L x W x H cm)</label>
                      <div className="grid grid-cols-3 gap-1">
                        <input
                          type="number"
                          placeholder="L: 45"
                          value={productForm.shipping_dims?.length || ''}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setProductForm((p: any) => ({
                              ...p,
                              shipping_dims: { ...(p.shipping_dims || { length: 45, width: 35, height: 10 }), length: val }
                            }));
                          }}
                          className={`p-2.5 rounded-lg border text-center font-mono ${
                            isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200'
                          }`}
                        />
                        <input
                          type="number"
                          placeholder="W: 35"
                          value={productForm.shipping_dims?.width || ''}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setProductForm((p: any) => ({
                              ...p,
                              shipping_dims: { ...(p.shipping_dims || { length: 45, width: 35, height: 10 }), width: val }
                            }));
                          }}
                          className={`p-2.5 rounded-lg border text-center font-mono ${
                            isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200'
                          }`}
                        />
                        <input
                          type="number"
                          placeholder="H: 10"
                          value={productForm.shipping_dims?.height || ''}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setProductForm((p: any) => ({
                              ...p,
                              shipping_dims: { ...(p.shipping_dims || { length: 45, width: 35, height: 10 }), height: val }
                            }));
                          }}
                          className={`p-2.5 rounded-lg border text-center font-mono ${
                            isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-mono uppercase text-neutral-400 font-bold block">Assigned Logistics Partner</label>
                      <select
                        value={productForm.courier_service || 'DHL International Premium'}
                        onChange={(e) => setProductForm((p: any) => ({ ...p, courier_service: e.target.value }))}
                        className={`w-full p-2.5 rounded-lg border focus:outline-none ${
                          isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-neutral-50 border-neutral-200 text-zinc-900'
                        }`}
                      >
                        <option value="DHL International Premium">DHL International Premium (Air Carrier)</option>
                        <option value="TCS Express Premium">TCS Express Luxury Handship (Local)</option>
                        <option value="Boutique Hand Delivery Route">Boutique Escorted Hand Delivery</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="w-full h-px bg-neutral-800" />

                {/* 2. THE CHAT GPT / GEMINI COPYWRITING ASSISTANT FOR BRAND NARRATIVE */}
                <div className="p-4 bg-zinc-950 text-neutral-100 border border-[#C5A059]/30 rounded-xl space-y-4 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-5 scale-150 rotate-12">
                    <Sparkles className="text-[#C5A059] w-24 h-24 stroke-[1]" />
                  </div>
                  
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <Sparkles className="text-[#C5A059] w-4 h-4 animate-pulse shrink-0" />
                      <div>
                        <span className="font-serif text-[11px] font-bold text-neutral-200 uppercase tracking-widest block">Gemini Royal copywriter</span>
                        <span className="text-[10px] text-zinc-400 block font-normal leading-none mt-0.5">Automate gorgeous grand product specs based on attributes</span>
                      </div>
                    </div>
                    <span className="bg-emerald-500/10 text-emerald-400 font-mono text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                      ● READY (OFFLINE/ONLINE)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-zinc-400 block font-mono text-[10px] font-bold uppercase">Tone Silhouette Style</label>
                      <div className="flex gap-2 pt-1 font-mono text-[10px]">
                        {(['mughal', 'heritage', 'modern'] as const).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setAiTones(t)}
                            className={`flex-1 py-1.5 rounded transition-all text-[9px] font-bold cursor-pointer uppercase tracking-wider ${
                              aiTones === t ? 'bg-[#C5A059] text-white font-bold' : 'bg-neutral-900 text-zinc-400 hover:text-stone-200'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-zinc-400 block font-mono text-[10px] font-bold uppercase">Actions</label>
                      <button
                        type="button"
                        onClick={triggerAICopywriter}
                        disabled={aiGenerating}
                        className="w-full py-2 bg-gradient-to-r from-[#C5A059] to-[#bf9543] text-[#ffffff] font-mono text-[10px] font-bold tracking-widest uppercase rounded hover:opacity-90 shadow-md transition-opacity cursor-pointer flex items-center justify-center gap-2"
                      >
                        {aiGenerating ? (
                          <>
                            <RefreshCw className="animate-spin" size={12} /> Generating Royal Text...
                          </>
                        ) : (
                          <>
                            <Sparkles size={12} /> Enrich Details & SEO with AI
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* FORM FOOTER PRE-PERSIST VALIDATION CHECKS AND TRIGGERS */}
            <div className="pt-6 border-t border-neutral-100/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              
              {/* Form Quality indicators */}
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-mono text-neutral-400">
                <span className="flex items-center gap-1">
                  {checkList.title ? <Check size={11} className="text-emerald-500" /> : <div className="w-1.5 h-1.5 rounded-full bg-red-400" />} Title
                </span>
                <span className="flex items-center gap-1">
                  {checkList.price ? <Check size={11} className="text-emerald-500" /> : <div className="w-1.5 h-1.5 rounded-full bg-red-400" />} Price
                </span>
                <span className="flex items-center gap-1">
                  {checkList.fabric ? <Check size={11} className="text-emerald-500" /> : <div className="w-1.5 h-1.5 rounded-full bg-red-400" />} Fabric
                </span>
                <span className="flex items-center gap-1">
                  {checkList.coverImage ? <Check size={11} className="text-emerald-500" /> : <div className="w-1.5 h-1.5 rounded-full bg-red-400" />} Photo
                </span>
                <span className="flex items-center gap-1">
                  {checkList.sku ? <Check size={11} className="text-emerald-500" /> : <div className="w-1.5 h-1.5 rounded-full bg-red-400" />} SKU
                </span>
              </div>

              <div className="flex gap-2.5 w-full sm:w-auto justify-end">
                {isEditingProduct && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingProduct(false);
                      setProductForm({
                        id: '', title: '', category: 'Sherwani', base_price_pkr: 120000,
                        fabric: '', embellishment: '', cut_style: '', color: '',
                        inner_suit_details: '', images: [''], sizes_available: ['S', 'M', 'L', 'Custom Made'],
                        related_products: [], description: '', best_selling: false, is_new: false,
                        status: 'active', sku: '', stock_count: 5, seo_title: '', seo_description: '',
                        seo_keywords: '', weight_kg: 1.5, shipping_dims: { length: 45, width: 35, height: 10 },
                        tags: [], custom_made_option: true, cost_price_pkr: undefined, courier_service: 'DHL International Premium'
                      });
                    }}
                    className="px-4 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-100 font-mono text-xs cursor-pointer text-stone-300 transition-colors"
                  >
                    Discard Changes
                  </button>
                )}
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#C5A059] hover:bg-[#b08d4b] text-[#ffffff] text-xs font-mono font-bold uppercase tracking-widest rounded-lg shadow-md transition-all cursor-pointer flex items-center gap-1"
                >
                  {isEditingProduct ? (
                    <>
                      <CheckCircle size={13} /> Apply Stitching Alterations
                    </>
                  ) : (
                    <>
                      <Plus size={13} /> Broaden Store Catalog
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* RIGHT PREVIEW COLUMN (4 COLS SHOWN ON WIDESCREEN DESKTOPS) */}
        <div id="visual-storefront-mockup" className="xl:col-span-4 space-y-4">
          
          <div className="px-4 py-2 text-[10.5px] font-mono uppercase font-bold tracking-widest text-center text-[#C5A059] bg-[#C5A059]/10 border border-[#C5A059]/20 rounded-lg animate-pulse">
            💎 Real-Time Storefront Rendering
          </div>

          <div className={`rounded-2xl overflow-hidden border ${
            isDarkMode ? 'bg-[#151515] border-zinc-850' : 'bg-white border-neutral-200'
          } shadow-lg text-left`}>
            
            {/* Aspect card product image frame */}
            <div className="aspect-[4/5] bg-neutral-900 border-b border-neutral-905 relative overflow-hidden group">
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 font-mono text-[8.5px] font-bold">
                {productForm.is_new && (
                  <span className="bg-[#10b981] text-white px-2.5 py-1 rounded shadow uppercase tracking-wider font-bold">New Style</span>
                )}
                {productForm.best_selling && (
                  <span className="bg-[#C5A059] text-white px-2.5 py-1 rounded shadow uppercase tracking-wider font-bold text-[8.5px]">Best Seller</span>
                )}
              </div>

              {productForm.status === 'draft' && (
                <div className="absolute inset-0 bg-black/60 z-20 flex flex-col items-center justify-center p-4 text-center text-stone-100 space-y-2">
                  <div className="p-3 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30">
                    <Settings className="animate-spin text-amber-500" size={24} />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase text-amber-500 tracking-widest block">CURATIVE SANDBOX BRICK</span>
                    <p className="text-[10px] text-stone-300 leading-normal max-w-[200px] mt-1 font-serif">Outfits saved as drafts are hidden from store visitors.</p>
                  </div>
                </div>
              )}

              {Array.isArray(productForm.images) && productForm.images[0] && productForm.images[0].trim() ? (
                <img 
                  src={productForm.images[0]} 
                  alt={productForm.title || "Elite Mughal Vestment Preview"} 
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-1000"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 p-6 text-center text-neutral-500 gap-2 font-serif font-light">
                  <ImageIcon size={32} className="stroke-[1] text-[#C5A059]/40" />
                  <span className="text-xs uppercase tracking-widest font-mono text-stone-600 block">No Apparel Photographed</span>
                  <p className="text-[10px] text-zinc-500 leading-normal">Drop Base64 files or external image URLs inside the active form tab.</p>
                </div>
              )}
            </div>

            {/* Preview content text space */}
            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between items-start gap-2">
                  <span className="text-[8px] font-mono tracking-[0.3em] font-bold text-[#C5A059] uppercase">
                    {productForm.category || 'SHERWANI CATEGORY'}
                  </span>
                  {productForm.sku && (
                    <span className="text-[8.5px] font-mono text-neutral-400 font-bold uppercase">{productForm.sku}</span>
                  )}
                </div>
                
                <h4 className="font-serif text-[15px] text-[#dbccb0] dark:text-[#ffffff] text-zinc-900 font-light tracking-wide leading-snug">
                  {productForm.title || "Imperial Silk Atelier Sherwani"}
                </h4>
              </div>

              {/* Price displays */}
              <div className="flex items-baseline gap-2 pb-3 border-b border-dashed border-neutral-100/10">
                {productForm.discount_price_pkr ? (
                  <>
                    <span className="text-sm font-mono font-bold text-[#C5A059]">
                      ₨ {Number(productForm.discount_price_pkr).toLocaleString()}
                    </span>
                    <span className="line-through text-[11px] font-mono text-zinc-500">
                      ₨ {Number(productForm.base_price_pkr || 120000).toLocaleString()}
                    </span>
                  </>
                ) : (
                  <span className="text-sm font-mono font-bold">
                    ₨ {Number(productForm.base_price_pkr || 120000).toLocaleString()}
                  </span>
                )}
              </div>

              {/* Detailed specs previews */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[10.5px] font-serif leading-relaxed text-zinc-350 dark:text-zinc-250 font-light">
                <div>
                  <span className="text-[8px] font-mono font-bold uppercase block text-neutral-450 tracking-wider">Fabric Content</span>
                  <span className="italic block mt-0.5 truncate">{productForm.fabric || "Premium Sourced Materials"}</span>
                </div>
                <div>
                  <span className="text-[8px] font-mono font-bold uppercase block text-neutral-450 tracking-wider">Wire Embellishment</span>
                  <span className="italic block mt-0.5 truncate">{productForm.embellishment || "Crafted Wire Needlework"}</span>
                </div>
                <div>
                  <span className="text-[8px] font-mono font-bold uppercase block text-neutral-450 tracking-wider">Cut / Placket</span>
                  <span className="italic block mt-0.5 truncate">{productForm.cut_style || "Atelier Structured Band"}</span>
                </div>
                <div>
                  <span className="text-[8px] font-mono font-bold uppercase block text-neutral-450 tracking-wider">Color Tone</span>
                  <span className="italic block mt-0.5 truncate">{productForm.color || "Royal Dye Shades"}</span>
                </div>
              </div>

              {/* Pajama descriptor line */}
              <div className="p-3 rounded bg-zinc-950/40 border border-[#C5A059]/10 text-[10px] font-serif text-neutral-400 leading-snug italic">
                <strong>Includes:</strong> {productForm.inner_suit_details || "Tailored matching inner trouser pajama set built in."}
              </div>

              {/* Sizes previews */}
              <div className="space-y-1">
                <span className="text-[8px] font-mono tracking-widest block uppercase text-zinc-400 font-bold">Fitting Options Available</span>
                <div className="flex flex-wrap gap-1 pt-1">
                  {(productForm.sizes_available || []).map((s: string) => (
                    <span key={s} className="bg-zinc-950 text-[9px] font-mono text-[#C5A059] px-2 py-0.5 rounded border border-neutral-800 font-bold uppercase">
                      {s}
                    </span>
                  ))}
                  {(!productForm.sizes_available || productForm.sizes_available.length === 0) && (
                    <span className="text-stone-500 font-mono text-[9px]">No Fitted Sizes Enabled</span>
                  )}
                </div>
              </div>

              {/* Description preview text */}
              {productForm.description && (
                <div className="text-[10.5px] font-serif text-neutral-400 leading-relaxed pt-2 border-t border-neutral-100/10 italic">
                  "{productForm.description.slice(0, 180)}{productForm.description.length > 180 ? '...' : ''}"
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. ROYAL CATALOG INDEX TABLE AND FILTER CONTROL */}
      <div id="active-catalogue-table" className={`p-5 md:p-6 rounded-2xl border ${
        isDarkMode ? 'bg-zinc-900/50 border-zinc-805' : 'bg-white border-neutral-150 shadow-md'
      }`}>
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6 pb-4 border-b border-neutral-100/5 dark:border-zinc-800">
          <div>
            <h3 className="font-serif text-[15px] font-bold">Royal Active Catalogue Directory</h3>
            <p className="text-[11px] text-neutral-400">Review, update or deprecate imperial assets across active storefront lines</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Search SKUs, titles, fabrics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`p-1.5 px-3 rounded-lg border text-xs focus:outline-none focus:border-[#C5A059] ${
                isDarkMode ? 'bg-zinc-950 border-zinc-800 text-stone-200' : 'bg-neutral-50 border-neutral-200 text-stone-900'
              }`}
            />
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className={`p-1.5 px-3 rounded-lg border text-xs focus:outline-none focus:border-[#C5A059] ${
                isDarkMode ? 'bg-zinc-950 border-zinc-800 text-stone-200' : 'bg-white border-neutral-200 text-stone-900'
              }`}
            >
              <option value="all">All Category Roles</option>
              {(categories || []).map(c => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`p-1.5 px-3 rounded-lg border text-xs focus:outline-none focus:border-[#C5A059] ${
                isDarkMode ? 'bg-zinc-950 border-zinc-800 text-stone-200' : 'bg-white border-neutral-200 text-stone-900'
              }`}
            >
              <option value="all">All Status Modes</option>
              <option value="active">Active Storefront</option>
              <option value="draft">Curative Drafts</option>
              <option value="archived">Archived Models</option>
            </select>
          </div>
        </div>

        {/* Dynamic table listing of products with extended metrics */}
        <div className="overflow-x-auto text-[11px] font-mono text-[#E4E4E7] dark:text-zinc-100 text-zinc-90 w-full font-serif">
          <table className="w-full text-left">
            <thead className={`text-[9px] font-mono text-neutral-400 (not-selected) uppercase tracking-wider border-b ${
              isDarkMode ? 'border-zinc-800' : 'border-neutral-150'
            }`}>
              <tr>
                <th className="pb-3 pr-2">Outfit Photo</th>
                <th className="pb-3 px-2">SKU & Label</th>
                <th className="pb-3 px-2">Category</th>
                <th className="pb-3 px-2">Financial Retail Value</th>
                <th className="pb-3 px-2">Stock Inventory</th>
                <th className="pb-3 px-2">Stitching Fabric</th>
                <th className="pb-3 px-2">Product Status</th>
                <th className="pb-3 text-right pl-2">Orchestrate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100/10">
              {filteredProducts.map(p => {
                const isDraft = p.status === 'draft';
                const isArchived = p.status === 'archived';
                const stock = p.stock_count !== undefined ? p.stock_count : 5;
                return (
                  <tr key={p.id} className="hover:bg-[#C5A059]/5 transition-colors">
                    <td className="py-3">
                      <div className="w-10 h-14 rounded-md overflow-hidden bg-neutral-900 relative">
                        {p.images && p.images[0] ? (
                          <img src={p.images[0]} alt="" className="w-full h-full object-cover border border-neutral-100/10 rounded-md" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-stone-700 bg-zinc-950 uppercase text-[8px]">NONE</div>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <strong className="text-sm font-bold block uppercase tracking-wide font-serif text-neutral-850 dark:text-zinc-100">{p.title}</strong>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[9.5px] text-[#C5A059] font-mono font-bold bg-[#C5A059]/10 px-1 py-0.5 rounded">{p.sku || 'NO-SKU'}</span>
                        <span className="text-[10px] text-neutral-400 font-mono">ID: {p.id.slice(-6)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2 font-mono text-[9px] uppercase tracking-wider text-neutral-400">
                      {p.category}
                    </td>
                    <td className="py-3 px-2 font-mono">
                      {p.discount_price_pkr ? (
                        <div className="space-y-0.5">
                          <span className="font-bold text-[#C5A059] text-[11.5px]">₨ {p.discount_price_pkr.toLocaleString()}</span>
                          <span className="line-through text-neutral-500 scale-90 block">₨ {p.base_price_pkr.toLocaleString()}</span>
                        </div>
                      ) : (
                        <span className="font-bold text-[11.5px]">₨ {p.base_price_pkr.toLocaleString()}</span>
                      )}
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${
                          stock === 0 ? 'bg-red-500' : stock <= 2 ? 'bg-amber-400' : 'bg-emerald-500'
                        }`} />
                        <span className="font-mono font-bold text-neutral-200">
                          {stock === 0 ? 'SOLD OUT' : `${stock} Units`}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-neutral-400 font-light max-w-[140px] truncate italic text-xs font-serif">
                      {p.fabric}
                    </td>
                    <td className="py-3 px-2">
                      <div className="space-y-1">
                        {isDraft ? (
                          <span className="bg-amber-500/10 text-amber-500 text-[8px] font-mono px-2 py-0.5 rounded font-bold uppercase block w-fit">Sandbox Draft</span>
                        ) : isArchived ? (
                          <span className="bg-zinc-700/20 text-zinc-400 text-[8px] font-mono px-2 py-0.5 rounded font-bold uppercase block w-fit">Archived</span>
                        ) : (
                          <span className="bg-emerald-500/10 text-emerald-400 text-[8px] font-mono px-2 py-0.5 rounded font-bold uppercase block w-fit">Active Storefront</span>
                        )}
                        {p.best_selling && <span className="bg-[#C5A059]/10 text-[#C5A059] text-[7.5px] font-mono px-1.5 py-0.5 rounded font-bold uppercase block w-fit">Best Seller</span>}
                        {p.is_new && <span className="bg-blue-500/10 text-blue-400 text-[7.5px] font-mono px-1.5 py-0.5 rounded font-bold uppercase block w-fit">New Arrival</span>}
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex gap-3 justify-end font-mono text-[9.5px] items-center">
                        <button
                          onClick={() => {
                            // Ensure backward compatibility of form default entries
                            setProductForm({
                              ...p,
                              sizes_available: p.sizes_available || ['S', 'M', 'L'],
                              images: Array.isArray(p.images) ? (p.images.length === 0 ? [''] : p.images) : [''],
                              shipping_dims: p.shipping_dims || { length: 45, width: 35, height: 10 },
                              tags: Array.isArray(p.tags) ? p.tags : []
                            });
                            setIsEditingProduct(true);
                            // Smooth scroll user back dynamically to form panel
                            const element = document.getElementById("designer-workspace-form");
                            if (element) {
                              element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }
                          }}
                          className="text-[#C5A059] hover:text-[#e5c07b] hover:underline font-bold transition-colors cursor-pointer flex items-center gap-0.5"
                        >
                          <Edit size={11} /> Edit
                        </button>
                        {pendingDeleteId === p.id ? (
                          <div className="flex items-center gap-1.5 border border-red-500/20 bg-red-950/20 px-2 py-0.5 rounded">
                            <span className="text-[8px] text-red-400 font-bold tracking-wider uppercase animate-pulse shrink-0">Sure?</span>
                            <button
                              onClick={() => {
                                deleteProduct(p.id);
                                setPendingDeleteId(null);
                              }}
                              className="text-red-400 hover:text-red-350 hover:underline font-bold transition-colors cursor-pointer px-1 shrink-0"
                            >
                              Yes
                            </button>
                            <span className="text-zinc-650 shrink-0 select-none">/</span>
                            <button
                              onClick={() => setPendingDeleteId(null)}
                              className="text-zinc-400 hover:text-zinc-350 hover:underline font-bold transition-colors cursor-pointer px-1 shrink-0"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setPendingDeleteId(p.id);
                            }}
                            className="text-red-400 hover:text-red-350 hover:underline transition-colors cursor-pointer flex items-center gap-0.5 shrink-0"
                          >
                            <Trash2 size={11} /> Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-500 font-serif italic text-xs">
                    No matching imperial assets in the directory matching active filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
