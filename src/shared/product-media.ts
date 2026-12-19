export type ProductCategoryGroup =
  | 'laptop-gaming'
  | 'laptop-office'
  | 'phone'
  | 'tablet'
  | 'watch'
  | 'mouse'
  | 'keyboard'
  | 'webcam'
  | 'charger'
  | 'cable'
  | 'audio'
  | 'default';

export interface ProductMediaEntry {
  keywords: string[];
  src: string;
  badge: string | null;
  group: ProductCategoryGroup;
}

/**
 * Bảng ánh xạ ảnh sản phẩm thật nội bộ (/images/products/*).
 * Đã gắn sẵn 10 ảnh thật bạn tải lên:
 * - airpods-pro.jpg
 * - asus-vivobook.webp
 * - asus-zenbook.jpg
 * - apple-watch-ultra-2.jpg
 * - apple-watch-series.png
 * - ipad.jpg
 * - macbook-pro.jpg
 * - macbook-air.png
 * - sony-wh-1000xm5.webp
 * - samsung-galaxy-s.png
 */
export const PRODUCT_MEDIA_MAP: ProductMediaEntry[] = [
  // ===== LAPTOP VĂN PHÒNG / ULTRABOOK =====
  {
    keywords: ['vivobook s 14', 'vivobook s14', 's5406', 'vivobook 16', 'vivobook oled', 'vivobook'],
    src: '/images/products/asus-vivobook.webp',
    badge: 'Laptop AI',
    group: 'laptop-office',
  },
  {
    keywords: ['zenbook 14', 'ux3405', 'asus zenbook', 'zenbook'],
    src: '/images/products/asus-zenbook.jpg',
    badge: 'Trả góp 0%',
    group: 'laptop-office',
  },
  {
    keywords: ['macbook pro 14', 'macbook pro m3', 'macbook pro'],
    src: '/images/products/macbook-pro.jpg',
    badge: 'Apple M3 Pro',
    group: 'laptop-office',
  },
  {
    keywords: ['macbook air', 'macbook'],
    src: '/images/products/macbook-air.png',
    badge: 'Trả góp 0%',
    group: 'laptop-office',
  },

  // ===== LAPTOP GAMING =====
  {
    keywords: ['acer nitro v', 'anv15-51', 'nitro v'],
    src: '/images/products/acer-nitro-v-15.jpg',
    badge: 'Gaming RTX 4050',
    group: 'laptop-gaming',
  },
  {
    keywords: ['hp omen 16', 'omen 16', 'wf0085tx'],
    src: '/images/products/hp-omen-16.jpg',
    badge: 'Gaming RTX 4060',
    group: 'laptop-gaming',
  },
  {
    keywords: ['hp victus 16', 'victus 16', 'r0128tx'],
    src: '/images/products/hp-victus-16.jpg',
    badge: 'Gaming RTX 4050',
    group: 'laptop-gaming',
  },
  {
    keywords: ['asus tuf', 'tuf gaming'],
    src: '/images/products/asus-tuf-gaming.jpg',
    badge: 'Gaming',
    group: 'laptop-gaming',
  },
  {
    keywords: ['asus rog', 'rog strix', 'rog zephyrus'],
    src: '/images/products/asus-rog.jpg',
    badge: 'ROG Gaming',
    group: 'laptop-gaming',
  },
  {
    keywords: ['lenovo legion', 'legion 5', 'loq'],
    src: '/images/products/lenovo-legion.jpg',
    badge: 'Gaming',
    group: 'laptop-gaming',
  },
  {
    keywords: ['msi katana', 'msi cyborg', 'msi thin'],
    src: '/images/products/msi-gaming.jpg',
    badge: 'Gaming',
    group: 'laptop-gaming',
  },
  {
    keywords: ['dell xps', 'dell inspiron', 'dell latitude'],
    src: '/images/products/dell-laptop.jpg',
    badge: 'Trả góp 0%',
    group: 'laptop-office',
  },
  {
    keywords: ['hp pavilion', 'hp envy', 'hp spectre'],
    src: '/images/products/hp-laptop.jpg',
    badge: 'Trả góp 0%',
    group: 'laptop-office',
  },
  {
    keywords: ['thinkpad', 'ideapad', 'yoga'],
    src: '/images/products/lenovo-laptop.jpg',
    badge: 'Trả góp 0%',
    group: 'laptop-office',
  },

  // ===== MÁY TÍNH BẢNG =====
  {
    keywords: ['ipad pro m4', 'ipad air m4', 'ipad pro', 'ipad air', 'ipad'],
    src: '/images/products/ipad.jpg',
    badge: 'Apple M4',
    group: 'tablet',
  },
  {
    keywords: ['galaxy tab'],
    src: '/images/products/galaxy-tab.jpg',
    badge: 'Galaxy AI',
    group: 'tablet',
  },

  // ===== ĐỒNG HỒ THÔNG MINH =====
  {
    keywords: ['apple watch ultra'],
    src: '/images/products/apple-watch-ultra-2.jpg',
    badge: 'Chính hãng',
    group: 'watch',
  },
  {
    keywords: ['apple watch series', 'apple watch se', 'apple watch'],
    src: '/images/products/apple-watch-series.png',
    badge: 'Chính hãng',
    group: 'watch',
  },

  // ===== THIẾT BỊ ÂM THANH =====
  {
    keywords: ['airpods pro', 'airpods'],
    src: '/images/products/airpods-pro.jpg',
    badge: 'Chính hãng',
    group: 'audio',
  },
  {
    keywords: ['sony wh-1000xm5', 'wh-1000xm5', 'tai nghe chụp tai sony'],
    src: '/images/products/sony-wh-1000xm5.webp',
    badge: 'Chống ồn',
    group: 'audio',
  },

  // ===== ĐIỆN THOẠI =====
  {
    keywords: ['iphone 16 pro max', 'iphone 16 pro'],
    src: '/images/products/iphone-16-pro.jpg',
    badge: 'Mới nhất',
    group: 'phone',
  },
  {
    keywords: ['iphone 15 pro max', 'iphone 15 pro', 'iphone 15'],
    src: '/images/products/iphone-15-pro-max.jpg',
    badge: 'Trả góp 0%',
    group: 'phone',
  },
  {
    keywords: ['iphone'],
    src: '/images/products/iphone-default.jpg',
    badge: 'Chính hãng VN/A',
    group: 'phone',
  },
  {
    keywords: ['galaxy s26', 'galaxy s25', 'galaxy s24', 's26 ultra', 's25 ultra', 's24 ultra'],
    src: '/images/products/samsung-galaxy-s.png',
    badge: 'Galaxy AI',
    group: 'phone',
  },
  {
    keywords: ['galaxy z fold', 'galaxy z flip'],
    src: '/images/products/samsung-galaxy-z.jpg',
    badge: 'Galaxy AI',
    group: 'phone',
  },
  {
    keywords: ['samsung galaxy', 'galaxy a'],
    src: '/images/products/samsung-galaxy.jpg',
    badge: 'Galaxy AI',
    group: 'phone',
  },
  {
    keywords: ['xiaomi', 'redmi', 'poco'],
    src: '/images/products/xiaomi-phone.jpg',
    badge: 'Giá tốt',
    group: 'phone',
  },

  // ===== PHỤ KIỆN & THIẾT BỊ NGOẠI VI =====
  {
    keywords: ['mx master 3s', 'mx master'],
    src: '/images/products/logitech-mx-master-3s.jpg',
    badge: 'Bán chạy',
    group: 'mouse',
  },
  {
    keywords: ['logitech lift', 'vertical ergonomic'],
    src: '/images/products/logitech-lift.jpg',
    badge: 'Công thái học',
    group: 'mouse',
  },
  {
    keywords: ['logitech brio', 'brio 4k', 'webcam'],
    src: '/images/products/logitech-brio-4k.jpg',
    badge: '4K Ultra HD',
    group: 'webcam',
  },
  {
    keywords: ['mx mechanical', 'bàn phím', 'keyboard'],
    src: '/images/products/logitech-mx-mechanical.jpg',
    badge: 'Không dây',
    group: 'keyboard',
  },
  {
    keywords: ['samsung 15w', 'super fast wireless', 'sạc không dây'],
    src: '/images/products/samsung-15w-wireless.jpg',
    badge: 'Sạc nhanh 15W',
    group: 'charger',
  },
  {
    keywords: ['cáp usb-c', 'usb-c', 'type-c', 'cáp sạc'],
    src: '/images/products/usb-c-cable.jpg',
    badge: 'Phụ kiện',
    group: 'cable',
  },
];

export function detectProductGroup(productName: string, category?: string | null): ProductCategoryGroup {
  const lower = `${productName} ${category ?? ''}`.toLowerCase();
  const matched = PRODUCT_MEDIA_MAP.find((item) => item.keywords.some((kw) => lower.includes(kw)));
  if (matched) return matched.group;

  if (lower.includes('gaming') && (lower.includes('laptop') || lower.includes('rtx') || lower.includes('gtx'))) {
    return 'laptop-gaming';
  }
  if (
    lower.includes('laptop') ||
    lower.includes('macbook') ||
    lower.includes('ultrabook') ||
    lower.includes('core i') ||
    lower.includes('core ultra') ||
    lower.includes('ryzen')
  ) {
    return 'laptop-office';
  }
  if (lower.includes('watch') || lower.includes('đồng hồ')) return 'watch';
  if (lower.includes('ipad') || lower.includes('tablet') || lower.includes('máy tính bảng')) return 'tablet';
  if (lower.includes('chuột') || lower.includes('mouse')) return 'mouse';
  if (lower.includes('bàn phím') || lower.includes('keyboard')) return 'keyboard';
  if (lower.includes('webcam') || lower.includes('camera')) return 'webcam';
  if (lower.includes('cáp') || lower.includes('cable')) return 'cable';
  if (lower.includes('sạc') || lower.includes('charger')) return 'charger';
  if (lower.includes('tai nghe') || lower.includes('loa') || lower.includes('audio') || lower.includes('airpods')) return 'audio';
  if (lower.includes('điện thoại') || lower.includes('iphone') || lower.includes('galaxy')) return 'phone';
  return 'default';
}

export function getGroupFallbackSrc(group: ProductCategoryGroup): string {
  switch (group) {
    case 'laptop-gaming':
    case 'laptop-office':
      return '/images/products/default-laptop.svg';
    case 'phone':
      return '/images/products/default-phone.svg';
    case 'tablet':
      return '/images/products/default-tablet.svg';
    default:
      return '/images/products/default-accessory.svg';
  }
}

export function resolveProductImage(
  productName: string,
  dbImageUrl?: string | null,
  category?: string | null
): string {
  if (
    dbImageUrl &&
    (dbImageUrl.startsWith('http://') || dbImageUrl.startsWith('https://') || dbImageUrl.startsWith('/images/'))
  ) {
    return dbImageUrl;
  }

  const lower = `${productName} ${category ?? ''}`.toLowerCase();
  const matched = PRODUCT_MEDIA_MAP.find((item) => item.keywords.some((kw) => lower.includes(kw)));
  if (matched) return matched.src;

  return getGroupFallbackSrc(detectProductGroup(productName, category));
}

export function resolveProductBadge(productName: string, category?: string | null): string | null {
  const lower = `${productName} ${category ?? ''}`.toLowerCase();
  const matched = PRODUCT_MEDIA_MAP.find((item) => item.keywords.some((kw) => lower.includes(kw)));
  if (matched) return matched.badge;

  const group = detectProductGroup(productName, category);
  if (group === 'laptop-gaming') return 'Gaming';
  if (group === 'laptop-office') return 'Trả góp 0%';
  if (group === 'phone' && lower.includes('samsung')) return 'Galaxy AI';
  return null;
}

export function getProductVisual(
  productName: string,
  category?: string | null,
  imageUrl?: string | null
) {
  const group = detectProductGroup(productName, category);
  const resolved = resolveProductImage(productName, imageUrl, category);
  const badge = resolveProductBadge(productName, category);
  const fallbackSrc = getGroupFallbackSrc(group);

  const discountByGroup: Record<ProductCategoryGroup, number> = {
    'laptop-gaming': 14,
    'laptop-office': 11,
    phone: 10,
    tablet: 8,
    watch: 10,
    audio: 15,
    mouse: 12,
    keyboard: 12,
    webcam: 10,
    charger: 15,
    cable: 10,
    default: 10,
  };

  return {
    imageUrl: resolved,
    src: resolved,
    gallery: [resolved],
    badge,
    fallbackSrc,
    group,
    discountPercent: discountByGroup[group] ?? 0,
  };
}
