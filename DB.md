# Database

Tài liệu này mô tả schema PostgreSQL và migration của Booking Sport App.
Tài liệu API được tách riêng tại [API.md](./API.md).

## 1. Thông tin chung

- Database: PostgreSQL 16.
- ORM: TypeORM.
- Schema được tạo/cập nhật bằng migration; không dùng `synchronize`.
- Booking dùng `timestamptz` và phải có timezone.
- Múi giờ vận hành của venue: `Asia/Ho_Chi_Minh`.
- ID của các bản ghi chính là UUID.

## 2. Mô hình quan hệ

```text
Provider 1 ──── N Venue 1 ──── N Court N ──── 1 Category
                              │
                              └──── N Booking N ──── 1 User

User 1 ──── N RefreshToken
```

- `Provider`: đơn vị vận hành hoặc chuỗi sân.
- `Venue`: cơ sở cụ thể, có địa chỉ và giờ mở cửa.
- `Court`: sân có thể được đặt, có giá thường và khung giờ cao điểm.
- `Category`: loại thể thao của sân.
- `Booking`: một lần đặt một court trong khoảng `[startAt, endAt)`.
- `RefreshToken`: token refresh đã băm, dùng cho rotation/revocation.

## 3. Bảng dữ liệu

### `users`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID user |
| `fullName` | `varchar(255)` | NOT NULL | Họ tên |
| `email` | `varchar(255)` | UNIQUE, NOT NULL | Email đăng nhập |
| `phone` | `varchar(20)` | UNIQUE, NOT NULL | Số điện thoại |
| `passwordHash` | TEXT | NOT NULL, `select: false` | Mật khẩu đã băm |
| `role` | ENUM | NOT NULL | `CUSTOMER`, `STAFF`, `ADMIN` |
| `createdAt`, `updatedAt` | TIMESTAMP | NOT NULL | Thời gian tạo/cập nhật |

### `providers`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID provider |
| `name` | `varchar(255)` | NOT NULL | Tên đơn vị |
| `address` | `varchar(255)` | NOT NULL | Địa chỉ |
| `phoneNumber` | `varchar(30)` | NULL | Số điện thoại |
| `description` | TEXT | NULL | Mô tả |
| `imageUrl` | `varchar(500)` | NULL | Ảnh đại diện |
| `status` | ENUM | NOT NULL, mặc định `ACTIVE` | `ACTIVE`, `INACTIVE` |
| `createdAt`, `updatedAt` | TIMESTAMP | NOT NULL | Thời gian tạo/cập nhật |

### `venues`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID cơ sở |
| `providerId` | UUID | FK `providers.id`, NOT NULL | Provider sở hữu |
| `name` | `varchar(255)` | NOT NULL | Tên cơ sở |
| `address` | `varchar(500)` | NOT NULL | Địa chỉ |
| `openTime` | TIME | NOT NULL, mặc định `06:00` | Giờ mở cửa |
| `closeTime` | TIME | NOT NULL, mặc định `22:00` | Giờ đóng cửa |
| `phoneNumber`, `description`, `imageUrl` | — | NULL | Thông tin bổ sung |
| `status` | ENUM | NOT NULL | `ACTIVE`, `INACTIVE` |
| `createdAt`, `updatedAt` | TIMESTAMP | NOT NULL | Thời gian tạo/cập nhật |

Unique: `(providerId, name)`.

### `categories`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID category |
| `slug` | `varchar(100)` | UNIQUE, NOT NULL | Slug |
| `name` | `varchar(255)` | NOT NULL | Tên hiển thị |
| `description` | TEXT | NULL | Mô tả |
| `createdAt`, `updatedAt` | TIMESTAMP | NOT NULL | Thời gian tạo/cập nhật |

### `courts`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID sân |
| `venueId` | UUID | FK `venues.id`, NOT NULL | Cơ sở chứa sân |
| `categoryId` | UUID | FK `categories.id`, NOT NULL | Loại thể thao |
| `name` | `varchar(255)` | NOT NULL | Tên sân |
| `description` | TEXT | NULL | Mô tả |
| `basePrice` | INTEGER | NOT NULL, `>= 0` | Giá cơ bản/giờ |
| `capacity` | INTEGER | NOT NULL, `>= 1` | Sức chứa |
| `peakPrice` | INTEGER | NULL, `>= 0` | Giá cao điểm |
| `peakStart`, `peakEnd` | TIME | NULL | Khung giờ cao điểm |
| `status` | ENUM | NOT NULL | `ACTIVE`, `INACTIVE`, `MAINTENANCE` |
| `createdAt`, `updatedAt` | TIMESTAMP | NOT NULL | Thời gian tạo/cập nhật |

Unique: `(venueId, name)`. `peakStart` và `peakEnd` phải cùng có hoặc cùng
không có; khi không có cấu hình cao điểm, giá dùng `basePrice`.

### `bookings`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID booking |
| `userId` | UUID | FK `users.id`, NOT NULL | Người đặt |
| `courtId` | UUID | FK `courts.id`, NOT NULL | Sân được đặt |
| `startAt`, `endAt` | TIMESTAMPTZ | NOT NULL | Khoảng thời gian |
| `quantity` | INTEGER | NOT NULL, mặc định `1` | Số lượng |
| `unitPrice`, `totalPrice` | DECIMAL(12,2) | NOT NULL | Giá snapshot |
| `status` | ENUM | NOT NULL | `HELD`, `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED`, `EXPIRED` |
| `expiresAt` | TIMESTAMPTZ | NULL | Hạn giữ chỗ |
| `note` | TEXT | NULL | Ghi chú |
| `cancelledAt`, `cancellationFee`, `cancellationReason` | — | NULL | Thông tin hủy |
| `confirmedAt`, `rejectedAt`, `rejectionReason` | — | NULL | Thông tin xử lý |
| `createdAt`, `updatedAt` | TIMESTAMPTZ | NOT NULL | Thời gian tạo/cập nhật |

Index chính:

```text
(courtId, startAt, endAt)
(userId, createdAt)
(status, createdAt)
(expiresAt) WHERE status = 'HELD'
```

Constraint `ex_bookings_court_time` dùng PostgreSQL GiST exclusion để chống
overlap trên cùng court khi status là `HELD`, `PENDING` hoặc `CONFIRMED`.
Luồng tạo booking dùng advisory transaction lock theo `courtId`.

### `refresh_tokens`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID bản ghi |
| `userId` | UUID | FK `users.id` CASCADE | User sở hữu |
| `tokenHash` | `varchar(64)` | UNIQUE, NOT NULL | Hash refresh token |
| `familyId` | `varchar(64)` | NOT NULL, INDEX | Nhóm token rotation |
| `expiresAt` | TIMESTAMPTZ | NOT NULL | Hạn token |
| `familyExpiresAt` | TIMESTAMPTZ | NOT NULL | Hạn cả family |
| `usedAt`, `revokedAt` | TIMESTAMPTZ | NULL | Trạng thái token |
| `claims` | JSONB | NULL | Claims bổ sung |
| `createdAt` | TIMESTAMPTZ | NOT NULL | Thời gian tạo |

## 4. Migration

```bash
cd backend
npm run migration:show
npm run migration:run
npm run migration:revert
```

Thứ tự migration hiện tại:

1. Tạo schema users/providers/categories/venues/courts/bookings.
2. Tạo exclusion constraint chống booking trùng thời gian.
3. Tạo rồi xóa `court_pricing_rules` khi chuyển sang peak pricing trên court.
4. Thêm giờ mở/đóng cửa cho venue.
5. Tạo `refresh_tokens`.
6. Xóa `staff_scopes`.
7. Thêm `phone` cho users.
8. Thêm `cancellationReason` cho bookings.
9. Thêm `peakPrice`, `peakStart`, `peakEnd` cho courts.
10. Thêm `status` cho providers.

Chi tiết endpoint, request/response, quyền truy cập và lỗi HTTP xem tại
[API.md](./API.md).
