export type ProductCategory = 'prompts' | 'templates' | 'skills' | 'repos' | 'architecture';

export interface Product {
  id: string;
  sku: string;
  name: string;
  tagline: string;
  category: ProductCategory;
  price: number; // in INR (₹10 - ₹99)
  originalPrice: number;
  badge?: string;
  description: string;
  compatibility: string;
  deliverables: string[];
  features: string[];
  fileSizeOrTokens: string;
  previewContent: {
    type: 'prompt' | 'code' | 'architecture' | 'template';
    sampleText?: string;
    codeSnippet?: string;
    techStack?: string[];
    liveDemoUrl?: string;
    instructions?: string;
  };
  fullPayload: {
    downloadLink?: string;
    rawPrompt?: string;
    githubRepoUrl?: string;
    accessKeyInstructions?: string;
  };
  license: string;
  rating: number;
  reviewsCount: number;
  salesCount: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
  provider: 'google' | 'guest';
  joinedAt: string;
  purchasedProductIds: string[];
}

export interface CartItem {
  product: Product;
  addedAt: string;
}

export interface OrderRecord {
  orderId: string;
  userId?: string;
  productId: string;
  productName: string;
  pricePaid: number;
  purchaseDate: string;
  licenseKey?: string;
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'QR' | 'Free Grant' | 'UPI (QR / App)' | 'Community Grant (Free Bypass)';
  customerEmail: string;
  customerName?: string;
  transactionId?: string;
  aiVerified?: boolean;
  aiConfidence?: number;
  aiNotes?: string;
  downloadUrl?: string;
  rawPrompt?: string;
  githubRepoUrl?: string;
  createdAt?: string;
}

export interface AnalyticsEvent {
  id: string;
  type: 'page_view' | 'search_query' | 'cart_add' | 'cart_remove' | 'checkout_started' | 'checkout_completed' | 'cart_abandoned' | 'free_bypass_claimed';
  timestamp: string;
  details: string;
  item?: string;
  ipLocation?: string;
}
