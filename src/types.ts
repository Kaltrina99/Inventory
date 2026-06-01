/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Dress {
  id: string;
  code: string; // Unique Style Code instead of Name (e.g. AU-803)
  brand: string; // Brand select list (e.g. Aurelia, Pronovias, Jovani, etc.)
  collection: string;
  color: string; // Color identifier fallback/summary (e.g., Gold, Midnight Blue)
  colors: string[]; // List of multiple colors available for this model style
  image: string;
  media?: { id: string; type: 'image' | 'video'; url: string; name: string }[];
  purchasePrice: number; // Original buying cost of the gown from manufacturer
  borderCost: number; // Border cost (customs duty, taxes, transport fees crossing border)
  retailPrice: number; // Direct selling retail price
  wholesalePrice: number; // Wholesale selling price to boutique partners
  wholesaleMinQty: number;
  sizes: {
    '38': number;
    '40': number;
    '42': number;
    '44': number;
    '46': number;
    '48': number;
    '50': number;
  };
  totalStock: number;
  description: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  isArchived?: boolean; // Dress archiving field
  createdAt?: string; // Date of creation / collection adding
}

export interface Client {
  id: string;
  name: string;
  handle: string; // IG client handles, e.g., @sophie_designs
  phone: string;  // Essential for exact WhatsApp links!
  type: 'individual' | 'wholesale';
  company?: string; // Optional boutique name
  email: string;
}

export interface SaleItem {
  id: string;
  dressId: string;
  dressCode: string;
  color: string;
  sizeSelected: '38' | '40' | '42' | '44' | '46' | '48' | '50';
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Sale {
  id: string;
  clientId: string;
  clientName: string;
  clientHandle: string;
  date: string;
  items?: SaleItem[]; // Supports multiple items per sale transaction!
  dressId?: string; // Standard single dress for migration/compatibility
  dressCode?: string; // Standard code for migration
  quantity?: number; // Standard quantity for migration
  sizeSelected?: '38' | '40' | '42' | '44' | '46' | '48' | '50'; // Standard size for migration
  unitPrice?: number; // Standard unit price for migration
  totalPrice: number; // Sum of everything
  isOnlineOrder: boolean; // Marked as Online Order (such as IG direct message)
  orderSource: 'Instagram' | 'WhatsApp' | 'In-Store' | 'Wholesale Portal';
  status: 'Completed' | 'Pending Dispatch' | 'Reserved';
}

export interface WhatsAppAlert {
  id: string;
  candidateClientIds: string[];
  dressId: string;
  messageText: string;
  sentAt?: string;
}
