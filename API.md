# Booking Sport App API

Tài liệu tập trung cho các API của Booking Sport App. Swagger đầy đủ tại
`http://localhost:3000/api/docs`.

## Quy ước chung

- Base URL: `http://localhost:3000/api`.
- Ngoại trừ endpoint public, request cần header:

```http
Authorization: Bearer <access-token>
```

- Request body có field thừa sẽ bị từ chối bởi `ValidationPipe`.
- UUID trong path được kiểm tra bằng `ParseUUIDPipe`.
- Lỗi thường có dạng `{ "statusCode": 400, "message": ..., "error": "..." }`.
- List venue/court trả pagination:

```json
{ "items": [], "total": 0, "page": 1, "limit": 20 }
```

- Giá tiền trong booking thường được trả về dưới dạng chuỗi decimal.

## Authentication

### `POST /api/auth/register`

Public. Tạo tài khoản customer.

```json
{
  "fullName": "Nguyễn An",
  "email": "an@example.com",
  "phone": "0900000000",
  "password": "Customer@123",
  "confirmPassword": "Customer@123"
}
```

Trả `201` với public user, không bao gồm `passwordHash`.

### `POST /api/auth/login`

Public. Body gồm `email`, `password`. Trả `200` với `accessToken` và
`refreshToken`.

### `POST /api/auth/refresh`

Public. Body `{ "refreshToken": "..." }`. Trả token mới sau khi refresh
thành công.

### `POST /api/auth/logout`

Body `{ "refreshToken": "..." }`. Thu hồi refresh token hiện tại.

### `GET /api/auth/me`

Authenticated. Trả thông tin user hiện tại.

## Providers

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/providers` | STAFF, ADMIN | Tạo provider |
| GET | `/api/providers` | Authenticated | Danh sách provider, có thể kèm venues |
| GET | `/api/providers/:id` | Authenticated | Chi tiết provider |
| PATCH | `/api/providers/:id` | STAFF, ADMIN | Cập nhật provider |
| PATCH | `/api/providers/:id/activate` | STAFF, ADMIN | Hiện provider |
| PATCH | `/api/providers/:id/deactivate` | STAFF, ADMIN | Ẩn provider |
| DELETE | `/api/providers/:id` | STAFF, ADMIN | Xóa provider nếu không còn venue |

## Categories

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/categories` | STAFF, ADMIN | Tạo category |
| GET | `/api/categories` | Authenticated | Danh sách category |
| GET | `/api/categories/:id` | Authenticated | Chi tiết category |
| PATCH | `/api/categories/:id` | STAFF, ADMIN | Cập nhật category |
| DELETE | `/api/categories/:id` | STAFF, ADMIN | Xóa category nếu không được sử dụng |

## Venues

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/venues` | STAFF, ADMIN | Tạo venue |
| GET | `/api/venues` | Authenticated | Danh sách phân trang; hỗ trợ `page`, `limit`, `providerId`, `search`, `includeInactive` |
| GET | `/api/venues/:id` | Authenticated | Chi tiết venue, provider và courts |
| PATCH | `/api/venues/:id` | STAFF, ADMIN | Cập nhật venue |
| PATCH | `/api/venues/:id/activate` | STAFF, ADMIN | Hiện venue |
| PATCH | `/api/venues/:id/deactivate` | STAFF, ADMIN | Ẩn venue |
| DELETE | `/api/venues/:id` | STAFF, ADMIN | Xóa venue nếu không còn court |

## Courts

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/courts` | STAFF, ADMIN | Tạo court |
| GET | `/api/courts` | Authenticated | Danh sách phân trang; hỗ trợ `venueId`, `categoryId`, `status`, `search`, `includeInactive` |
| GET | `/api/courts/:id` | Authenticated | Chi tiết court |
| PATCH | `/api/courts/:id` | STAFF, ADMIN | Cập nhật court |
| PATCH | `/api/courts/:id/activate` | STAFF, ADMIN | Đặt court ACTIVE |
| PATCH | `/api/courts/:id/deactivate` | STAFF, ADMIN | Đặt court INACTIVE |
| PATCH | `/api/courts/:id/maintenance` | STAFF, ADMIN | Đặt court MAINTENANCE |
| DELETE | `/api/courts/:id` | STAFF, ADMIN | Xóa court |
| GET | `/api/courts/:id/availability?date=YYYY-MM-DD` | Authenticated | Xem các giờ đã bận |
| GET | `/api/courts/:id/price?startAt=...&endAt=...` | Authenticated | Tính giá theo thời gian |

Khách chỉ thấy và đặt được court khi court, venue và provider đều `ACTIVE`.

## Bookings

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/bookings/hold` | Authenticated | Giữ chỗ tạm thời 10 phút |
| POST | `/api/bookings` | Authenticated | Tạo booking trực tiếp ở trạng thái PENDING |
| GET | `/api/bookings` | Authenticated | Danh sách booking của user hiện tại |
| GET | `/api/bookings/management` | STAFF, ADMIN | Danh sách booking quản trị |
| GET | `/api/bookings/:id` | Authenticated | Chi tiết booking |
| PATCH | `/api/bookings/:id/submit-hold` | Authenticated | Chuyển HELD thành PENDING |
| PATCH | `/api/bookings/:id/confirm` | STAFF, ADMIN | Xác nhận booking |
| PATCH | `/api/bookings/:id/reject` | STAFF, ADMIN | Từ chối booking, có thể kèm reason |
| PATCH | `/api/bookings/:id/cancel` | Authenticated | Hủy booking |
| PATCH | `/api/bookings/:id` | ADMIN | Cập nhật booking |
| DELETE | `/api/bookings/:id` | ADMIN | Xóa booking |
| GET | `/api/bookings/reports/summary?year=2026&month=11` | STAFF, ADMIN | Báo cáo tổng hợp |
| GET | `/api/bookings/reports/status` | STAFF, ADMIN | Thống kê theo trạng thái |
| GET | `/api/bookings/reports/monthly?year=2026` | STAFF, ADMIN | Thống kê theo tháng |

Các trạng thái booking: `HELD`, `PENDING`, `CONFIRMED`, `REJECTED`,
`CANCELLED`, `EXPIRED`. Booking chỉ bị xem là chiếm lịch khi ở một trong ba
trạng thái `HELD`, `PENDING`, `CONFIRMED`.

## Users

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/user` | ADMIN | Danh sách user |
| GET | `/api/user/:id` | ADMIN | Chi tiết user |
| PATCH | `/api/user/:id` | ADMIN | Cập nhật user |
| DELETE | `/api/user/:id` | ADMIN | Xóa user |

## Uploads

### `POST /api/uploads/images`

Quyền `STAFF`, `ADMIN`. Nhận `multipart/form-data` với field `file`. Chỉ
nhận JPEG, PNG, WebP tối đa 2 MB. Trả URL dạng `/uploads/<file>`.

### `GET /uploads/<file>`

Không có prefix `/api`, không cần đăng nhập; trả ảnh tĩnh.

## HTTP errors

| Status | Ý nghĩa |
|---|---|
| 400 | Input sai hoặc chuyển trạng thái không hợp lệ |
| 401 | Chưa đăng nhập hoặc token không hợp lệ |
| 403 | Không có quyền |
| 404 | Không tìm thấy resource |
| 409 | Trùng dữ liệu hoặc booking overlap |
