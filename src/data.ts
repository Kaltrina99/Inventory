/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Dress, Client, Sale } from './types';

export const INITIAL_DRESSES: Dress[] = [
  {
    id: 'dress-1',
    code: 'GD-801',
    brand: 'Aurelia Elite',
    collection: 'Satin Collection',
    color: 'Gold',
    colors: ['Gold'],
    image: '/src/assets/images/golden_hour_silk_gown_1779713590460.png',
    purchasePrice: 65,
    borderCost: 15,
    retailPrice: 240,
    wholesalePrice: 110,
    wholesaleMinQty: 12,
    sizes: {
      '38': 4,
      '40': 8,
      '42': 8,
      '44': 4,
      '46': 2,
      '48': 0,
      '50': 0
    },
    totalStock: 26,
    description: 'Impeccably tailored gold satin silk gown designed to beautifully capture sunlight during sunset events. Features a clean subtle cowl back and fluid floor-sweeping train.',
    status: 'In Stock'
  },
  {
    id: 'dress-2',
    code: 'MN-402',
    brand: 'Pronovias',
    collection: 'Limited Series',
    color: 'Midnight Blue',
    colors: ['Midnight Blue'],
    image: '/src/assets/images/midnight_velvet_gown_1779713607828.png',
    purchasePrice: 110,
    borderCost: 25,
    retailPrice: 380,
    wholesalePrice: 195,
    wholesaleMinQty: 10,
    sizes: {
      '38': 1,
      '40': 1,
      '42': 2,
      '44': 1,
      '46': 0,
      '48': 0,
      '50': 0
    },
    totalStock: 5,
    description: 'Deep sapphire blue Italian velvet fabric sculpted in a modern architectural body-skimming line. Features an optional high-cut side split and delicate hand-finished straps.',
    status: 'Low Stock'
  },
  {
    id: 'dress-3',
    code: 'RP-203',
    brand: 'Sherri Hill',
    collection: 'Garden Party',
    color: 'Rose Pink',
    colors: ['Rose Pink'],
    image: '/src/assets/images/rose_petal_tulle_1779713623509.png',
    purchasePrice: 85,
    borderCost: 18,
    retailPrice: 310,
    wholesalePrice: 140,
    wholesaleMinQty: 12,
    sizes: {
      '38': 0,
      '40': 0,
      '42': 0,
      '44': 0,
      '46': 0,
      '48': 0,
      '50': 0
    },
    totalStock: 0,
    description: 'Elegant tiered tulle dress in rich blush-pink rose-petal styling. Crafted in multiple layers of airy tulle that move flawlessly. Great choice for whimsical weddings.',
    status: 'Out of Stock'
  },
  {
    id: 'dress-4',
    code: 'EM-904',
    brand: 'Jovani',
    collection: 'Satin Collection',
    color: 'Emerald Green',
    colors: ['Emerald Green'],
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop',
    purchasePrice: 70,
    borderCost: 15,
    retailPrice: 280,
    wholesalePrice: 125,
    wholesaleMinQty: 15,
    sizes: {
      '38': 6,
      '40': 12,
      '42': 10,
      '44': 5,
      '46': 2,
      '48': 1,
      '50': 1
    },
    totalStock: 37,
    description: 'Vibrant emerald green wrap dress with cascading side sash. Soft organic satin fabric drape with breathable feel and flawless fit adjustability.',
    status: 'In Stock'
  },
  {
    id: 'dress-5',
    code: 'CH-305',
    brand: 'Tarik Ediz',
    collection: 'Limited Series',
    color: 'Champagne Gold',
    colors: ['Champagne Gold'],
    image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=600&auto=format&fit=crop',
    purchasePrice: 130,
    borderCost: 30,
    retailPrice: 420,
    wholesalePrice: 220,
    wholesaleMinQty: 8,
    sizes: {
      '38': 2,
      '40': 3,
      '42': 1,
      '44': 1,
      '46': 0,
      '48': 0,
      '50': 0
    },
    totalStock: 7,
    description: 'Fully embellished shimmering champagne gold sequins aligned on light netting. Mermaid style skirt, scoop neckline, and supportive built-in structural bodice.',
    status: 'Low Stock'
  }
];

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'client-1',
    name: 'Elite Bridal Boutique',
    handle: '@elite_bridal_boutique',
    phone: '15550294819',
    type: 'wholesale',
    company: 'Elite Bridal Co.',
    email: 'purchasing@elitebridal.com'
  },
  {
    id: 'client-2',
    name: 'Gala Rentals NYC',
    handle: '@gala_rentals_nyc',
    phone: '12125550190',
    type: 'wholesale',
    company: 'Gala Rentals Group',
    email: 'contact@galarentals.nyc'
  },
  {
    id: 'client-3',
    name: 'Luxe Evenings London',
    handle: '@luxe_evenings',
    phone: '447911123456',
    type: 'wholesale',
    company: 'Luxe Evenings Ltd.',
    email: 'wholesale@luxeevenings.co.uk'
  },
  {
    id: 'client-4',
    name: 'Sophie Montgomery',
    handle: '@sophie_designs',
    phone: '13105553948',
    type: 'individual',
    email: 'sophie.monty@gmail.com'
  },
  {
    id: 'client-5',
    name: 'Clara Harrison',
    handle: '@clara_harrison',
    phone: '14155558123',
    type: 'individual',
    email: 'clara_harrison@me.com'
  },
  {
    id: 'client-6',
    name: 'Elena Rostova',
    handle: '@elena_ros',
    phone: '491725554321',
    type: 'individual',
    email: 'elena.rostova@gmx.de'
  }
];

export const INITIAL_SALES: Sale[] = [
  {
    id: 'sale-1',
    dressId: 'dress-1',
    dressCode: 'GD-801',
    clientId: 'client-1',
    clientName: 'Elite Bridal Boutique',
    clientHandle: '@elite_bridal_boutique',
    date: '2026-05-10',
    quantity: 12,
    sizeSelected: '42',
    unitPrice: 110,
    totalPrice: 1320,
    isOnlineOrder: false,
    orderSource: 'Wholesale Portal',
    status: 'Completed'
  },
  {
    id: 'sale-2',
    dressId: 'dress-1',
    dressCode: 'GD-801',
    clientId: 'client-4',
    clientName: 'Sophie Montgomery',
    clientHandle: '@sophie_designs',
    date: '2026-05-22',
    quantity: 1,
    sizeSelected: '40',
    unitPrice: 240,
    totalPrice: 240,
    isOnlineOrder: true,
    orderSource: 'Instagram',
    status: 'Reserved'
  },
  {
    id: 'sale-3',
    dressId: 'dress-2',
    dressCode: 'MN-402',
    clientId: 'client-2',
    clientName: 'Gala Rentals NYC',
    clientHandle: '@gala_rentals_nyc',
    date: '2026-05-18',
    quantity: 10,
    sizeSelected: '44',
    unitPrice: 195,
    totalPrice: 1950,
    isOnlineOrder: true,
    orderSource: 'Instagram',
    status: 'Completed'
  },
  {
    id: 'sale-4',
    dressId: 'dress-4',
    dressCode: 'EM-904',
    clientId: 'client-5',
    clientName: 'Clara Harrison',
    clientHandle: '@clara_harrison',
    date: '2026-05-24',
    quantity: 2,
    sizeSelected: '38',
    unitPrice: 280,
    totalPrice: 560,
    isOnlineOrder: true,
    orderSource: 'Instagram',
    status: 'Pending Dispatch'
  },
  {
    id: 'sale-5',
    dressId: 'dress-5',
    dressCode: 'CH-305',
    clientId: 'client-6',
    clientName: 'Elena Rostova',
    clientHandle: '@elena_ros',
    date: '2026-05-25',
    quantity: 1,
    sizeSelected: '40',
    unitPrice: 420,
    totalPrice: 420,
    isOnlineOrder: false,
    orderSource: 'In-Store',
    status: 'Completed'
  }
];
