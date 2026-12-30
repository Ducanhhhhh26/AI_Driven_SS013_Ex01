# Biên bản review

Phạm vi review: Commit `31f8222` (`feat: filter rooms by capacity`) trên `ex10/app` (`server/index.js`, `src/RoomsView.jsx`, `src/styles.css`), đối chiếu `docs/feature-request.md` và `AGENTS.md` qua 2 lượt review (Lượt A: cùng hội thoại lập trình; Lượt B: hội thoại mới).
Ngày review: 30/12/2026

| # | Phát hiện | Mức agent xếp | Đã kiểm bằng cách nào | Phân loại | Quyết định và lý do |
|---|---|---|---|---|---|
| 1 | Thiếu automated tests cho tính năng lọc phòng theo sức chứa (`tests/booking.api.test.js`) | Trung bình (A & B) | Chạy `git show --stat 31f8222` và đọc `tests/booking.api.test.js`, `tests/safety.api.test.js` | đã xác nhận | **Sửa**: Bổ sung 2 test API mới kiểm tra nhánh hợp lệ, giá trị biên, fallback và 7 nhánh lỗi `400` để chống hồi quy. |
| 2 | Cập nhật lỗi validation đồng bộ trong `useEffect` (`src/RoomsView.jsx:26-34`) gây thêm 1 lượt re-render và 1 frame trạng thái cũ | Thấp (A & B) | Đọc code `src/RoomsView.jsx` và lần theo luồng render/effect của React | đã xác nhận | **Sửa**: Tính `displayError = !capacityCheck.valid ? capacityCheck.error : fetchError` trực tiếp lúc render để phản hồi tức thì. |
| 3 | Gọi `fetch` ngay trên mỗi phím bấm (không debounce, không `AbortController`) và ẩn toàn bộ `.card-grid` khi đang tải (`src/RoomsView.jsx:28-68, 106-112`) | Thấp (A) / Trung bình (B) | Đọc code `src/RoomsView.jsx` và kiểm tra luồng gõ nhiều chữ số (`10`, `20`) | đã xác nhận | **Sửa**: Thêm debounce `180ms`, `AbortController` hủy request cũ, và cờ `hasLoaded` để giữ danh sách thẻ phòng không bị nhấp nháy khi lọc lại. |
| 4 | Thông báo trạng thái rỗng luôn ghi "phù hợp với số người dự họp đã chọn" kể cả khi ô lọc trống (`src/RoomsView.jsx:108-110`) | Thấp (A & B) | Đọc code `src/RoomsView.jsx:108-110` | đã xác nhận | **Sửa**: Kiểm tra `debouncedCapacity` để hiển thị câu phù hợp khi không lọc (`Chưa có phòng họp nào.`). |
| 5 | Chênh lệch nhẹ chiều cao (~4px) giữa `.date-pill` và `.capacity-filter` (`src/styles.css:92-145`) | Thấp (chỉ A) | Đọc code CSS và tính box-model `.date-pill` vs `.capacity-filter` | đã xác nhận | **Sửa**: Đồng bộ `min-height: 40px` cho cả `.date-pill` và `.capacity-filter` để thẳng hàng trên `.filter-bar`. |
| 6 | Lỗi xử lý fallback & trùng key query param `minCapacity`/`capacity` (`?minCapacity=&capacity=8`, `?minCapacity=&capacity=abc`, `?minCapacity=8&minCapacity=abc`) (`server/index.js:83-94`) | Thấp (chỉ B) | Chạy request HTTP thật tới server (`evidence/03-pre-fix-verification.txt`) | đã xác nhận | **Sửa**: Dùng `searchParams.getAll(...)` để fallback chính xác khi `minCapacity` rỗng và trả `400` khi truyền nhiều giá trị hoặc giá trị sai. |
| 7 | Thiếu `aria-describedby` và style `:focus`/`:focus-visible` cho `.capacity-filter-input.is-invalid` (`src/RoomsView.jsx:82-104`, `src/styles.css:113-126`) | Thấp (chỉ B) | Đọc code JSX và CSS | đã xác nhận | **Sửa**: Thêm `id="capacity-filter-error"`, `aria-describedby`, và `outline: 2px solid var(--primary)` khi input không hợp lệ đang focus. |

Phân loại: đã xác nhận / đúng nhưng đã biết / tùy bối cảnh / chưa kiểm / sai.
