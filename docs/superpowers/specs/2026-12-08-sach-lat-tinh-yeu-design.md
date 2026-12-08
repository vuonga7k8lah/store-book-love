# Sách lật hành trình yêu: bản thiết kế

## Mục đích

Công cụ web miễn phí để các cặp đôi tự làm cuốn sách lật về chuyện tình của mình rồi gửi link cho người yêu. Hình mẫu là video `1112.mp4` ở thư mục gốc. Bản đầu để thử xem người ta có thích không.

## Mục tiêu

- Chọn mẫu, tải ảnh, sửa chữ, xem thử, lấy link. Làm được hết trên điện thoại.
- Sách đẹp sẵn: người dùng chỉ góp kỷ niệm, không phải thiết kế.
- Thêm mẫu mới không phải sửa trình điền hay trình xem.
- Đưa lên Cloudflare sớm.

**Chưa làm:** đăng nhập, thu phí, kéo thả tự do, sticker tự thêm, tải nhạc lên, sửa sách sau khi đã lấy link, trang quản trị.

**Coi là thất bại nếu:** người dùng điền nửa chừng bị mất hết; trang bị vỡ chữ hoặc méo ảnh; link mở trên điện thoại chậm hoặc không lật được.

## Các cách đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| React + Cloudflare (**đã chọn**) | Có link chia sẻ, một nhà cung cấp, gói miễn phí | Phải giữ ảnh riêng tư của người dùng |
| Chỉ chạy trên trình duyệt, tải file | Không giữ ảnh | Không có link |
| Xuất PDF đưa lên Heyzine | Ít việc nhất | Người dùng phải qua thêm một dịch vụ |

Supabase được đề xuất lúc đầu; thay bằng Cloudflare R2 vì bạn muốn đưa lên Cloudflare.

## Ràng buộc

- Giao diện tiếng Việt, ưu tiên điện thoại.
- Chỉ dùng gói miễn phí. R2 cho khoảng 10 GB, nhưng có thể yêu cầu gắn thẻ khi bật.
- Cần tài khoản Cloudflare của bạn để đưa lên.

## Kiến trúc

- **Giao diện:** React + Vite + TypeScript. Lật trang bằng StPageFlip (`page-flip`).
- **Máy chủ:** một Cloudflare Worker phục vụ cả trang web lẫn API.
- **Lưu trữ:** R2 giữ ảnh và một file `book.json` cho mỗi cuốn. Không dùng cơ sở dữ liệu.

## Màn hình

1. **Trang chủ:** giới thiệu, chọn mẫu, xem sách demo.
2. **Điền sách:** từng trang một, có ô ảnh và ô chữ, xem trước ngay. Ảnh chỉnh được vị trí và độ phóng trong khung. Bản nháp tự lưu trên máy (IndexedDB).
3. **Xem thử:** lật toàn bộ cuốn sách.
4. **Xuất bản:** tải lên, hiện link và mã QR.
5. **Xem sách (`/s/<mã>`):** bìa đỏ, lật bằng vuốt hoặc chạm, có nút toàn màn hình. Điện thoại cầm dọc hiện một trang, màn hình ngang hiện hai trang.

## Mẫu đầu tiên: đỏ scrapbook

Bám theo video, theo thứ tự: bìa; chuyện bắt đầu; những lần đầu; I love you; anh và em hồi bé; 1 năm và con đường kỷ niệm; ảnh ghép trái tim; con tem và cuộn phim; bài hát của chúng mình; 20 điều yêu ở nhau; khoảnh khắc đẹp nhất; mãi mãi bên nhau; chương tiếp theo (thư); bìa sau.

- Chữ gợi ý được điền sẵn, người dùng sửa lại.
- Mỗi ô chữ có giới hạn độ dài để không vỡ trang.
- Trang nào cũng có thể bỏ, trừ hai bìa.
- Hoạ tiết (chấm bi, sao, tem, đĩa than) tự vẽ bằng CSS/SVG hoặc dùng tài nguyên giấy phép mở. Không cắt từ video.

Một mẫu gồm danh sách trang; mỗi trang khai báo các ô (ảnh, chữ, ngày, danh sách) và một component React để hiển thị.

## Dữ liệu và an toàn

- Ảnh được nén trên máy trước khi tải (cạnh dài tối đa khoảng 1600 px), đồng thời bỏ thông tin vị trí GPS.
- Link có mã ngẫu nhiên khó đoán. **Ai có link đều xem được**, và trang xuất bản nói rõ điều này. Trang xem không cho máy tìm kiếm lập chỉ mục.
- Người tạo có nút xoá sách, dùng khoá lưu trên máy họ.
- Máy chủ giới hạn loại file, dung lượng mỗi ảnh, số ảnh mỗi cuốn và tần suất tạo sách, để không bị lạm dụng làm kho ảnh.
- Tải lên lỗi giữa chừng thì thử lại được, bản nháp vẫn còn.

## Kiểm thử

- Kiểm thử tự động cho API (giới hạn, xoá, mã không tồn tại) và cho dữ liệu mẫu.
- Thử tay trên iPhone và Android: điền, xuất bản, mở link, lật.

## Thứ tự làm

**Giai đoạn 1 (làm bây giờ): ảnh nằm trên máy, chưa dùng R2**

1. Trình xem sách lật với mẫu đỏ scrapbook.
2. Trình điền sách: người dùng chọn ảnh từ máy mình, ảnh và chữ lưu trong trình duyệt (IndexedDB), không tải lên đâu cả.
3. Đưa lên Cloudflare (chỉ là trang web tĩnh).

Giai đoạn này chưa có link chia sẻ: sách chỉ xem được trên máy đã tạo.

**Giai đoạn 2 (làm sau):** tải ảnh lên R2, Worker, link, QR, xoá. Các phần về máy chủ ở trên thuộc giai đoạn này.

Cách lưu và đọc ảnh được tách riêng để giai đoạn 2 chỉ thay phần đó.

## Để người xây quyết định

Cấu trúc thư mục, thư viện cắt ảnh, font chữ (phải hiển thị đúng tiếng Việt), chi tiết hoạ tiết.
