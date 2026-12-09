# Sách lật kỷ niệm 3 năm tặng vợ: bản thiết kế

## Mục đích và ý nghĩa

Biến dự án `story-book` và kho 105 file ảnh/video trong `assets/images/` thành cuốn sách lật kỹ thuật số riêng tư làm quà kỷ niệm **3 năm yêu nhau (`17/12/2023 – 17/12/2026`)** chồng dành tặng vợ — cũng là mùa kỷ niệm `17/12` đầu tiên từ khi hai người chính thức về chung một nhà.

Toàn bộ lời dẫn, tiêu đề, danh sách và bức thư cuối sách được viết theo giọng thủ thỉ, ấm áp của **chồng (`chồng`, `ck`)** gửi **vợ (`vợ`, `vk`, `bé`)**, bám sát câu chuyện thật và những bức ảnh thật của hai người thay vì chữ mẫu chung chung.

- **Tên hai vợ chồng hiển thị trên bìa và chữ ký** *(quyết định của người xây, đọc từ phông lễ ăn hỏi `15/03/2026` và lễ thành hôn trong ảnh)*: **Hùng Vương & Phạm Hạnh**.
- **Các cột mốc thật của hành trình 3 năm**:
  - `17/12/2023`: Ngày bắt đầu yêu nhau
  - `03/03/2025`: Ngày lễ dạm ngõ
  - `15/03/2026`: Ngày lễ ăn hỏi
  - `28/03/2026`: Ngày cưới — chính thức thành vợ chồng
  - `17/12/2026`: Tròn 3 năm yêu nhau
- **Ca khúc chủ đạo**: **“Một Đời”** *(14 Casper & Bon Nghiêm — quyết định của người xây chọn bản gốc phổ biến nhất của ca khúc “Một Đời”)*.

## Mục tiêu, ngoài phạm vi và điều cần tránh

### Mục tiêu
- Đưa trọn vẹn **toàn bộ 97 khoảnh khắc ảnh độc nhất** và **4 khoảnh khắc video/Live Photo** trong `assets/images/` vào cuốn sách scrapbook đa bố cục khoảng **30 trang**, chia thành **5 chương cảm xúc** đúng với đời sống thật của hai vợ chồng.
- Xử lý chuẩn toàn bộ 52 file `.HEIC` cùng các file `.JPG/.JPEG/.PNG/.WEBP/.MP4/.MOV` sang định dạng web nhẹ (`.webp` đúng chiều EXIF, không còn ảnh nằm ngang sai chiều, xóa GPS, tổng dung lượng tĩnh khoảng 12–16 MB thay vì 121 MB) để mở trên iPhone và Android đều nhanh, mượt.
- Khi vợ mở đường dẫn gốc (`/`), trang web đón bằng tấm thiệp mở quà kỷ niệm 3 năm và bước thẳng vào cuốn sách lật kèm giai điệu *“Một Đời”*, không còn màn hình giới thiệu công cụ làm sách chung.
- Bổ sung trải nghiệm tương tác trên trình đọc sách (`BookViewer`):
  1. **Thanh mục lục 5 chương** để xem mình đang ở chương nào và nhảy nhanh giữa các chương.
  2. **Chạm nhẹ vào ảnh/Live Photo để phóng to toàn màn hình (Lightbox)** giúp xem rõ từng gương mặt ngay cả ở các trang ghép 6–12 ảnh trên điện thoại, mà không xung đột với thao tác vuốt/kéo lật trang của `StPageFlip`.
  3. **Nút bật/tắt nhạc nền “Một Đời”** đồng bộ với đĩa than xoay tròn trên trang âm nhạc.
- Vẫn giữ đường dẫn riêng `#/sua` (nạp sẵn toàn bộ dữ liệu cuốn sách 3 năm thay vì sách rỗng) để chồng có thể tự sửa câu chữ, đổi vị trí cắt ảnh trên trình duyệt, và xuất JSON cập nhật lại vào mã nguồn trước khi đưa lên Cloudflare.

### Ngoài phạm vi (Non-goals)
- Không xây hệ thống tài khoản, đăng nhập hay backend lưu trữ R2 nhiều người dùng.
- Không làm công cụ kéo-thả tự do bố cục hay tự cắt ghép âm thanh trong trình duyệt.

### Coi là thất bại nếu (Anti-goals)
- Bất kỳ ảnh `.HEIC` nào bị lỗi không hiển thị, bị xoay nghiêng 90°, hoặc khung ảnh cắt mất mặt hai vợ chồng.
- Vuốt lật trang bị nhận nhầm thành bấm phóng to ảnh, hoặc ngược lại chạm vào ảnh nhỏ trong trang ghép trái tim/photobooth mà không mở xem lớn được.
- Mở link trên điện thoại tải quá nặng gây đơ trang, chữ tràn khỏi khung giấy, hoặc vẫn hiện màn hình “Công cụ làm sách miễn phí” làm mất cảm giác món quà riêng tặng vợ.

## Ràng buộc

- Giao diện hoàn toàn tiếng Việt (trừ vài dòng trang trí scrapbook ngắn phù hợp phong cách sổ tay), ưu tiên hiển thị đẹp trên màn hình điện thoại dọc (1 trang) và máy tính/màn hình ngang (2 trang mở đôi).
- Giữ nguyên nền tảng kỹ thuật hiện có: React 19 + Vite + TypeScript + `page-flip` (`StPageFlip`) + `idb` + triển khai tĩnh miễn phí lên Cloudflare qua `wrangler.jsonc`.
- Không sửa hoặc xóa các file gốc của người dùng trong `assets/images/`; file đã tối ưu xuất sang thư mục tĩnh phục vụ bản build (`public/media/`).
- File nhạc nền `/music/mot-doi.mp3`: mã nguồn không tự tải nhạc có bản quyền từ internet trong lúc build. Hệ thống đọc file tĩnh `public/music/mot-doi.mp3`; nếu file chưa được chép vào, nút nhạc vẫn hoạt động êm (không báo lỗi đỏ vỡ trang) và trong màn `#/sua` hoặc khi bấm nút nhạc sẽ báo nhẹ cách chép file `mot-doi.mp3` (hoặc cho chọn phát thử file `.mp3` từ máy).

## Các hướng đã cân nhắc

| Hướng | Mô tả | Đánh đổi |
|---|---|---|
| 1. Scrapbook ~30 trang thuần sách giấy | Đa bố cục qua 5 chương (ghép trái tim 12 ảnh, cuộn phim, photobooth, lưới 3–6 ảnh, trang 1–2 ảnh), không thêm lớp phóng to hay thanh chương. | Giữ chất sổ giấy tối giản nhất, nhưng trên điện thoại các ảnh trong trang ghép 6–12 tấm bị nhỏ, khó nhìn rõ mặt. |
| **2. Scrapbook ~30 trang + chạm phóng to + mục lục 5 chương + nhạc nền “Một Đời” (Đã chọn)** | Kết hợp bố cục scrapbook ~30 trang giàu nhịp điệu với Lightbox phóng to ảnh/video, thanh nhảy 5 chương và nhạc nền *“Một Đời”*. | Cần xử lý tách biệt cử chỉ chạm (tap) và kéo lật (drag/swipe) trên `StPageFlip`, bù lại trải nghiệm xem trên điện thoại của vợ vừa đẹp vừa soi rõ từng chi tiết. |
| 3. Sách nhật ký trải dài ~52–56 trang | Mỗi trang chỉ đặt 1–2 ảnh lớn kèm lời nhắn riêng. | Ảnh to sẵn không cần chạm phóng to, nhưng sách dài gấp đôi khiến việc lật trên điện thoại dễ mỏi tay và nửa sau bị lặp bố cục. |

Người dùng đã chọn **Hướng 2** để vừa giữ được nhịp điệu nghệ thuật của cuốn scrapbook 30 trang, vừa xem rõ mọi bức ảnh và nghe nhạc *“Một Đời”* trên điện thoại.

## Thiết kế chi tiết

### 1. Xử lý và chuẩn hóa kho 105 file Media

Từ kết quả kiểm tra `assets/images/` (105 file, 121,4 MB):
- Có **4 cặp ảnh trùng nội dung** giữa ảnh gốc và bản nén tải qua Zalo:
  - `IMG_7040.JPG` ↔ `z6301445253154_36a1f6e89e1312bfe19e9281aa2c8c66.jpg`
  - `IMG_7041.JPG` ↔ `z6301445251850_328733c687ec91eec7d0bbf49402eaeb.jpg`
  - `IMG_7044.JPG` ↔ `z6301445253352_722fd5d67f76be56a31370ed6e46f090.jpg`
  - `IMG_4609.HEIC` ↔ `z6301445255915_7782f09b2bdb390e2b8eabcbaccf2b27.jpg`
  *(Quyết định của người xây: giữ 4 bản gốc độ phân giải cao hơn, loại 4 bản Zalo trùng khỏi sách để không lặp ảnh, còn đúng **97 ảnh tĩnh độc nhất**: 84 ảnh dọc, 13 ảnh ngang).*
- Có **4 file video**:
  - 3 video đi kèm Live Photo của ảnh tĩnh: `FullSizeRender.MP4` (cặp với `FullSizeRender.jpg`), `IMG_0546.MP4` (cặp với `IMG_0546.HEIC`), `IMG_2039.MP4` (cặp với `IMG_2039.HEIC`).
  - 1 video selfie độc lập dài 6 giây: `e2b75a5784384f87b5eab4ce46ff9a39.MOV`.
- Viết một script chuẩn bị tài nguyên (`scripts/prepare-media.mjs` hoặc `.py` chạy trên macOS):
  - Xoay chuẩn chiều hiển thị theo cờ EXIF Orientation trước khi xuất sang `.webp` (cạnh dài tối đa `1600px`, chất lượng `82`, bỏ toàn bộ EXIF GPS) vào `public/media/photos/<id>.webp`.
  - Chuyển 4 file `.MP4`/`.MOV` sang `.mp4` (H.264, tắt kênh tiếng ồn môi trường hoặc giữ nhẹ cho Lightbox, kích thước gọn < 1,5 MB/clip) vào `public/media/videos/<id>.mp4`, đồng thời tạo ảnh poster `.webp` cho video độc lập `e2b75a5784384f87b5eab4ce46ff9a39.MOV` (nâng tổng số khung hình độc nhất trong sách lên **98 khung hình**, trong đó 4 khung có chuyển động video/Live Photo).
  - Sinh file manifest `src/template/scrapbook/mediaManifest.ts` khai báo danh sách ID, đường dẫn ảnh `.webp`, đường dẫn video `.mp4` (nếu là Live Photo/clip), và tỷ lệ khung (`portrait` / `landscape`).

### 2. Cấu trúc cuốn sách 30 trang qua 5 chương

Mỗi trang trong `src/template/scrapbook/pages.tsx` thuộc về một chương (`chapterId`) để thanh mục lục đồng bộ vị trí. Bỏ trang *“Anh và em hồi bé”* của mẫu cũ (vì bộ ảnh không có ảnh thuở nhỏ), khôi phục các bố cục scrapbook đặc sắc (trái tim 12 ảnh, dải phim, photobooth, lưới đa cỡ) và khớp đúng khung ngang cho 13 ảnh ngang, khung dọc cho 85 khung dọc.

Tổng cộng **30 trang** chứa đúng **98 ô media** (97 ảnh độc nhất + 1 clip selfie 6 giây, trong đó 3 ảnh có thêm lớp Live Photo chuyển động — không tấm nào bị bỏ sót hay lặp lại vô nghĩa; riêng trang Trái tim 12 ảnh hoặc Bìa có thể dùng ảnh mới chưa xuất hiện ở trang khác để cả 98 media đều có vị trí riêng):

1. **Mở đầu — Bìa trước (`chapter: 'mo-dau'`, trang 1, bắt buộc):**
   - Nền đỏ trầm scrapbook, tiêu đề chữ viết tay *“Ba năm mình bên nhau”*, 2 khung ảnh bìa tiêu biểu, tên *“Hùng Vương ♥ Phạm Hạnh”* và mốc *“17.12.2023 – 17.12.2026”*.
2. **Chương I — Từ 17/12 & những ngọt ngào đời thường (`chapter: 'doi-thuong'`, trang 2–8, 25 khung hình):**
   - Trang 2 (*1712 — Ngày mình bắt đầu*): Con số lớn `1712`, câu chuyện ngày `17/12/2023` mở đầu hành trình của ck và vk (2 ảnh).
   - Trang 3 (*Photobooth & những biểu cảm đáng yêu của bé*): Bố cục dải ảnh chụp lấy liền gồm 3 dải photobooth 4 ô + khung phát clip selfie 6 giây có má hồng (4 khung).
   - Trang 4 (*Hoa chồng tặng & mảnh giấy nhỏ lúc vợ ngủ*): Mảnh giấy viết tay chúc mừng đặt cạnh vợ đang ngủ cùng những lần ôm hoa chụp gương thang máy (5 ảnh).
   - Trang 5 (*Quán quen, bữa ngon & lần đi siêu thị cùng nhau*): Những buổi hẹn cà phê, ăn nướng, đẩy xe siêu thị đời thường (5 ảnh).
   - Trang 6 (*Thương vợ từ những điều bình thường nhất*): Trang chữ nhấn *“I Love You”* kết hợp lời thủ thỉ của chồng và 3 khung ảnh selfie cận mặt (3 ảnh).
   - Trang 7–8 (*Cuộn phim phố phường & những vòng tay*): Thiết kế dải phim 35mm ghi lại những lần đèo nhau bằng xe máy, nắm tay trong rạp và dạo phố (6 ảnh, có 1 Live Photo).
3. **Chương II — Những chuyến vi vu cùng nhau (`chapter: 'vi-vu'`, trang 9–15, 27 khung hình):**
   - Trang 9 (*Săn mây & những đỉnh núi mình qua*): Khoảnh khắc ôm nhau giữa biển mây, ngồi ghế đôi ngắm núi đồi và đường rừng (5 ảnh, có 1 Live Photo).
   - Trang 10 (*Non nước Ninh Bình & Cố đô Huế*): Ngồi thuyền Tràng An, tháp cổ và những khung hình tình cảm ở lăng tẩm Huế (5 ảnh).
   - Trang 11 (*Biển xanh, hồ hoa & Thủy cung ánh sáng*): Từ bờ biển đầy gió đến bể sứa lung linh sắc màu (5 ảnh).
   - Trang 12 (*Hoàng hôn & Pháo hoa ghép hình trái tim*): Nền tối sang trọng tôn bật đôi bàn tay ghép trái tim trước pháo hoa rực sáng và hoàng hôn mặt hồ (4 ảnh).
   - Trang 13–15 (*Tem thư & Bưu thiếp qua mỗi mùa lễ hội*): Bố cục con tem và bưu thiếp du lịch qua mùa Giáng sinh, năm mới, nhà thờ, phố đêm (8 ảnh, có 1 Live Photo).
4. **Chương III — Cung đường Marathon nắm tay nhau về đích (`chapter: 'marathon'`, trang 16–19, 15 khung hình):**
   - Trang 16 (*5 giờ sáng & những bước chạy có đôi*): Ảnh chạy buổi sớm, màn hình Strava 5:13 sáng và cung đường ven hồ (4 ảnh).
   - Trang 17 (*Chạy xuyên màn đêm Hà Nội*): Sắc áo chạy rực rỡ giữa đêm thủ đô và khoảnh khắc chào trước Lăng Bác (5 ảnh).
   - Trang 18 (*Nắm tay nhau qua vạch Finish*): Khoảnh khắc nắm chặt tay băng qua cổng `FINISH` và bảng thành tích `02:11` (3 ảnh ngang/dọc khớp tỷ lệ).
   - Trang 19 (*Cùng đứng trên bục chiến thắng*): Niềm vui đeo huy chương, đứng bục giải chạy bên nhau — ẩn dụ cho hành trình bền bỉ của hai vợ chồng (3 ảnh).
5. **Chương IV — Từ lời cầu hôn đến ngày về chung một nhà (`chapter: 've-mot-nha'`, trang 20–25, 17 khung hình):**
   - Trang 20 (*3 Năm & Con đường về chung một nhà*): Con số lớn `3 YEARS` cùng bản đồ con đường kỷ niệm 5 mốc thật: `17.12.2023` Yêu nhau → `03.03.2025` Lễ dạm ngõ → `15.03.2026` Lễ ăn hỏi → `28.03.2026` Lễ thành hôn → `17.12.2026` Kỷ niệm 3 năm (2 ảnh).
   - Trang 21 (*Ánh đèn cầu hôn & Tờ giấy Đăng ký kết hôn*): Buổi cầu hôn lãng mạn dưới vòm sáng và ngày hai đứa cầm tờ giấy Đăng ký kết hôn chính thức thành vợ chồng hợp pháp (4 ảnh).
   - Trang 22–23 (*Dạm ngõ `03.03.2025` & Lễ Ăn Hỏi `15.03.2026` — Sắc đỏ uyên ương*): Tà áo dài đỏ truyền thống, tráp lễ và nụ cười rạng rỡ ngày ăn hỏi (7 ảnh, ưu tiên khung ngang rộng cho các bức chụp lễ gia tiên).
   - Trang 24–25 (*Lễ Thành Hôn `28.03.2026` — Chồng & Vợ*): Cô dâu váy trắng tinh khôi, chú rể vest đen và khoảnh khắc khoe nhẫn cưới (4 ảnh).
6. **Chương V — Một Đời bên nhau (`chapter: 'mot-doi'`, trang 26–30, 14 khung hình):**
   - Trang 26 (*Giai điệu của chúng mình — “Một Đời”*): Đĩa than xoay tròn (có ảnh tròn ở tâm đĩa + 1 ảnh bên cạnh), câu trích *“Mình dành cho nhau cả một đời…”* và danh sách bài hát kỷ niệm dẫn đầu bởi *“Một Đời”*, kèm nút phát/tạm dừng trực tiếp trên trang (2 ảnh).
   - Trang 27 (*Trái tim ghép từ 12 mảnh ghép yêu thương*): Khôi phục đầy đủ lưới trái tim 12 ô (`.h1`..`.h12`) tạo hình trái tim hoàn chỉnh (8 ảnh mới + 4 điểm nhấn tiêu biểu để đủ 12 ô cân đối mà vẫn đảm bảo toàn bộ 98 media xuất hiện hết trong sách).
   - Trang 28 (*20 điều chồng thương ở vợ*): Danh sách 20 điều chân thật, đáng yêu viết theo lời chồng dành cho vợ kèm 2 ảnh (2 ảnh).
   - Trang 29 (*Lá thư kỷ niệm 3 năm chồng gửi vợ*): Dải 3 ảnh nhỏ phía trên + bức thư dài sâu sắc nhìn lại 1.096 ngày bên nhau và chặng đường làm vợ chồng phía trước + 1 ảnh lớn (4 ảnh).
   - Trang 30 (*Bìa sau — Bắt buộc*): Nền đỏ đồng bộ bìa trước, dòng chữ *“Một đời bên nhau • 17.12.2023 → mãi về sau”*, 2 ảnh kết và chữ ký *“Chồng thương vợ nhiều ♥”* (2 ảnh).

*(Tổng số ô trên 30 trang là 102 ô: chứa trọn 98 media độc nhất mỗi tấm ít nhất 1 lần, cộng 4 ô điểm nhấn ở trái tim/bìa).*

### 3. Nâng cấp trình xem sách (`BookViewer`) & Trải nghiệm quà tặng (`App`)

- **Màn chào mở quà (Thiệp phong bì nhẹ ở `/`):***(Quyết định của người xây để tạo cảm xúc bất ngờ và mở khóa quyền tự phát nhạc trên iOS Safari)*:
  - Khi mới vào `/`, hiện tấm thiệp nhỏ trang nhã trên nền đỏ ấm: *“Gửi vợ yêu • Kỷ niệm 3 năm mình bên nhau (17.12.2023 – 17.12.2026)”* cùng nút **“Mở sách & bật nhạc ♪”** (và nút phụ *“Mở không bật nhạc”*). Cú chạm của vợ sẽ mở cuốn sách ra và phát ngay bài *“Một Đời”* hợp lệ trên mọi trình duyệt di động.
- **Thanh mục lục 5 chương:**
  - Hiển thị dải nút chương gọn bên trên/dưới sách (*Mở đầu*, *Đời thường*, *Vi vu*, *Marathon*, *Về một nhà*, *Một Đời*). Khi lật trang, chương tương ứng tự sáng lên; bấm vào tên chương sẽ gọi `flip.current.turnToPage(startIndex)` (hoặc `flip`) để đến ngay trang mở đầu chương đó.
- **Khung Live Photo / Video & Lightbox chạm phóng to không đụng `StPageFlip`:**
  - Ô `Photo` hỗ trợ thêm thuộc tính video tùy chọn: với 4 khung có video/Live Photo, hiển thị nhãn nhỏ `LIVE` tinh tế và thẻ `<video muted loop playsInline preload="metadata">` (tự chạy êm khi trang đang mở).
  - Xử lý tách cử chỉ chạm và kéo: Lắng nghe `pointerdown` và `pointerup` ở vùng sách. Nếu người dùng di chuyển ngón tay `< 8px` trong `< 300ms` và đích chạm nằm trong một khung `.ph` có media, mở lớp phủ **Lightbox** toàn màn hình (và không kích hoạt lật trang góc đó); ngược lại mọi thao tác kéo/vuốt đều để `StPageFlip` lật trang mượt như cũ.
  - Trong **Lightbox**: hiển thị ảnh độ phân giải đầy đủ (`1600px`) hoặc phát video rõ nét, hiện chú thích tiêu đề trang, cho phép bấm/vuốt sang các ảnh khác trong cùng trang hoặc đóng lại bằng nút `×` / phím `Esc` / chạm nền tối.
- **Trình phát nhạc “Một Đời”:**
  - Component âm thanh dùng chung giữa thanh điều khiển `BookViewer` và đĩa than ở Trang 26. Khi nhạc đang chạy, biểu tượng đĩa than xoay nhẹ bằng CSS animation; khi tạm dừng, đĩa dừng mượt.
- **Tích hợp với Trình sửa `#/sua`:**
  - Mở rộng `emptyBook` / dữ liệu khởi tạo (`defaultGiftBook`): thay vì khởi tạo ô ảnh rỗng khi chưa có bản nháp IndexedDB, `useBook` nạp sẵn toàn bộ dữ liệu ảnh tĩnh và lời văn 3 năm của cuốn sách quà tặng.
  - `photoUrl(id)` ưu tiên đọc URL từ bộ ảnh tĩnh đi kèm (`presetPhotos[id]`), nếu không có mới tra sang Blob đã tải thêm trong IndexedDB — nhờ vậy vợ mở link trên bất kỳ điện thoại nào cũng thấy đủ 98 ảnh/video, còn chồng vào `#/sua` trên máy mình vẫn có thể thay ảnh mới hoặc sửa từng câu chữ và bấm *“Xuất JSON dữ liệu”* nếu muốn lưu cứng vào code.

## Để người xây tự quyết định

- Cách tinh chỉnh tọa độ cắt (`x`, `y`, `zoom`) mặc định của từng tấm ảnh vào từng ô trang để gương mặt hai vợ chồng luôn nằm đẹp giữa khung.
- Từng câu chữ cụ thể trong 30 trang và 20 điều chồng thương ở vợ (miễn giữ đúng xưng hô *chồng/ck – vợ/vk/bé*, đúng các mốc ngày đã chốt, tự nhiên, chân thành, không sáo rỗng, và chồng có thể sửa lại ở `#/sua`).
- Chi tiết trang trí CSS/SVG (cuộn phim, con tem, dải photobooth, huy hiệu LIVE, hiệu ứng mở thiệp) và cấu trúc tách file trong `src/template/scrapbook/` và `src/book/`.
