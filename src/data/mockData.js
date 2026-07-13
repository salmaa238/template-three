export const restaurantBase = {
  phone: '+1 (415) 555-0188',
  email: 'hello@saffronsmoke.com',
  heroImage:
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80',
};

export const restaurantI18n = {
  en: {
    name: 'Saffron & Smoke',
    tagline: 'Modern coastal kitchen',
    address: '742 Larkspur Lane, San Francisco, CA 94110',
    hoursLabels: ['Mon – Thu', 'Fri – Sat', 'Sunday'],
    hoursTimes: [
      '11:30 AM – 10:00 PM',
      '11:30 AM – 11:30 PM',
      '10:00 AM – 9:00 PM',
    ],
  },
  ar: {
    name: 'سفرون آند سموك',
    tagline: 'مطبخ ساحلي عصري',
    address: '٧٤٢ شارع لاركسبر، سان فرانسيسكو، كاليفورنيا ٩٤١١٠',
    hoursLabels: ['الإثنين – الخميس', 'الجمعة – السبت', 'الأحد'],
    hoursTimes: [
      '١١٫٣٠ ص – ١٠٫٠٠ م',
      '١١٫٣٠ ص – ١١٫٣٠ م',
      '١٠٫٠٠ ص – ٩٫٠٠ م',
    ],
  },
};

export function getRestaurant(lang = 'en') {
  const i18n = restaurantI18n[lang] || restaurantI18n.en;
  return {
    ...restaurantBase,
    ...i18n,
    hours: i18n.hoursLabels.map((day, i) => ({
      day,
      time: i18n.hoursTimes[i],
    })),
  };
}

export const categories = [
  { id: 'starters', tKey: 'categories.starters', icon: '🥗' },
  { id: 'mains', tKey: 'categories.mains', icon: '🍝' },
  { id: 'grill', tKey: 'categories.grill', icon: '🔥' },
  { id: 'sides', tKey: 'categories.sides', icon: '🍟' },
  { id: 'desserts', tKey: 'categories.desserts', icon: '🍰' },
  { id: 'drinks', tKey: 'categories.drinks', icon: '🥤' },
];

const menuRaw = [
  {
    id: 'm1',
    categoryId: 'starters',
    en: {
      name: 'Charred Octopus',
      description: 'Smoked paprika oil, fingerling potatoes, lemon aioli.',
    },
    ar: {
      name: 'أخطبوط مشوي',
      description: 'زيت الفلفل الأحمر المدخّن، بطاطس صغيرة، صلصة أيولي بالليمون.',
    },
    price: 16.5,
    image:
      'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=80',
    tagKeys: ['tags.chefPick'],
    variationKeys: [
      { key: 'variations.regular', delta: 0 },
      { key: 'variations.sharing', delta: 8 },
    ],
    modifierKeys: [
      { key: 'modifiers.extraAioli', price: 1.5 },
      { key: 'modifiers.chiliFlakes', price: 0 },
    ],
  },
  {
    id: 'm2',
    categoryId: 'starters',
    en: {
      name: 'Burrata & Heirloom',
      description:
        'Creamy burrata, heirloom tomatoes, basil oil, sourdough.',
    },
    ar: {
      name: 'بوراتا مع طماطم',
      description: 'بوراتا كريمية، طماطم عتيقة، زيت الريحان، خبز العجين المخمّر.',
    },
    price: 14,
    image:
      'https://images.unsplash.com/photo-1542444459-db63c4a3a9b3?auto=format&fit=crop&w=800&q=80',
    tagKeys: ['tags.vegetarian'],
  },
  {
    id: 'm3',
    categoryId: 'mains',
    en: {
      name: 'Saffron Risotto',
      description:
        'Carnaroli rice, saffron threads, aged parmesan, brown butter.',
    },
    ar: {
      name: 'ريزوتو بالزعفران',
      description: 'أرز كارنارولي، خيوط الزعفران، جبنة بارميزان معتّقة، زبدة محمّصة.',
    },
    price: 22,
    image:
      'https://images.unsplash.com/photo-1633478062482-790e0ad26303?auto=format&fit=crop&w=800&q=80',
    tagKeys: ['tags.signature'],
    variationKeys: [
      { key: 'variations.classic', delta: 0 },
      { key: 'variations.withPrawns', delta: 7 },
    ],
  },
  {
    id: 'm4',
    categoryId: 'mains',
    en: {
      name: 'Truffle Tagliatelle',
      description: 'Hand-cut pasta, black truffle, parmesan cream.',
    },
    ar: {
      name: 'تالياتيلي بالكمأة',
      description: 'مكرونة مقطعة يدوياً، كمأة سوداء، كريمة الباريزان.',
    },
    price: 26,
    image:
      'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    tagKeys: [],
  },
  {
    id: 'm5',
    categoryId: 'grill',
    en: {
      name: 'Wood-Fired Ribeye',
      description: '14oz prime ribeye, smoked sea salt, herb butter.',
    },
    ar: {
      name: 'ريب آي على الحطب',
      description: 'ريب آي ١٤ أونصة، ملح بحر مدخّن، زبدة بالأعشاب.',
    },
    price: 42,
    image:
      'https://images.unsplash.com/photo-1546964124-0cce460f38ef?auto=format&fit=crop&w=800&q=80',
    tagKeys: ['tags.bestseller'],
    variationKeys: [
      { key: 'variations.v14oz', delta: 0 },
      { key: 'variations.v20oz', delta: 14 },
    ],
    modifierKeys: [
      { key: 'modifiers.peppercornSauce', price: 2.5 },
      { key: 'modifiers.truffleButter', price: 3 },
      { key: 'modifiers.sideSalad', price: 4 },
    ],
  },
  {
    id: 'm6',
    categoryId: 'grill',
    en: {
      name: 'Lamb Chops',
      description: 'Marinated in rosemary & garlic, charred over oak.',
    },
    ar: {
      name: 'قطع لحم الضأن',
      description: 'متبّلة بإكليل الجبل والثوم، مشوية على نار البلوط.',
    },
    price: 34,
    image:
      'https://images.unsplash.com/photo-1602030638412-bb8dcc0bc8b0?auto=format&fit=crop&w=800&q=80',
    tagKeys: [],
  },
  {
    id: 'm7',
    categoryId: 'sides',
    en: {
      name: 'Truffle Fries',
      description: 'Hand-cut, truffle oil, parmesan, parsley.',
    },
    ar: {
      name: 'بطاطس مقلية بالكمأة',
      description: 'مقطّعة يدوياً، زيت الكمأة، بارميزان، بقدونس.',
    },
    price: 9,
    image:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80',
    tagKeys: ['tags.vegetarian'],
  },
  {
    id: 'm8',
    categoryId: 'sides',
    en: {
      name: 'Charred Broccolini',
      description: 'Chili, lemon, toasted almonds.',
    },
    ar: {
      name: 'بروكوليني مشوي',
      description: 'فلفل حار، ليمون، لوز محمّص.',
    },
    price: 8,
    image:
      'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab12?auto=format&fit=crop&w=800&q=80',
    tagKeys: ['tags.vegan'],
  },
  {
    id: 'm9',
    categoryId: 'desserts',
    en: {
      name: 'Burnt Basque Cheesecake',
      description: 'Caramelized top, vanilla bean, raspberry compote.',
    },
    ar: {
      name: 'تشيز كيك باسكي محروق',
      description: 'وجه مكرمل، حبوب الفانيلا، صلصة التوت.',
    },
    price: 11,
    image:
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80',
    tagKeys: [],
  },
  {
    id: 'm10',
    categoryId: 'desserts',
    en: {
      name: 'Dark Chocolate Fondant',
      description: 'Molten center, salted caramel, vanilla gelato.',
    },
    ar: {
      name: 'فوندان شوكولاتة داكنة',
      description: 'قلب سائل، كراميل مملّح، جيلاتو فانيلا.',
    },
    price: 12,
    image:
      'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
    tagKeys: ['tags.glutenFree'],
  },
  {
    id: 'm11',
    categoryId: 'drinks',
    en: {
      name: 'House Lemonade',
      description: 'Fresh lemon, mint, rosemary syrup.',
    },
    ar: {
      name: 'ليموناضة المنزل',
      description: 'ليمون طازج، نعناع، شراب إكليل الجبل.',
    },
    price: 6,
    image:
      'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=800&q=80',
    tagKeys: [],
  },
  {
    id: 'm12',
    categoryId: 'drinks',
    en: {
      name: 'Cold Brew',
      description: '24-hour steep, single origin, on tap.',
    },
    ar: {
      name: 'كولد برو',
      description: 'منقوع ٢٤ ساعة، أصل واحد، من الصنبور.',
    },
    price: 5,
    image:
      'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80',
    tagKeys: [],
  },
];

export function getMenuItems(t, lang = 'en') {
  return menuRaw.map((m) => {
    const loc = m[lang] || m.en;
    return {
      id: m.id,
      categoryId: m.categoryId,
      name: loc.name,
      description: loc.description,
      price: m.price,
      image: m.image,
      tags: (m.tagKeys || []).map((k) => t(k)),
      variations: (m.variationKeys || []).map((v) => ({
        name: t(v.key),
        delta: v.delta,
      })),
      modifiers: (m.modifierKeys || []).map((mod) => ({
        name: t(mod.key),
        price: mod.price,
      })),
    };
  });
}

// Backwards-compat for legacy code paths
export const menuItems = menuRaw.map((m) => ({
  id: m.id,
  categoryId: m.categoryId,
  name: m.en.name,
  description: m.en.description,
  price: m.price,
  image: m.image,
  tags: [],
}));

export const restaurant = {
  ...restaurantBase,
  ...restaurantI18n.en,
  hours: restaurantI18n.en.hoursLabels.map((day, i) => ({
    day,
    time: restaurantI18n.en.hoursTimes[i],
  })),
};

export const mockOrders = [
  {
    id: 'ORD-2041',
    date: '2026-05-14',
    statusKey: 'orders.delivered',
    total: 64.5,
    typeKey: 'cart.delivery',
    items: [
      { nameKey: 'm3', fallback: 'Saffron Risotto', qty: 1, price: 22 },
      { nameKey: 'm5', fallback: 'Wood-Fired Ribeye', qty: 1, price: 42 },
      { nameKey: 'm11', fallback: 'House Lemonade', qty: 1, price: 6 },
    ],
  },
  {
    id: 'ORD-2032',
    date: '2026-05-08',
    statusKey: 'orders.cancelled',
    total: 18,
    typeKey: 'cart.pickup',
    items: [{ nameKey: 'm7', fallback: 'Truffle Fries', qty: 2, price: 9 }],
  },
  {
    id: 'ORD-2018',
    date: '2026-04-29',
    statusKey: 'orders.delivered',
    total: 53,
    typeKey: 'cart.delivery',
    items: [
      { nameKey: 'm2', fallback: 'Burrata & Heirloom', qty: 1, price: 14 },
      { nameKey: 'm4', fallback: 'Truffle Tagliatelle', qty: 1, price: 26 },
      { nameKey: 'm10', fallback: 'Dark Chocolate Fondant', qty: 1, price: 12 },
    ],
  },
];

export function getOrders(t, lang = 'en') {
  return mockOrders.map((o) => ({
    ...o,
    status: t(o.statusKey),
    type: t(o.typeKey),
    items: o.items.map((it) => {
      const raw = menuRaw.find((m) => m.id === it.nameKey);
      return {
        ...it,
        name: raw ? (raw[lang] || raw.en).name : it.fallback,
      };
    }),
  }));
}

export const mockAddressesBase = [
  {
    id: 'a1',
    en: { label: 'Home', line1: '482 Valencia St, Apt 3B', city: 'San Francisco', zip: '94103' },
    ar: { label: 'المنزل', line1: '٤٨٢ شارع فالنسيا، شقة ٣ب', city: 'سان فرانسيسكو', zip: '٩٤١٠٣' },
    isDefault: true,
  },
  {
    id: 'a2',
    en: { label: 'Work', line1: '1 Market St, Floor 22', city: 'San Francisco', zip: '94105' },
    ar: { label: 'العمل', line1: '١ شارع ماركت، الطابق ٢٢', city: 'سان فرانسيسكو', zip: '٩٤١٠٥' },
    isDefault: false,
  },
];

export function getAddresses(lang = 'en') {
  return mockAddressesBase.map((a) => ({
    id: a.id,
    isDefault: a.isDefault,
    ...(a[lang] || a.en),
  }));
}

export const mockAddresses = mockAddressesBase.map((a) => ({
  id: a.id,
  isDefault: a.isDefault,
  ...a.en,
}));

export const mockBookingsBase = [
  {
    id: 'BK-1041',
    date: '2026-05-22',
    time: '7:30 PM',
    party: 4,
    statusKey: 'bookings.confirmed',
    en: { notes: 'Window table if possible.' },
    ar: { notes: 'طاولة بجانب النافذة إن أمكن.' },
  },
  {
    id: 'BK-1029',
    date: '2026-04-15',
    time: '8:00 PM',
    party: 2,
    statusKey: 'bookings.completed',
    en: { notes: '' },
    ar: { notes: '' },
  },
  {
    id: 'BK-1014',
    date: '2026-03-04',
    time: '6:00 PM',
    party: 6,
    statusKey: 'bookings.cancelled',
    en: { notes: 'Birthday — cake required.' },
    ar: { notes: 'عيد ميلاد — كعكة مطلوبة.' },
  },
];

export function getBookings(t, lang = 'en') {
  return mockBookingsBase.map((b) => ({
    id: b.id,
    date: b.date,
    time: b.time,
    party: b.party,
    status: t(b.statusKey),
    notes: (b[lang] || b.en).notes,
  }));
}

export const mockBookings = mockBookingsBase.map((b) => ({
  id: b.id,
  date: b.date,
  time: b.time,
  party: b.party,
  status: 'Confirmed',
  notes: b.en.notes,
}));

export const tables = Array.from({ length: 18 }, (_, i) => ({
  id: `T${(i + 1).toString().padStart(2, '0')}`,
  seats: [2, 4, 6][i % 3],
  status: i % 5 === 0 ? 'occupied' : 'available',
}));
