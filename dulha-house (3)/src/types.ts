export interface GroomCategory {
  id: string;
  name: string;
  desc?: string;
  img?: string;
  path?: string;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  category: string;
  base_price_pkr: number;
  discount_price_pkr?: number;
  fabric: string;
  embellishment: string;
  cut_style: string;
  color: string;
  inner_suit_details: string;
  images: string[];
  sizes_available: string[];
  related_products: string[];
  description: string;
  best_selling?: boolean;
  is_new?: boolean;
  status?: 'draft' | 'active' | 'archived';
  sku?: string;
  stock_count?: number;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  weight_kg?: number;
  shipping_dims?: { length: number; width: number; height: number; };
  tags?: string[];
  custom_made_option?: boolean;
  cost_price_pkr?: number;
  courier_service?: string;
}

export interface CustomMeasurements {
  chest: string;
  shoulders: string;
  waist: string;
  length: string;
  sleeves: string;
  additional_notes?: string;
}

export interface CartItem {
  product: Product;
  selectedSize: string;
  customMeasurements?: CustomMeasurements;
  quantity: number;
}

export type CurrencyType = 'PKR' | 'USD' | 'GBP';

export interface CurrencyConfig {
  symbol: string;
  rate: number; // Conversion rate from PKR
  format: (amount: number) => string;
}

export interface InquiryFormData {
  fullName: string;
  whatsappNumber: string;
  country: string;
  weddingDate: string;
  productTitle?: string;
  categoryInterest?: string;
  customDesignImage?: string;
  message: string;
}

export interface ClientReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  text: string;
  isEdited?: boolean;
  isDeleted?: boolean;
  staffMentioned?: string;
  outfitWorn: string;
  image: string;
}

export interface AppLayout {
  headerAnnouncement: string;
  heroSlides: {
    image: string;
    tag: string;
    title: string;
    subtitle: string;
  }[];
  homeIntro: {
    title: string;
    subtitle: string;
    buttonText: string;
    estdTag?: string;
    quote?: string;
    paragraph1?: string;
    paragraph2?: string;
    badge1Number?: string;
    badge1Text?: string;
    badge2Number?: string;
    badge2Text?: string;
    image1?: string;
    image2?: string;
    overlayBadgeText?: string;
    overlayBodyText?: string;
  };
  bespokePage: {
    tag: string;
    title: string;
    description: string;
    steps: {
      step: string;
      title: string;
      description: string;
    }[];
    durationNotice: string;
    formTitle: string;
    formSubtitle: string;
  };
  clientDiaryPage: {
    tag: string;
    title: string;
    description: string;
    reviewTag: string;
    reviewTitle: string;
    lookbookTag: string;
    lookbookTitle: string;
    ctaTitle: string;
    ctaSubtitle: string;
    ctaButtonText: string;
  };
  contactPage: {
    tag: string;
    title: string;
    description: string;
    address: string;
    phone: string;
    whatsapp: string;
    email: string;
    hoursWeekday: string;
    hoursWeekend: string;
    mapBubbleTitle: string;
    mapBubbleDesc: string;
    formTag: string;
    formTitle: string;
    formSubtitle: string;
  };
  termsOfService: string;
  privacyPolicy: string;
  shippingReturns: string;
  aboutPage: {
    tag: string;
    title: string;
    description: string;
    storyTitle: string;
    storyContent: string;
    image: string;
    marketingQuote: string;
    marketingAuthor: string;
  };
  brandSensePage: {
    tag: string;
    title: string;
    description: string;
    foundedYear: string;
    philosophyTitle: string;
    philosophyContent: string;
    staffTitle: string;
    staffMembers: {
      id: string;
      name: string;
      role: string;
      quote: string;
      image: string;
    }[];
  };
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    whatsapp?: string;
    pinterest?: string;
    youtube?: string;
  };
  instagramLooks?: {
    img: string;
    tag: string;
    desc: string;
  }[];
}

export interface CustomOrder {
  id: string;
  type: 'cart_order' | 'bespoke_consultation' | 'contact_inquiry';
  clientName: string;
  whatsappNumber: string;
  country: string;
  weddingDate?: string;
  categoryInterest?: string;
  message?: string;
  cartItems?: {
    productId: string;
    productTitle: string;
    category: string;
    selectedSize: string;
    quantity: number;
    price: number;
    customMeasurements?: CustomMeasurements;
  }[];
  totalPrice?: number;
  currency?: string;
  status: 'Pending' | 'Consulting' | 'Pattern Drafted' | 'Handcrafted' | 'Shipped' | 'Completed' | 'Canceled' | 'New Order' | 'Payment Verified' | 'Measurement Review' | 'Tailoring Started' | 'Quality Check' | 'Ready For Dispatch' | 'Ready For Dispatch' | 'Delivered';
  createdAt: string;
  notes?: string;
  customerId?: string; // Optional reference to the buyer
  appliedReferralCode?: string; // If a referrer was tracked
  pointsRedeemed?: number;
  walletRefundApplied?: number;
  finalPriceAfterDiscounts?: number;
  paymentMethod?: string;
  phoneNumber?: string;
  email?: string;
  city?: string;
  fullAddress?: string;
  paymentStatus?: 'Pending COD' | 'Payment Submitted' | 'Verified' | 'Pending Verification' | 'Rejected' | 'Request New Screenshot';
  paymentScreenshot?: string;
  transactionId?: string;
  paymentDate?: string;
  courierName?: string;
  trackingNumber?: string;
  dispatchDate?: string;
  internalNotes?: string;
  orderNumber?: string;
  customColor?: string;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  whatsappNumber: string;
  password?: string; // Secure local state password
  points: number;
  referralCode: string;
  referredByCode?: string;
  commissionsEarned: number; // Commission PKR
  createdAt: string;
}

export interface ReferralTransaction {
  id: string;
  referrerId: string;
  referredEmail: string;
  orderId: string;
  purchaseAmountPkr: number;
  commissionPkr: number;
  commissionPercentage: number;
  createdAt: string;
}

