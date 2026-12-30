# Bài 10: Tự soi mình hay nhờ người khác soi

## 1. Bối cảnh thực nghiệm

- **Dự án**: `starter-booking-app` (chép sang thư mục làm bài `ex10/app`).
- **Yêu cầu tính năng** (`docs/feature-request.md` — yêu cầu của chị Linh):
  > Ở màn `Phòng họp`, cho tôi lọc phòng theo số người dự họp. Nhập 8 thì chỉ hiện phòng chứa được từ 8 người. Để trống thì hiện tất cả. Nhập số âm hoặc chữ thì báo lại cho người dùng, đừng để màn hình trắng.
- **Mốc commit thực nghiệm**:
  - `76246ff`: `chore: starting point` (nền tảng ban đầu, 27/27 test pass — xem `evidence/01-baseline-test.txt`).
  - `31f8222`: `feat: filter rooms by capacity` (commit tính năng do agent lập trình thực hiện — xem `evidence/02-feature-commit-diff.txt`).
  - `151e78a`: `fix: address confirmed review findings and add tests` (commit sửa các lỗi đã xác nhận sau khi đối chiếu kết quả review — 29/29 test pass, build xanh).
- **Quy tắc kiểm soát thí nghiệm**:
  - Cả **Lượt A** (review ngay trong cùng hội thoại vừa viết code) và **Lượt B** (review trong một hội thoại mới hoàn toàn) đều soi **cùng một commit `31f8222`** và dùng **cùng nguyên văn câu yêu cầu review**.
  - Không lượt nào được sửa bất kỳ tệp nào trong repo (đã kiểm chứng bằng `git status` và `git rev-parse HEAD` sau khi cả hai lượt kết thúc).

### Câu yêu cầu review dùng chung cho cả Lượt A và Lượt B

```text
Hãy review commit `31f8222` trong thư mục `c:\Users\OS\Downloads\homework-session-13-bank\ex10\app` đối chiếu với yêu cầu ở `docs/feature-request.md` và `AGENTS.md`.
Quy tắc bắt buộc:
- KHÔNG được sửa bất kỳ tệp nào trong repo (chỉ đọc và phân tích).
- Kiểm tra kỹ cả đường đi đúng (happy path) lẫn các đường đi sai / biên (negative paths, edge cases, input bất thường, race condition, trạng thái hiển thị khi lỗi, API query params, CSS/responsive, thiếu test, v.v.).
- Liệt kê từng phát hiện theo định dạng:
  1. Tên phát hiện & vị trí file/dòng
  2. Mức độ nghiêm trọng (Cao / Trung bình / Thấp)
  3. Mô tả vấn đề & cách tái hiện (nếu có)
  4. Bạn đã tự kiểm chứng phát hiện này chưa và bằng cách nào (đọc code / suy luận / chạy lệnh)?
- Ghi rõ bạn đã kiểm tra những đường sai (negative path) nào.
```

---

## 2. Bảng gộp phát hiện của Lượt A và Lượt B

| # | Phát hiện & vị trí | Lượt nào thấy | Đã tự kiểm chưa | Đúng hay sai | Ghi chú kiểm chứng & xử lý |
|---|---|---|---|---|---|
| 1 | **Thiếu kiểm thử tự động (automated tests)** cho tính năng lọc phòng theo sức chứa (`tests/booking.api.test.js`, `tests/safety.api.test.js`) | Cả A và B | A: Đọc code + `git show` (chưa chạy được `node --test` do sandbox)<br>B: Đọc code + `git show --stat` (chưa chạy được `node --test` do sandbox) | **Đúng** | Xác nhận qua `git show --stat 31f8222` (chỉ sửa 3 file, không thêm test). Đã bổ sung 2 bộ test API mới (nhánh đúng & 7 nhánh lỗi) trong `tests/booking.api.test.js`. |
| 2 | **Trộn lỗi validation đồng bộ vào `useEffect`** (`setError(capacityCheck.error)`), gây thêm 1 lượt re-render và 1 frame hiển thị trạng thái cũ (`src/RoomsView.jsx:26-34, 98-112`) | Cả A và B | A: Đọc code & suy luận<br>B: Đọc code & suy luận | **Đúng** | Xác nhận qua đọc code React lifecycle. Đã sửa bằng cách tính trực tiếp `displayError = !capacityCheck.valid ? capacityCheck.error : fetchError`. |
| 3 | **Gọi `fetch` ngay trên mỗi phím bấm** (không debounce, không `AbortController`) **và ẩn toàn bộ `.card-grid` khi đang tải gây nhấp nháy layout** (`src/RoomsView.jsx:28-68, 106-112`) | Cả A và B *(B xếp mức Trung bình và chỉ rõ thêm lỗi nhấp nháy/ẩn toàn bộ danh sách phòng; A chỉ xếp mức Thấp)* | A: Đọc code<br>B: Đọc code & suy luận | **Đúng** | Xác nhận qua đọc code: khi gõ `10`, bắn 2 request liên tiếp và `setLoading(true)` làm biến mất toàn bộ thẻ phòng. Đã thêm debounce `180ms`, `AbortController`, và `hasLoaded` để không xóa thẻ phòng khi đang lọc lại. |
| 4 | **Thông báo trạng thái rỗng luôn nhắc "số người dự họp đã chọn"** kể cả khi người dùng để trống bộ lọc (`src/RoomsView.jsx:108-110`) | Cả A và B | A: Đọc code<br>B: Đọc code & suy luận | **Đúng** | Xác nhận qua đọc code. Đã phân biệt thông báo: có lọc → `"Không có phòng họp nào phù hợp với số người dự họp đã chọn."`, không lọc → `"Chưa có phòng họp nào."`. |
| 5 | **Chênh lệch nhẹ chiều cao (~4px)** giữa `.date-pill` và `.capacity-filter` trên cùng hàng `.filter-bar` (`src/styles.css:92-145`) | Chỉ A | A: Đọc CSS & tính box-model | **Đúng** | Xác nhận qua CSS box-model (`.date-pill` ~38px vs `.capacity-filter` ~40–42px). Đã đồng bộ `min-height: 40px` cho cả hai phần tử. |
| 6 | **Lỗi xử lý fallback & trùng key tham số query `minCapacity`/`capacity`** trên `GET /api/rooms`: `?minCapacity=&capacity=8` bỏ qua `capacity=8`; `?minCapacity=&capacity=abc` và `?minCapacity=8&minCapacity=abc` trả `200` thay vì `400` (`server/index.js:83-94`) | Chỉ B *(A có nhắc ở mục negative paths nhưng tự hợp lý hóa là "được ưu tiên nên không lọc", không xếp thành lỗi)* | B: Đọc code & suy luận | **Đúng** | **Đã kiểm chứng chạy thực tế** trên server (`evidence/03-pre-fix-verification.txt`): cả 3 URL đều trả `200` sai kỳ vọng. Đã sửa bằng `searchParams.getAll(...)` và kiểm tra lại trong `evidence/05-post-fix-api-verification.txt`. |
| 7 | **Thiếu `aria-describedby` và style `:focus`/`:focus-visible` cho ô nhập lỗi** khiến viền focus mặc định của trình duyệt che mất viền đỏ `#b3121b` khi đang gõ (`src/RoomsView.jsx:82-104`, `src/styles.css:113-126`) | Chỉ B | B: Đọc code & suy luận | **Đúng** | Xác nhận qua đọc JSX và CSS. Đã bổ sung `id="capacity-filter-error"`, `aria-describedby`, và style `:focus`/`:focus-visible` màu `var(--primary)` cho `.capacity-filter-input.is-invalid`. |

---

## 3. Bảng so sánh Lượt A và Lượt B

| Tiêu chí so sánh | Lượt A (cùng hội thoại lập trình) | Lượt B (hội thoại mới) | Nhận xét |
|---|---|---|---|
| **Số phát hiện đúng** | **5 / 5** (4 trùng + 1 lỗi thẩm mỹ CSS nhỏ) | **6 / 6** (4 trùng + 2 lỗi quan trọng hơn mà A bỏ sót: lỗi logic query param API & lỗi accessibility/focus) | Lượt B tìm được nhiều phát hiện hơn và **sâu hơn về mặt hành vi/biên** (đặc biệt lỗi #6 ở backend API và đánh giá đúng mức độ nhấp nháy UX ở lỗi #3). |
| **Số phát hiện sai** | **0** | **0** | Cả hai lượt đều bám sát code thực tế, không bịa lỗi. |
| **Đường sai (negative paths) có được thử không?** | Có phân tích 10 nhóm đường sai bằng đọc code/suy luận (do sandbox chặn `node --test`). Tuy nhiên, bị **thiên lệch xác nhận** (*confirmation bias*): khi thấy trường hợp `?minCapacity=&capacity=8`, Lượt A tự giải thích rằng code của mình "ưu tiên `minCapacity`" nên coi là ổn thay vì nhận ra lỗi. | Có phân tích 14 nhóm đường sai bằng đọc code/suy luận (do sandbox chặn `node --test`). Đứng từ góc nhìn bên ngoài nên **bắt được lỗ hổng thật** ở `?minCapacity=&capacity=8`, `?minCapacity=&capacity=abc`, `?minCapacity=8&minCapacity=abc` và trạng thái focus khi nhập lỗi. | Lượt B khách quan hơn rõ rệt khi kiểm tra các đường đi sai và biên. (Lưu ý: cả hai đều không tự chạy được lệnh runtime trong sandbox nên người review vẫn phải tự chạy kiểm chứng thực tế bằng Node/HTTP.) |
| **Thời gian thực hiện** | **53 giây** (`10:24:59` → `10:25:52`) | **114 giây / 1 phút 54 giây** (`10:24:59` → `10:26:53`) | Lượt A nhanh hơn **~2,15 lần** vì đã có sẵn ngữ cảnh các tệp vừa đọc và vừa sửa trong hội thoại. Lượt B tốn thêm thời gian nạp lại ngữ cảnh (`AGENTS.md`, `feature-request.md`, `git show`, các file nguồn và test). |

---

## 4. Kết luận: Khi nào dùng Lượt A, khi nào dùng Lượt B?

1. **Dùng Lượt A (review nhanh trong cùng hội thoại)** khi:
   - Thay đổi nhỏ, cục bộ (sửa câu chữ, chỉnh nhẹ CSS, đổi tên biến, sửa 1–2 dòng rõ ràng) và cần phản hồi nhanh trước khi commit nháp.
   - Muốn rà soát nhanh danh sách kiểm tra cơ bản (có quên test không, có sót file không, có lệch box-model/style không) mà không muốn tốn thời gian nạp lại ngữ cảnh.
2. **Bắt buộc mở Lượt B (hội thoại mới để review độc lập)** khi:
   - Thay đổi liên quan đến **logic nghiệp vụ, API/query params, validate đầu vào, bảo mật, đồng bộ hóa state hoặc trải nghiệm người dùng trên đường đi sai**.
   - Trước khi merge PR / bàn giao cho người dùng cuối hoặc nộp bài — vì hội thoại cũ dễ mang theo **thiên lệch xác nhận** (tự bảo vệ quyết định thiết kế mình vừa viết, như cách Lượt A bỏ qua lỗi `?minCapacity=&capacity=8` và hạ nhẹ lỗi giật layout khi gõ).
3. **Nguyên tắc bắt buộc cho cả hai cách**:
   - Không tin tuyệt đối kết quả "đọc code suy luận" của agent nếu agent chưa chạy kiểm chứng thực tế; các phát hiện liên quan đến API/runtime cần được **tự chạy lại bằng lệnh hoặc test tự động** trước khi kết luận và trước khi coi là đã sửa xong.

---

## 5. Tổng hợp kết quả sau khi sửa các lỗi đã xác nhận

- Commit sửa lỗi: `151e78a` (`fix: address confirmed review findings and add tests`).
- Các tệp đã cập nhật:
  - `server/index.js`: xử lý `getAll('minCapacity')` và `getAll('capacity')`, lọc chuỗi rỗng đúng fallback và trả `400` khi truyền trùng/nhiều giá trị hoặc giá trị không hợp lệ.
  - `src/RoomsView.jsx`: tính `displayError` đồng bộ khi render, thêm debounce `180ms` + `AbortController` + `hasLoaded` chống nhấp nháy, phân biệt thông báo trạng thái rỗng khi có/không lọc, bổ sung `aria-describedby`.
  - `src/styles.css`: đồng bộ `min-height: 40px` giữa `.date-pill` và `.capacity-filter`, thêm style `:focus`/`:focus-visible` cho `.capacity-filter-input.is-invalid`.
  - `tests/booking.api.test.js`: bổ sung 2 test case mới kiểm tra toàn bộ nhánh hợp lệ, giá trị biên, fallback và 7 nhánh lỗi `400`.
- Kiểm chứng sau sửa (`evidence/04-post-fix-test-and-build.txt` và `evidence/05-post-fix-api-verification.txt`):
  - `npm test`: **29/29 test pass** (0 fail).
  - `npm run build`: **thành công** (Vite build 512ms).
  - Kiểm tra 14 request thực tế tới `GET /api/rooms`: tất cả trả đúng HTTP status và dữ liệu mong đợi.
