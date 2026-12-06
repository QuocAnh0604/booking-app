# Database và API

Tài liệu này mô tả schema PostgreSQL và API hiện tại của Booking Sport App.

## 1. Thông tin chung

- Base URL: `/api`
- Database: PostgreSQL 16.
- ORM: TypeORM.
- Schema được tạo/cập nhật bằng migration; không dùng `synchronize`.
- Thời gian booking dùng `timestamptz` và phải có timezone. Múi giờ hiển thị/nghiệp vụ venue: `Asia/Ho_Chi_Minh`.
- ID của các bản ghi chính là UUID.
- Ngoại trừ các endpoint có `@Public()`, API yêu cầu access token:

```http
Authorization: Bearer <access-token>
```

`@Can.Anyone()` trong project có nghĩa là user đã xác thực, không phải endpoint public.

## 2. Mô hình quan hệ

```text
Provider 1 ──── N Venue 1 ──── N Court N ──── 1 Category
                              │
                              └──── N Booking N ──── 1 User

User 1 ──── N RefreshToken
```

- `Provider`: đơn vị vận hành hoặc chuỗi sân.
- `Venue`: cơ sở cụ thể, có địa chỉ và giờ mở cửa.
- `Court`: sân có thể được đặt, có giá thường và khung giờ cao điểm riêng.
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
| `passwordHash` | TEXT | NOT NULL, `select: false` | Mật khẩu đã băm |
| `role` | ENUM | NOT NULL | `CUSTOMER`, `STAFF`, `ADMIN` |
| `createdAt` | TIMESTAMP | NOT NULL | Thời điểm tạo |
| `updatedAt` | TIMESTAMP | NOT NULL | Thời điểm cập nhật |

Quan hệ: `users` có nhiều `bookings` và `refresh_tokens`. Xóa user bị giới hạn nếu còn booking (`ON DELETE RESTRICT`).

### `providers`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID provider |
| `name` | `varchar(255)` | NOT NULL | Tên đơn vị |
| `address` | `varchar(255)` | NOT NULL | Địa chỉ liên hệ/trụ sở |
| `phoneNumber` | `varchar(30)` | NULL | Số điện thoại |
| `description` | TEXT | NULL | Mô tả |
| `imageUrl` | `varchar(500)` | NULL | Ảnh đại diện |
| `status` | ENUM | NOT NULL, mặc định `ACTIVE` | `ACTIVE`, `INACTIVE` (ẩn) |
| `createdAt` | TIMESTAMP | NOT NULL | Thời điểm tạo |
| `updatedAt` | TIMESTAMP | NOT NULL | Thời điểm cập nhật |

Provider `INACTIVE` ẩn toàn bộ venue và court của nó với khách (xem mục "Ẩn / hiện" bên dưới).

### `venues`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID cơ sở |
| `providerId` | UUID | FK `providers.id`, NOT NULL | Provider sở hữu |
| `name` | `varchar(255)` | NOT NULL | Tên cơ sở |
| `address` | `varchar(500)` | NOT NULL | Địa chỉ khách đến chơi |
| `openTime` | TIME | NOT NULL, mặc định `06:00` | Giờ mở cửa |
| `closeTime` | TIME | NOT NULL, mặc định `22:00` | Giờ đóng cửa |
| `phoneNumber` | `varchar(30)` | NULL | Hotline cơ sở |
| `description` | TEXT | NULL | Mô tả |
| `imageUrl` | `varchar(500)` | NULL | Ảnh cơ sở: đường dẫn do `POST /api/uploads/images` trả về (vd `/uploads/<uuid>.png`) hoặc một URL tuyệt đối |
| `status` | ENUM | NOT NULL | `ACTIVE`, `INACTIVE` |
| `createdAt` | TIMESTAMP | NOT NULL | Thời điểm tạo |
| `updatedAt` | TIMESTAMP | NOT NULL | Thời điểm cập nhật |

Unique: `(providerId, name)`. `INACTIVE` là ẩn venue. Xóa là xóa cứng, bị chặn (`409`) khi venue còn court.

### `categories`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID category |
| `slug` | `varchar(100)` | UNIQUE, NOT NULL | Slug chữ thường, ví dụ `badminton` |
| `name` | `varchar(255)` | NOT NULL | Tên hiển thị |
| `description` | TEXT | NULL | Mô tả |
| `createdAt` | TIMESTAMP | NOT NULL | Thời điểm tạo |
| `updatedAt` | TIMESTAMP | NOT NULL | Thời điểm cập nhật |

### `courts`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID sân |
| `venueId` | UUID | FK `venues.id`, NOT NULL | Cơ sở chứa sân |
| `categoryId` | UUID | FK `categories.id`, NOT NULL | Loại thể thao |
| `name` | `varchar(255)` | NOT NULL | Tên sân |
| `description` | TEXT | NULL | Mô tả |
| `basePrice` | INTEGER | NOT NULL, mặc định `0` | Giá cơ bản/giờ, VND |
| `capacity` | INTEGER | NOT NULL, mặc định `1` | Sức chứa |
| `peakPrice` | INTEGER | NULL, `>= 0` | Giá/giờ trong khung cao điểm, VND |
| `peakStart` | TIME | NULL | Giờ bắt đầu cao điểm (giờ Việt Nam) |
| `peakEnd` | TIME | NULL | Giờ kết thúc cao điểm |
| `status` | ENUM | NOT NULL | `ACTIVE`, `INACTIVE`, `MAINTENANCE` |
| `createdAt` | TIMESTAMP | NOT NULL | Thời điểm tạo |
| `updatedAt` | TIMESTAMP | NOT NULL | Thời điểm cập nhật |

Unique: `(venueId, name)`. Court `INACTIVE` hoặc `MAINTENANCE` không thể tạo booking mới. Xóa là xóa cứng, bị chặn (`409`) khi court đã có booking.

**Ẩn / hiện.** Khách chỉ thấy và đặt được một court khi court, venue chứa nó và provider của venue đều `ACTIVE`. Ẩn provider hoặc venue không đổi `status` của các court con, nên hiện lại thì mọi thứ trở về như cũ. Booking đã có của mục bị ẩn được giữ nguyên.

Constraint: `peakStart` và `peakEnd` phải cùng có hoặc cùng không có, và `peakStart < peakEnd` (không vắt qua nửa đêm). Thiếu `peakPrice` hoặc khung giờ thì mọi giờ tính `basePrice`.

### `bookings`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID booking |
| `userId` | UUID | FK `users.id`, NOT NULL | Người đặt |
| `courtId` | UUID | FK `courts.id`, NOT NULL | Sân được đặt |
| `startAt` | TIMESTAMPTZ | NOT NULL | Bắt đầu |
| `endAt` | TIMESTAMPTZ | NOT NULL | Kết thúc |
| `quantity` | INTEGER | NOT NULL, mặc định `1` | Số lượng |
| `unitPrice` | DECIMAL(12,2) | NOT NULL | Giá một đơn vị tại thời điểm đặt |
| `totalPrice` | DECIMAL(12,2) | NOT NULL | Tổng tiền snapshot |
| `expiresAt` | TIMESTAMPTZ | NULL | Hạn giữ chỗ |
| `status` | ENUM | NOT NULL | `HELD`, `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED`, `EXPIRED` |
| `note` | TEXT | NULL | Ghi chú |
| `cancellationFee` | DECIMAL(12,2) | NULL | Phí hủy |
| `cancelledAt` | TIMESTAMPTZ | NULL | Thời điểm hủy |
| `cancellationReason` | TEXT | NULL | Lý do hủy (staff/admin nhập) |
| `confirmedAt` | TIMESTAMPTZ | NULL | Thời điểm xác nhận |
| `rejectedAt` | TIMESTAMPTZ | NULL | Thời điểm từ chối |
| `rejectionReason` | TEXT | NULL | Lý do từ chối |
| `createdAt` | TIMESTAMPTZ | NOT NULL | Thời điểm tạo |
| `updatedAt` | TIMESTAMPTZ | NOT NULL | Thời điểm cập nhật |

Index chính:

```text
(courtId, startAt, endAt)
(userId, createdAt)
(status, createdAt)
(expiresAt) WHERE status = 'HELD'
```

Constraint `ex_bookings_court_time` dùng PostgreSQL GiST exclusion để không cho phép hai booking cùng court bị overlap khi status là `HELD`, `PENDING` hoặc `CONFIRMED`.

Luồng tạo booking dùng advisory transaction lock theo `courtId`, chuyển hold quá hạn sang `EXPIRED` trước khi insert rồi mới lưu booking.

### `refresh_tokens`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | ID bản ghi |
| `userId` | UUID | FK `users.id` CASCADE | User sở hữu |
| `tokenHash` | `varchar(64)` | UNIQUE, NOT NULL | Hash của refresh token |
| `familyId` | `varchar(64)` | NOT NULL, INDEX | Nhóm rotation |
| `expiresAt` | TIMESTAMPTZ | NOT NULL | Hạn token |
| `familyExpiresAt` | TIMESTAMPTZ | NOT NULL | Hạn cả family |
| `usedAt` | TIMESTAMPTZ | NULL | Token đã dùng |
| `revokedAt` | TIMESTAMPTZ | NULL | Token/family bị thu hồi |
| `claims` | JSONB | NULL | Claims bổ sung |
| `createdAt` | TIMESTAMPTZ | NOT NULL | Thời điểm tạo |

Migration `1795415917505-DropStaffScopes.ts` đã xóa bảng `staff_scopes`; bảng này không còn là schema hiện tại.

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
3. Tạo `court_pricing_rules` (đã xóa ở bước 10).
4. Thêm giờ mở/đóng cửa cho venue.
5. Tạo `refresh_tokens`.
6. Xóa `staff_scopes`.
7. Thêm `phone` cho users.
8. Thêm `cancellationReason` cho bookings.
9. Thêm `peakPrice`, `peakStart`, `peakEnd` cho courts.
10. Xóa `court_pricing_rules`: giá chỉ còn giá thường + khung cao điểm của sân.
11. Thêm `status` cho providers.

## 5. Quy ước API chung

- Request body dư field bị từ chối do `ValidationPipe` dùng `whitelist` và `forbidNonWhitelisted`.
- UUID path parameter được kiểm tra bằng `ParseUUIDPipe`.
- Response lỗi theo exception của NestJS, thường có `statusCode`, `message`, `error`.
- Giá tiền trong response booking thường là chuỗi decimal với hai chữ số thập phân.
- List venues/courts trả pagination; các list provider/category/user/booking hiện trả mảng.

Pagination response:

```json
{
  "items": [],
  "total": 0,
  "page": 1,
  "limit": 20
}
```

## 6. API authentication

### `POST /api/auth/register`

Public. Tạo customer.

Input:

```json
{
  "fullName": "Nguyễn An",
  "email": "an@example.com",
  "password": "Customer@123",
  "confirmPassword": "Customer@123"
}
```

Output `201`: public user, không chứa `passwordHash`.

```json
{
  "id": "<user-uuid>",
  "fullName": "Nguyễn An",
  "email": "an@example.com",
  "role": "CUSTOMER",
  "createdAt": "2026-12-03T10:00:00.000Z",
  "updatedAt": "2026-12-03T10:00:00.000Z"
}
```

### `POST /api/auth/login`

Public.

Input:

```json
{ "email": "an@example.com", "password": "Customer@123" }
```

Output `200`: object token do thư viện authentication tạo, gồm access token và refresh token.

### `POST /api/auth/refresh`

Public.

Input:

```json
{ "refreshToken": "<refresh-token>" }
```

Output `200`: cặp token mới.

### `POST /api/auth/logout`

Public, nhưng cần refresh token hợp lệ.

Input:

```json
{ "refreshToken": "<refresh-token>" }
```

Output: `204 No Content`.

### `GET /api/auth/me`

Authenticated. Output `200`: public user hiện tại, không có `passwordHash`.

## 7. API providers

### `POST /api/providers`

Quyền: `STAFF`, `ADMIN`.

Input:

```json
{
  "name": "Smash Zone",
  "address": "123 Nguyễn Văn Linh",
  "phoneNumber": "028 1234 5678",
  "description": "Chuỗi sân thể thao",
  "imageUrl": "https://example.com/provider.jpg"
}
```

Output `201`: provider vừa tạo.

### `GET /api/providers`

Quyền: authenticated. Output `200`: `Provider[]`, mỗi provider có thể kèm relation `venues`.

### `GET /api/providers/:id`

Quyền: authenticated. Output `200`: một provider; `404` nếu không tồn tại.

### `PATCH /api/providers/:id`

Quyền: `STAFF`, `ADMIN`. Input là một phần của payload tạo provider. Output `200`: provider sau cập nhật.

### `PATCH /api/providers/:id/activate` · `PATCH /api/providers/:id/deactivate`

Quyền: `STAFF`, `ADMIN`. Hiện / ẩn provider. Ẩn provider thì venue và court của nó cũng ẩn với khách. Output `200`: provider với `status` mới.

### `DELETE /api/providers/:id`

Quyền: `STAFF`, `ADMIN`. Xóa thất bại với `409` nếu provider còn venue. Output `200`: provider vừa xóa.

## 8. API categories

### `POST /api/categories`

Quyền: `STAFF`, `ADMIN`.

Input:

```json
{
  "slug": "pickleball",
  "name": "Pickleball",
  "description": "Sân pickleball"
}
```

Output `201`: category vừa tạo.

### `GET /api/categories`

Quyền: authenticated. Output `200`: `Category[]`, sắp xếp theo `name`.

### `GET /api/categories/:id`

Quyền: authenticated. Output `200`: category kèm relation `courts`.

### `PATCH /api/categories/:id`

Quyền: `STAFF`, `ADMIN`. Input là một phần của payload tạo category. Output `200`: category sau cập nhật.

### `DELETE /api/categories/:id`

Quyền: `STAFF`, `ADMIN`. Không xóa nếu category còn court. Output `200`:

```json
{ "message": "Category deleted successfully" }
```

## 9. API venues

### `POST /api/venues`

Quyền: `STAFF`, `ADMIN`.

Input:

```json
{
  "providerId": "<provider-uuid>",
  "name": "Smash Zone District 7",
  "address": "123 Nguyễn Văn Linh, Quận 7",
  "openTime": "06:00",
  "closeTime": "22:00",
  "phoneNumber": "028 2222 3333",
  "description": "Cơ sở trong nhà",
  "imageUrl": "/uploads/178e16c8-0f71-4f61-b790-36e067e5aa04.png"
}
```

Output `201`: venue vừa tạo.

### `GET /api/venues`

Quyền: authenticated. Query:

```text
?page=1&limit=20&providerId=<uuid>&search=smash&includeInactive=true
```

Output `200`:

```json
{
  "items": [
    {
      "id": "<venue-uuid>",
      "providerId": "<provider-uuid>",
      "name": "Smash Zone District 7",
      "address": "123 Nguyễn Văn Linh, Quận 7",
      "openTime": "06:00:00",
      "closeTime": "22:00:00",
      "status": "ACTIVE"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

Mặc định list chỉ trả venue `ACTIVE` có provider `ACTIVE`. `includeInactive=true` trả cả venue bị ẩn, chỉ có tác dụng với `STAFF`, `ADMIN`. Mỗi item kèm `provider` (có `status`).

### `GET /api/venues/:id`

Quyền: authenticated. Output `200`: venue kèm `provider` và `courts`. Với khách, venue hoặc provider bị ẩn trả `404`. `STAFF`, `ADMIN` xem được cả venue bị ẩn.

### `PATCH /api/venues/:id`

Quyền: `STAFF`, `ADMIN`. Input là một phần của payload tạo venue. Output `200`: venue sau cập nhật.

### `PATCH /api/venues/:id/activate`

Quyền: `STAFF`, `ADMIN`. Output `200`: venue với `status: ACTIVE`.

### `PATCH /api/venues/:id/deactivate`

Quyền: `STAFF`, `ADMIN`. Ẩn venue (`status: INACTIVE`), các court của nó cũng ẩn với khách. Output `200`: venue sau cập nhật.

### `DELETE /api/venues/:id`

Quyền: `STAFF`, `ADMIN`. Xóa cứng. Trả `409` nếu venue còn court, khi đó dùng `deactivate`. Output `200`: venue vừa xóa.

## 10. API courts

### `POST /api/courts`

Quyền: `STAFF`, `ADMIN`.

Input:

```json
{
  "venueId": "<venue-uuid>",
  "categoryId": "<category-uuid>",
  "name": "Badminton 01",
  "description": "Sân tiêu chuẩn",
  "basePrice": 100000,
  "capacity": 4
}
```

Output `201`: court vừa tạo.

### `GET /api/courts`

Quyền: authenticated. Query:

```text
?page=1&limit=20&venueId=<uuid>&categoryId=<uuid>&status=ACTIVE&search=badminton&includeInactive=true
```

Output `200`: pagination response, item kèm `venue` và `category`. Mặc định chỉ trả court mà khách thấy được (court, venue, provider đều `ACTIVE`). `status` và `includeInactive=true` chỉ có tác dụng với `STAFF`, `ADMIN`; với khách hai tham số này bị bỏ qua.

### `GET /api/courts/:id`

Quyền: authenticated. Output `200`: court kèm venue/provider và category. Với khách, court bị ẩn (hoặc venue / provider bị ẩn) trả `404`. `STAFF`, `ADMIN` xem được cả court bị ẩn.

### `PATCH /api/courts/:id`

Quyền: `STAFF`, `ADMIN`. Input là một phần của payload tạo court. Output `200`: court sau cập nhật.

### `PATCH /api/courts/:id/activate`

Quyền: `STAFF`, `ADMIN`. Output `200`: court với `status: ACTIVE`.

### `PATCH /api/courts/:id/deactivate`

Quyền: `STAFF`, `ADMIN`. Ẩn court (`status: INACTIVE`). Output `200`: court sau cập nhật.

### `PATCH /api/courts/:id/maintenance`

Quyền: `STAFF`, `ADMIN`. Output `200`: court với `status: MAINTENANCE`.

### `DELETE /api/courts/:id`

Quyền: `STAFF`, `ADMIN`. Xóa cứng. Trả `409` nếu court đã có booking, khi đó dùng `deactivate`. Output `200`: court vừa xóa.

### `GET /api/courts/:id/availability?date=YYYY-MM-DD`

Quyền: authenticated.

Output `200`:

```json
{
  "courtId": "<court-uuid>",
  "date": "2026-12-01",
  "openTime": "06:00:00",
  "closeTime": "22:00:00",
  "busy": [
    {
      "startAt": "2026-12-01T10:00:00.000Z",
      "endAt": "2026-12-01T11:00:00.000Z",
      "status": "CONFIRMED"
    }
  ]
}
```

`date` phải có format `YYYY-MM-DD`. Endpoint tự expire các hold quá hạn của court trước khi truy vấn.

## 11. API giá

### `GET /api/courts/:id/price?startAt=...&endAt=...`

Quyền: authenticated. Xem trước giá của một khung giờ, đúng con số booking sẽ lưu. Phút nằm trong khung cao điểm `[peakStart, peakEnd)` của sân (giờ Việt Nam, mọi ngày) tính theo `peakPrice`, phần còn lại theo `basePrice`.

Output `200`:

```json
{
  "courtId": "<court-uuid>",
  "basePrice": 220000,
  "peakPrice": 300000,
  "hours": 2,
  "peakHours": 1,
  "unitPrice": 260000,
  "totalPrice": 520000
}
```

## 12. API bookings

### `POST /api/bookings/hold`

Quyền: authenticated user có thể tạo booking.

Input:

```json
{
  "courtId": "<court-uuid>",
  "startAt": "2026-12-05T18:00:00+07:00",
  "endAt": "2026-12-05T20:00:00+07:00",
  "quantity": 1,
  "note": "Đặt sân buổi tối"
}
```

Output `201`: booking với `status: HELD`, `expiresAt` sau 10 phút và snapshot giá.

### `POST /api/bookings`

Input giống `/hold`. Output `201`: booking với `status: PENDING`, không có hạn hold (`expiresAt: null`).

Backend tự tính `unitPrice` và `totalPrice`; client không được gửi giá.

### `PATCH /api/bookings/:id/submit-hold`

Quyền: chủ booking. Chuyển `HELD` thành `PENDING`, xóa `expiresAt`.

Input: không có body. Output `200`: booking sau cập nhật.

### `GET /api/bookings`

Quyền: authenticated. Customer nhận booking của mình; staff/admin nhận toàn bộ booking theo policy hiện tại.

Output `200`: `Booking[]`, thường kèm `user`, `court`, `court.venue`, `court.category`.

### `GET /api/bookings/management`

Quyền: `STAFF`, `ADMIN`. Output `200`: toàn bộ booking kèm các relation quản lý.

### `GET /api/bookings/:id`

Quyền: chủ booking, `STAFF` hoặc `ADMIN`. Output `200`: booking chi tiết. Không có quyền trả `403`; không tồn tại trả `404`.

### `PATCH /api/bookings/:id/confirm`

Quyền: `STAFF`, `ADMIN`. Không có body. Chỉ cho phép booking `HELD` hoặc `PENDING`; output `200` với `status: CONFIRMED`, `confirmedAt` được set.

### `PATCH /api/bookings/:id/reject`

Quyền: `STAFF`, `ADMIN`. Body tùy chọn `{ "reason": "Sân bảo trì" }`, lưu vào `rejectionReason`. Output `200` với `status: REJECTED`, `rejectedAt` được set.

### `PATCH /api/bookings/:id/cancel`

Quyền: chủ booking, `STAFF` hoặc `ADMIN` theo policy. Body tùy chọn `{ "reason": "Mất điện" }`, lưu vào `cancellationReason`. Output `200` với:

```json
{
  "status": "CANCELLED",
  "cancelledAt": "2026-12-05T10:00:00.000Z",
  "cancellationFee": "30000.00"
}
```

Phí hủy hiện tại: miễn phí nếu còn ít nhất 24 giờ, 30% nếu còn từ 6 đến dưới 24 giờ, 100% nếu còn dưới 6 giờ. Không hủy sau thời điểm bắt đầu.

### `PATCH /api/bookings/:id`

Quyền: `ADMIN`. Dùng để chỉnh booking và tính lại giá. Không được dùng `status: CANCELLED`; phải dùng endpoint cancel.

Input có thể gồm một phần của:

```json
{
  "courtId": "<court-uuid>",
  "startAt": "2026-12-05T18:00:00+07:00",
  "endAt": "2026-12-05T20:00:00+07:00",
  "quantity": 1,
  "note": "Cập nhật lịch",
  "status": "CONFIRMED",
  "rejectionReason": null
}
```

Output `200`: booking sau cập nhật.

### `DELETE /api/bookings/:id`

Quyền: `ADMIN`. Output `200`:

```json
{ "message": "Booking deleted successfully" }
```

### `GET /api/bookings/reports/summary?year=2026&month=11`

Quyền: `STAFF`, `ADMIN`. Dữ liệu cho trang Báo cáo. `year` từ 2000 đến 2100, bỏ trống dùng năm hiện tại. `month` từ 1 đến 12, bỏ trống là cả năm.

Mọi số liệu nhóm theo `startAt` (ngày sử dụng sân) theo giờ `Asia/Ho_Chi_Minh` và được tính bằng aggregate trong PostgreSQL. Doanh thu là tổng `totalPrice` của booking `CONFIRMED`, không cộng phí huỷ.

Output `200` (xem cả năm):

```json
{
  "year": 2026,
  "month": null,
  "statusCounts": { "HELD": 0, "PENDING": 5, "CONFIRMED": 3, "REJECTED": 3, "CANCELLED": 11, "EXPIRED": 2 },
  "total": 24,
  "monthly": [{ "month": 1, "count": 0 }, "… đủ 12 tháng"],
  "revenue": 886333.33,
  "dailyRevenue": null,
  "years": [2026]
}
```

Khi có `month`: `monthly` là `null` và `dailyRevenue` có một phần tử cho mỗi ngày trong tháng, dạng `{ "day": 3, "revenue": 520000 }`. `years` là các năm có booking, mới nhất trước, luôn có năm hiện tại.

### `GET /api/bookings/reports/status`

Endpoint cũ, frontend không còn dùng.

Quyền: `STAFF`, `ADMIN`. Output `200`:

```json
[
  { "status": "PENDING", "count": 5 },
  { "status": "CONFIRMED", "count": 12 }
]
```

### `GET /api/bookings/reports/monthly?year=2026`

Endpoint cũ, frontend không còn dùng. Quyền: `STAFF`, `ADMIN`. `year` là số nguyên từ 2000 đến 2100; nếu bỏ trống dùng năm hiện tại.

Output `200`:

```json
[
  { "month": "2026-01", "count": 20 },
  { "month": "2026-02", "count": 31 }
]
```

## 13. API users

### `GET /api/user`

Quyền: theo `UserPolicy.list`, hiện dành cho user có quyền quản lý. Output `200`: `PublicUser[]`, không có `passwordHash`.

### `GET /api/user/:id`

Quyền: theo `UserPolicy.access`. Output `200`: public user.

### `PATCH /api/user/:id`

Quyền: theo `UserPolicy.access`.

Input:

```json
{
  "fullName": "Nguyễn An Updated",
  "email": "an.updated@example.com",
  "phone": "0912000001",
  "role": "STAFF"
}
```

Mọi field đều tùy chọn. Chỉ `ADMIN` được đổi `role`, user khác gửi `role` nhận `403`. Output `200`: public user sau cập nhật.

### `DELETE /api/user/:id`

Quyền: theo `UserPolicy.remove`. Output `200`: public user trước khi xóa. Có thể trả `409` nếu user còn booking.

## 14. API uploads

### `POST /api/uploads/images`

Quyền: `STAFF`, `ADMIN` (theo `VenuePolicy.update`). Dùng cho ảnh venue.

Input: `multipart/form-data`, field `file`. Chỉ nhận JPEG, PNG hoặc WebP, tối đa 2 MB. Loại ảnh được xác định bằng các byte đầu của file, không tin đuôi file hay MIME type trình duyệt gửi lên.

Output `201`:

```json
{ "url": "/uploads/178e16c8-0f71-4f61-b790-36e067e5aa04.png" }
```

Gán `url` này vào `imageUrl` của venue (`POST` / `PATCH /api/venues`). Lỗi: `400` khi thiếu file hoặc không phải ảnh hợp lệ, `413` khi lớn hơn 2 MB, `403` với khách.

### `GET /uploads/<file>`

Không có prefix `/api`, không cần đăng nhập. Server trả file ảnh tĩnh, kèm header `X-Content-Type-Options: nosniff`.

File lưu trên đĩa ở thư mục `uploads/` của backend. Khi chạy bằng Docker, thư mục này được bind-mount ra `backend/uploads` trên máy, nên không mất khi build lại container. Đổi hoặc xoá ảnh không xoá file cũ.

## 15. Trạng thái HTTP lỗi thường gặp

| Status | Ý nghĩa |
|---|---|
| `400` | Input sai, slot không hợp lệ, chuyển trạng thái không hợp lệ |
| `401` | Chưa đăng nhập hoặc token không hợp lệ |
| `403` | Đã đăng nhập nhưng không có quyền |
| `404` | Không tìm thấy resource |
| `409` | Trùng email/slug/tên hoặc booking overlap |

Ví dụ lỗi validation:

```json
{
  "statusCode": 400,
  "message": ["courtId must be a UUID"],
  "error": "Bad Request"
}
```

