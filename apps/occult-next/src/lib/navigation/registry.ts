/**
 * The single navigation registry. Every shell surface renders from this list, and
 * `owner` records which implementation actually serves a destination today.
 */
export type RouteOwner = 'svelte' | 'legacy';
export type NavId = 'home' | 'tu-vi' | 'bat-tu' | 'kinh-dich';

export interface NavItem {
  id: NavId;
  label: string;
  href: string;
  owner: RouteOwner;
  /** Path prefixes that mark this item as current, besides `href` itself. */
  alsoActiveOn: readonly string[];
}

export const PRIMARY_NAV: readonly NavItem[] = [
  { id: 'home', label: 'Trang chủ', href: '/', owner: 'svelte', alsoActiveOn: [] },
  { id: 'tu-vi', label: 'Tử Vi', href: '/tu-vi', owner: 'svelte', alsoActiveOn: ['/legacy/tu-vi'] },
  { id: 'bat-tu', label: 'Bát Tự', href: '/bat-tu', owner: 'legacy', alsoActiveOn: ['/bazi'] },
  { id: 'kinh-dich', label: 'Kinh Dịch', href: '/kinh-dich', owner: 'svelte', alsoActiveOn: [] }
];

/** The complete Tử Vi application that is still React until its modules migrate. */
export const FULL_TU_VI = {
  href: '/legacy/tu-vi',
  label: 'Mở bản phân tích đầy đủ',
  modules: 'Cung tổng quan, lục trục năm, Đại Vận, Lưu Nguyệt, luận giải AI, xuất TXT'
} as const;

export const KINH_DICH_ARTICLES = [
  { href: '/kinh-dich/luc-hao-co-ban', tier: 'Tầng 1 · Nền tảng', title: 'Luận giải căn bản', han: '基', description: 'Ngũ Hành sinh khắc, Lục Thân, Thế–Ứng, Dụng Thần và cách đo Vượng–Suy qua một quẻ hoàn chỉnh.' },
  { href: '/kinh-dich/luc-hao-nang-cao', tier: 'Tầng 2 · Nâng cao', title: 'Luận giải nâng cao', han: '進', description: 'Hào động, biến quái, Tuần Không, Phục–Phi thần, Nhật–Nguyệt và các quan hệ Hợp–Xung–Hội cục.' },
  { href: '/kinh-dich/luc-hao-dai-thanh', tier: 'Tầng 3 · Đại thành', title: 'Luận giải đại thành', han: '成', description: 'Bài nâng cao tiếp theo của thư viện Lục Hào.' }
] as const;

export function isActive(item: NavItem, pathname: string): boolean {
  if (item.href === '/') return pathname === '/';
  return [item.href, ...item.alsoActiveOn].some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

/**
 * Legacy destinations are separate documents served by Nginx. `rel="external"` keeps
 * the client router and the prerender crawler away from them.
 */
export const EXTERNAL_LINK = { rel: 'external', 'data-sveltekit-reload': true } as const;

export function linkAttributes(owner: RouteOwner): Partial<typeof EXTERNAL_LINK> {
  return owner === 'legacy' ? EXTERNAL_LINK : {};
}
