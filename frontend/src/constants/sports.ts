export const ALL_SPORTS_OPTION = 'Tất cả';

export const SPORTS = [
  'Cầu lông',
  'Pickleball',
  'Bóng đá mini',
  'Tennis',
] as const;

export interface LandingCategoryItem {
  readonly icon: string;
  readonly name: string;
  readonly detail: string;
}

export const LANDING_CATEGORIES: readonly LandingCategoryItem[] = [
  { icon: '◈', name: 'Cầu lông', detail: 'Sân trong nhà, nhiều khung giờ' },
  { icon: '◇', name: 'Pickleball', detail: 'Không gian mới, đặt nhanh' },
  { icon: '○', name: 'Bóng đá mini', detail: 'Sân 5 người cho cả đội' },
  { icon: '△', name: 'Tennis', detail: 'Sân đẹp, lịch rõ ràng' },
];

export const LANDING_BENEFITS: readonly (readonly [string, string, string])[] = [
  ['01', 'Đặt sân dễ dàng', 'Tìm venue, chọn sân và khung giờ chỉ trong vài bước.'],
  ['02', 'Lịch trống minh bạch', 'Xem giờ đã kín theo từng sân trước khi quyết định.'],
  ['03', 'Giá rõ ràng', 'Biết trước mức giá và theo dõi booking ở một nơi.'],
  ['04', 'Luôn chủ động', 'Nhận thông tin trạng thái và quản lý lịch đã đặt.'],
];
