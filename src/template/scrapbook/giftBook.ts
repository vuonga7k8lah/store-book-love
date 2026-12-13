import { emptyBook, type BookData, type PhotoValue, type Template } from '../types'
import { pages } from './pages'

const pv = (photoId: string, x = 50, y = 42, zoom = 1): PhotoValue => ({ photoId, x, y, zoom })

const PHOTO_ASSIGNMENTS: Record<string, PhotoValue> = {
  // Trang 1: Bìa trước (2)
  bia_anh1: pv('m072', 50, 45),
  bia_anh2: pv('m091', 50, 28),

  // Chương I: Đời thường (23 unique)
  // Trang 2: 1712 Ngày mình bắt đầu (2)
  batdau_anh1: pv('m017', 50, 40),
  batdau_anh2: pv('m014', 50, 50, 1.18),
  // Trang 2b: Lịch tháng 12 khoanh trái tim ngày 17 (2)
  lich_anh1: pv('m094', 50, 38),
  lich_anh2: pv('m002', 50, 45),
  // Trang 3: Photobooth & clip 6s má hồng (4)
  pb_anh1: pv('m001', 50, 50),
  pb_anh2: pv('m004', 50, 50),
  pb_anh3: pv('m006', 50, 50),
  pb_anh4: pv('m098', 50, 40),
  // Trang 4: Hoa tặng vợ & mảnh giấy viết tay (4)
  hoa_anh1: pv('m060', 50, 50),
  hoa_anh2: pv('m022', 50, 40),
  hoa_anh3: pv('m035', 50, 38),
  hoa_anh4: pv('m049', 50, 40),
  // Trang 5: Tiệm thủ công, quán quen & siêu thị (1 ngang + 3 dọc)
  quan_ngang: pv('m027', 50, 50),
  quan_anh1: pv('m044', 50, 50),
  quan_anh2: pv('m050', 50, 42),
  quan_anh3: pv('m054', 50, 42),
  // Trang 6: Thương vợ mỗi ngày (3)
  love_anh1: pv('m002', 50, 45),
  love_anh2: pv('m010', 50, 42),
  love_anh3: pv('m045', 50, 38),
  // Trang 6b: Tin nhắn ngọt ngào giữa ck & bé (2)
  chat_anh1: pv('m045', 50, 38),
  chat_anh2: pv('m060', 50, 50),
  // Trang 7: Cuộn phim qua những tấm gương (3)
  phim1_anh1: pv('m013', 50, 45),
  phim1_anh2: pv('m021', 50, 45),
  phim1_anh3: pv('m082', 50, 42),
  // Trang 8: Những chuyến xe đèo nhau (3)
  phim2_anh1: pv('m036', 50, 42),
  phim2_anh2: pv('m058', 50, 45),
  phim2_anh3: pv('m059', 50, 45),

  // Chương II: Những chuyến vi vu
  // Trang 11a: Vé máy bay tình yêu — Love Boarding Pass (2)
  ve_anh1: pv('m073', 50, 46),
  ve_anh2: pv('m025', 50, 48),
  // Trang 9: Săn mây Tây Bắc (4)
  may_anh1: pv('m072', 50, 45),
  may_anh2: pv('m073', 50, 48),
  may_anh3: pv('m074', 50, 45),
  may_anh4: pv('m095', 50, 52),
  // Trang 10: Ninh Bình & Huế (5)
  nbh_anh1: pv('m025', 50, 48),
  nbh_anh2: pv('m026', 50, 48),
  nbh_anh3: pv('m063', 50, 38),
  nbh_anh4: pv('m065', 50, 40),
  nbh_anh5: pv('m066', 50, 38),
  // Trang 11: Biển xanh & Thủy cung (4)
  bien_anh1: pv('m003', 50, 52),
  bien_anh2: pv('m024', 50, 45),
  bien_anh3: pv('m071', 50, 42),
  bien_anh4: pv('m067', 50, 38),
  // Trang 12: Hoàng hôn & Pháo hoa ghép tim (3)
  ph_anh1: pv('m093', 50, 50),
  ph_anh2: pv('m076', 50, 45),
  ph_anh3: pv('m055', 50, 48),
  // Trang 13: Con tem & Cuộn phim du lịch (3)
  tem_anh1: pv('m007', 50, 48),
  tem_anh2: pv('m018', 50, 45),
  tem_anh3: pv('m047', 50, 45),
  // Trang 14: Mùa Giáng sinh & Chợ hoa xuân (1 ngang + 2 dọc)
  lehoi_ngang: pv('m096', 50, 35),
  lehoi_anh1: pv('m030', 50, 42),
  lehoi_anh2: pv('m092', 50, 42),
  // Trang 15: Phố đêm lung linh (2)
  dem_anh1: pv('m011', 50, 50),
  dem_anh2: pv('m029', 50, 48),
  // Trang 15b: Dây đèn đom đóm & Polaroid đung đưa (3)
  day_anh1: pv('m093', 50, 50),
  day_anh2: pv('m083', 50, 42),
  day_anh3: pv('m071', 50, 42),

  // Chương III: Cung đường Marathon (16 unique)
  // Trang 16: 5 giờ sáng & bước chạy có đôi (4)
  chaysom_anh1: pv('m009', 50, 45),
  chaysom_anh2: pv('m016', 50, 50),
  chaysom_anh3: pv('m062', 50, 45),
  chaysom_anh4: pv('m043', 50, 48),
  // Trang 17: Chạy xuyên màn đêm Hà Nội (3 ngang + 1 dọc)
  chaydem_ngang1: pv('m069', 50, 40),
  chaydem_ngang2: pv('m068', 50, 42),
  chaydem_ngang3: pv('m087', 50, 38),
  chaydem_doc: pv('m061', 50, 42),
  // Trang 18: Nắm tay qua vạch Finish (4)
  dich_anh1: pv('m034', 50, 48),
  dich_anh2: pv('m033', 50, 48),
  dich_anh3: pv('m086', 50, 42),
  dich_anh4: pv('m032', 50, 42),
  // Trang 19: Đứng bục & Huy chương (1 ngang + 3 dọc)
  buc_ngang: pv('m028', 50, 42),
  buc_anh1: pv('m064', 50, 36),
  buc_anh2: pv('m008', 50, 42),
  buc_anh3: pv('m051', 50, 45),

  // Chương IV: Về chung một nhà (17 unique)
  // Trang 20: 3 năm & Con đường 5 cột mốc (2)
  nam_anh1: pv('m094', 50, 38),
  nam_anh2: pv('m083', 50, 42),
  // Trang 21: Lời cầu hôn & Giấy Đăng ký kết hôn (4)
  cauhon_anh1: pv('m023', 50, 42),
  cauhon_anh2: pv('m031', 50, 45),
  cauhon_anh3: pv('m019', 50, 38),
  cauhon_anh4: pv('m078', 50, 42),
  // Trang 22: Lễ Dạm Ngõ 03/03/2025 & Gia đình (1 ngang + 2 dọc)
  damngo_ngang: pv('m005', 50, 42),
  damngo_doc1: pv('m084', 50, 42),
  damngo_doc2: pv('m090', 50, 38),
  // Trang 23: Lễ Ăn Hỏi 15/03/2026 (4 ngang)
  anhoi_ngang1: pv('m038', 50, 38),
  anhoi_ngang2: pv('m039', 50, 38),
  anhoi_ngang3: pv('m037', 50, 38),
  anhoi_ngang4: pv('m040', 50, 38),
  // Trang 24: Lễ Thành Hôn 28/03/2026 (2 ngang)
  cuoi1_ngang1: pv('m041', 50, 38),
  cuoi1_ngang2: pv('m042', 50, 40),
  // Trang 25: Chính thức Chồng & Vợ (2 dọc)
  cuoi2_doc1: pv('m089', 50, 32),
  cuoi2_doc2: pv('m091', 50, 28),

  // Chương V: Một Đời bên nhau (18 unique + 2 bìa sau)
  // Trang 26: Bài hát Một Đời (2)
  hat_anh: pv('m056', 50, 42),
  hat_dia: pv('m075', 50, 50),
  // Trang 27: Trái tim 12 mảnh ghép (12)
  tim_anh1: pv('m020', 50, 42),
  tim_anh2: pv('m046', 50, 40),
  tim_anh3: pv('m048', 50, 42),
  tim_anh4: pv('m053', 50, 38),
  tim_anh5: pv('m052', 50, 42),
  tim_anh6: pv('m079', 50, 42),
  tim_anh7: pv('m081', 50, 42),
  tim_anh8: pv('m085', 50, 38),
  tim_anh9: pv('m097', 50, 42),
  tim_anh10: pv('m012', 50, 48),
  tim_anh11: pv('m015', 50, 50),
  tim_anh12: pv('m070', 50, 48),
  // Trang 28: 20 điều chồng thương ở vợ (2)
  yeu_anh1: pv('m077', 50, 42),
  yeu_anh2: pv('m080', 50, 45),
  // Trang 28b: Phiếu đặc quyền của vợ yêu — Love Coupons (2)
  phieu_anh1: pv('m023', 50, 42),
  phieu_anh2: pv('m049', 50, 40),
  // Trang 29: Lá thư kỷ niệm 3 năm gửi vợ (2)
  tiep_anh1: pv('m057', 50, 42),
  tiep_anh2: pv('m088', 50, 45),
  // Trang 30: Bìa sau (2)
  cuoi_anh1: pv('m089', 50, 32),
  cuoi_anh2: pv('m093', 50, 50),
}

const baseTemplate: Pick<Template, 'id' | 'name' | 'pages'> = {
  id: 'scrapbook-do',
  name: 'Ba năm mình bên nhau — Hùng Vương ♥ Phạm Hạnh',
  pages,
}

export const giftBook: BookData = (() => {
  const data = emptyBook(baseTemplate as Template)
  for (const [slotId, photoVal] of Object.entries(PHOTO_ASSIGNMENTS)) {
    data.values[slotId] = photoVal
  }
  return data
})()
