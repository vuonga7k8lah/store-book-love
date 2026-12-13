import type { ChapterDef, PageDef, PageProps, PhotoValue, SlotDef } from '../types'

const photo = (id: string, label: string): SlotDef => ({ id, kind: 'photo', label })
const photos = (prefix: string, n: number, labelPrefix = 'Ảnh') =>
  Array.from({ length: n }, (_, i) => photo(`${prefix}${i + 1}`, `${labelPrefix} ${i + 1}`))
const text = (id: string, label: string, def: string, max: number, multiline = false): SlotDef =>
  ({ id, kind: 'text', label, default: def, max, multiline })
const date = (id: string, label: string, def: string): SlotDef => ({ id, kind: 'date', label, default: def })
const list = (id: string, label: string, def: string[], maxItems: number, maxLength: number): SlotDef =>
  ({ id, kind: 'list', label, default: def, maxItems, maxLength })

export const chapters: ChapterDef[] = [
  { id: 'mo-dau', label: 'Mở đầu' },
  { id: 'doi-thuong', label: 'Đời thường' },
  { id: 'vi-vu', label: 'Vi vu' },
  { id: 'marathon', label: 'Marathon' },
  { id: 've-mot-nha', label: 'Về một nhà' },
  { id: 'mot-doi', label: 'Một Đời' },
]

function Photo({ p, id, className = '' }: { p: PageProps; id: string; className?: string }) {
  const v = p.values[id] as PhotoValue | undefined
  const url = v && p.photoUrl(v.photoId)
  const vid = v && p.videoUrl?.(v.photoId)
  const mediaStyle = v ? {
    objectPosition: `${v.x}% ${v.y}%`,
    transformOrigin: `${v.x}% ${v.y}%`,
    transform: `scale(${v.zoom})`,
  } : undefined

  return (
    <div
      className={`ph ${className}`}
      data-slot-id={id}
      data-photo-id={v && url ? v.photoId : undefined}
    >
      {v && url ? (
        <>
          {vid ? (
            <>
              <video src={vid} poster={url} muted loop autoPlay playsInline preload="metadata" style={mediaStyle} />
              <span className="live-badge">LIVE</span>
            </>
          ) : (
            <img src={url} alt="" loading="lazy" decoding="async" style={mediaStyle} />
          )}
        </>
      ) : <span className="ph-empty">♥</span>}
    </div>
  )
}

const str = (p: PageProps, id: string) => (p.values[id] as string) ?? ''
const items = (p: PageProps, id: string) => ((p.values[id] as string[]) ?? []).filter(Boolean)
const day = (p: PageProps, id: string) => str(p, id).split('-').reverse().join('.')
const T = ({ p, id, className }: { p: PageProps; id: string; className: string }) =>
  <div className={`tx ${className}`}>{str(p, id)}</div>

export const pages: PageDef[] = [
  // 1. Bìa trước (2 slots)
  {
    id: 'bia', title: 'Bìa trước', chapterId: 'mo-dau', required: true,
    slots: [
      text('bia_tieude', 'Tiêu đề', 'Ba năm mình bên nhau', 40),
      text('bia_capdoi', 'Tên hai vợ chồng', 'Hùng Vương ♥ Phạm Hạnh', 40),
      photo('bia_anh1', 'Ảnh bìa'),
      photo('bia_anh2', 'Ảnh bìa 2'),
      date('bia_ngay', 'Ngày bắt đầu yêu', '2023-12-17'),
      date('bia_kyniem', 'Kỷ niệm 3 năm', '2026-12-17'),
    ],
    Component: p => (
      <div className="pg red center">
        <div className="gold-tag foil-shimmer">Kỷ niệm 3 năm yêu nhau</div>
        <T p={p} id="bia_tieude" className="script xl" />
        <div className="duo-portraits">
          <Photo p={p} id="bia_anh1" className="cover-photo framed" />
          <Photo p={p} id="bia_anh2" className="cover-photo framed" />
        </div>
        <T p={p} id="bia_capdoi" className="serif" />
        <div className="tx mono">{day(p, 'bia_ngay')} — {day(p, 'bia_kyniem')}</div>
      </div>
    ),
  },

  // CHƯƠNG I — ĐỜI THƯỜNG (Trang 2–8, 23 slots)
  // 2. Ngày mình bắt đầu (2 slots)
  {
    id: 'batdau', title: '1712 — Ngày mình bắt đầu', chapterId: 'doi-thuong',
    slots: [
      text('batdau_so', 'Ngày ghi to', '1712', 4),
      text('batdau_tieude', 'Tiêu đề', 'Ngày chồng có vợ trong đời', 40),
      text('batdau_chu', 'Câu chuyện', 'Ngày 17/12/2023, từ hai người thương nhau, mình bắt đầu viết chung một hành trình. Ba năm nhìn lại, điều may mắn nhất của chồng vẫn là hôm ấy đã nắm lấy tay bé.', 280, true),
      ...photos('batdau_anh', 2),
    ],
    Component: p => (
      <div className="pg brown col spread-between">
        <div className="batdau-top">
          <div className="batdau-head">
            <T p={p} id="batdau_so" className="num-badge" />
            <T p={p} id="batdau_tieude" className="script lg" />
          </div>
          <T p={p} id="batdau_chu" className="body" />
        </div>
        <div className="duo-portraits">
          <Photo p={p} id="batdau_anh1" className="polaroid washi tilt-l" />
          <Photo p={p} id="batdau_anh2" className="polaroid washi tilt-r" />
        </div>
      </div>
    ),
  },

  // 2b. Lịch tháng 12/2023 khoanh trái tim ngày 17 (2 slots)
  {
    id: 'lich1712', title: 'Lịch tháng 12 — Ngày khoanh tròn trái tim', chapterId: 'doi-thuong',
    slots: [
      text('lich_thang', 'Tháng năm', 'Tháng 12 • 2023', 24),
      text('lich_tieude', 'Tiêu đề', 'Chủ nhật 17.12 — Ngày đặc biệt nhất', 44),
      text('lich_ghichu', 'Ghi chú tay', 'Giữa 31 ngày mùa đông năm ấy, có một ngày Chủ nhật đã biến hai đứa thành “chúng mình” suốt cả đời.', 180, true),
      ...photos('lich_anh', 2),
    ],
    Component: p => (
      <div className="pg paper col">
        <div className="cal-card">
          <div className="cal-head">
            <T p={p} id="lich_thang" className="mono" />
            <span className="cal-heart-tag">♥ save our date</span>
          </div>
          <div className="cal-weekdays">
            {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => <span key={d}>{d}</span>)}
          </div>
          <div className="cal-days" aria-hidden="true">
            {['', '', '', '', ...Array.from({ length: 31 }, (_, idx) => String(idx + 1))].map((d, idx) => (
              <span key={idx} className={`cal-day${d === '17' ? ' love-day' : ''}`}>
                {d}
              </span>
            ))}
          </div>
        </div>
        <T p={p} id="lich_tieude" className="script lg center-text" />
        <div className="duo-portraits compact-duo">
          <Photo p={p} id="lich_anh1" className="polaroid washi tilt-l" />
          <Photo p={p} id="lich_anh2" className="polaroid washi tilt-r" />
        </div>
        <T p={p} id="lich_ghichu" className="tiny italic" />
      </div>
    ),
  },

  // 3. Photobooth & clip 6s (4 slots)
  {
    id: 'photobooth', title: 'Photobooth & biểu cảm của bé', chapterId: 'doi-thuong',
    slots: [
      text('pb_tieude', 'Tiêu đề', 'Những khung hình nhí nhố của hai đứa', 45),
      text('pb_chu', 'Lời nhắn', 'Đứng trước ống kính cùng vợ lúc nào cũng đầy ắp tiếng cười — từ những dải ảnh lấy liền tới thước phim má hồng đáng yêu.', 200, true),
      ...photos('pb_anh', 4),
    ],
    Component: p => (
      <div className="pg cream col spread-between">
        <T p={p} id="pb_tieude" className="script lg center-text" />
        <div className="quad-portraits">
          {[1, 2, 3, 4].map(i => <Photo key={i} p={p} id={`pb_anh${i}`} className="framed" />)}
        </div>
        <T p={p} id="pb_chu" className="body italic" />
      </div>
    ),
  },

  // 4. Những bó hoa & mảnh giấy viết tay (4 slots)
  {
    id: 'hoatang', title: 'Hoa & mảnh giấy thương nhau', chapterId: 'doi-thuong',
    slots: [
      text('hoa_tieude', 'Tiêu đề', 'Hoa tặng vợ & nét chữ thương chồng', 45),
      text('hoa_chu', 'Lời nhắn', 'Chồng thích nhìn mắt bé sáng lên mỗi lần ôm bó hoa trong thang máy, và càng trân quý tờ giấy nhỏ vợ nắn nót viết tay để lại bên cạnh.', 200, true),
      ...photos('hoa_anh', 4),
    ],
    Component: p => (
      <div className="pg pink dots col spread-between">
        <T p={p} id="hoa_tieude" className="script lg center-text" />
        <div className="quad-portraits">
          {[1, 2, 3, 4].map(i => <Photo key={i} p={p} id={`hoa_anh${i}`} className="polaroid" />)}
        </div>
        <T p={p} id="hoa_chu" className="body center-text" />
      </div>
    ),
  },

  // 5. Tiệm thủ công, quán quen & góc siêu thị (1 ngang + 3 dọc = 4 slots)
  {
    id: 'quanquen', title: 'Góc quán quen & siêu thị cuối tuần', chapterId: 'doi-thuong',
    slots: [
      text('quan_tieude', 'Tiêu đề', 'Hạnh phúc ở những buổi chiều bình yên', 45),
      photo('quan_ngang', 'Ảnh ngang tiệm thủ công'),
      ...photos('quan_anh', 3),
      text('quan_chu', 'Chú thích', 'Cùng làm khung ảnh nhỏ, đọc sách ở quán cà phê, ăn bữa đồ nướng rồi ghé siêu thị — ở đâu có vk cũng thấy ấm lòng.', 180, true),
    ],
    Component: p => (
      <div className="pg paper col spread-between">
        <T p={p} id="quan_tieude" className="serif" />
        <Photo p={p} id="quan_ngang" className="hero-landscape framed" />
        <div className="trio-strip">
          {[1, 2, 3].map(i => <Photo key={i} p={p} id={`quan_anh${i}`} className="framed" />)}
        </div>
        <T p={p} id="quan_chu" className="tiny italic" />
      </div>
    ),
  },

  // 6. I Love You (3 slots)
  {
    id: 'iloveyou', title: 'Thương vợ mỗi ngày', chapterId: 'doi-thuong',
    slots: [
      text('love_tieude', 'Tiêu đề', 'Chồng thương vợ nhiều lắm', 36),
      text('love_cau', 'Câu nhắn', 'Ba năm qua và cả một đời phía trước, bé vẫn luôn là điều dịu dàng nhất của chồng.', 140, true),
      ...photos('love_anh', 3),
    ],
    Component: p => (
      <div className="pg red dots col spread-between">
        <T p={p} id="love_tieude" className="script xl center-text" />
        <div className="quad-portraits">
          <Photo p={p} id="love_anh1" className="framed" />
          <div className="block paper center"><T p={p} id="love_cau" className="body italic" /></div>
          <Photo p={p} id="love_anh2" className="framed" />
          <Photo p={p} id="love_anh3" className="framed" />
        </div>
      </div>
    ),
  },

  // 6b. Khung tin nhắn thương nhớ giữa ck & bé (2 slots)
  {
    id: 'tinnhan', title: 'Tin nhắn ngọt ngào mỗi ngày của hai đứa', chapterId: 'doi-thuong',
    slots: [
      text('chat_ten', 'Tên khung chat', '♥ Bé yêu của chồng • 1.096 ngày thương', 46),
      text('chat_msg1', 'Tin nhắn vợ 1', 'Chồng ơi hôm nay đi làm có mệt không? Tối về ăn cơm cùng vk nhé ♥', 110),
      text('chat_msg2', 'Tin nhắn chồng 1', 'Chỉ cần nhìn thấy nụ cười của bé là bao nhiêu mệt mỏi bay hết luôn!', 110),
      text('chat_msg3', 'Tin nhắn vợ 2', 'Thương ck nhất trên đời luôn á ❀', 90),
      text('chat_msg4', 'Tin nhắn chồng 2', 'Chồng cũng thương vợ — hôm nay, ngày mai và cả một đời sau nữa ♥', 110),
      ...photos('chat_anh', 2),
    ],
    Component: p => (
      <div className="pg pink col">
        <div className="chat-window">
          <div className="chat-header">
            <span className="chat-dot" />
            <T p={p} id="chat_ten" className="tiny" />
          </div>
          <div className="chat-feed">
            <div className="bubble left"><T p={p} id="chat_msg1" className="tiny" /></div>
            <div className="bubble right"><T p={p} id="chat_msg2" className="tiny" /></div>
            <div className="duo-portraits chat-photos">
              <Photo p={p} id="chat_anh1" className="sticker-ph tilt-l" />
              <Photo p={p} id="chat_anh2" className="sticker-ph tilt-r" />
            </div>
            <div className="bubble left"><T p={p} id="chat_msg3" className="tiny" /></div>
            <div className="bubble right"><T p={p} id="chat_msg4" className="tiny" /></div>
          </div>
        </div>
      </div>
    ),
  },

  // 7. Cuộn phim gương & ánh mắt (3 slots)
  {
    id: 'phim1', title: 'Cuộn phim qua những tấm gương', chapterId: 'doi-thuong',
    slots: [
      text('phim1_tieude', 'Tiêu đề', 'Mỗi tấm gương đều giữ bóng hai đứa', 45),
      ...photos('phim1_anh', 3),
      text('phim1_chu', 'Dòng cuối', 'Đi tới đâu cũng nhớ chụp chung một tấm hình nắm tay nhau.', 120),
    ],
    Component: p => (
      <div className="pg black col spread-between">
        <T p={p} id="phim1_tieude" className="script lg center-text" />
        <div className="film-strip trio-strip">
          {[1, 2, 3].map(i => <Photo key={i} p={p} id={`phim1_anh${i}`} />)}
        </div>
        <T p={p} id="phim1_chu" className="small center-text" />
      </div>
    ),
  },

  // 8. Cuộn phim những chuyến xe đèo nhau (3 slots)
  {
    id: 'phim2', title: 'Những vòng xe đèo vợ qua phố', chapterId: 'doi-thuong',
    slots: [
      text('phim2_tieude', 'Tiêu đề', 'Sau lưng chồng luôn có vòng tay bé', 45),
      ...photos('phim2_anh', 3),
      text('phim2_chu', 'Dòng cuối', 'Đội mũ bảo hiểm, tựa vai nhau đi qua bao mùa nắng gió Hà Nội.', 120),
    ],
    Component: p => (
      <div className="pg cream col spread-between">
        <T p={p} id="phim2_tieude" className="serif" />
        <div className="trio-strip">
          {[1, 2, 3].map(i => <Photo key={i} p={p} id={`phim2_anh${i}`} className="polaroid" />)}
        </div>
        <T p={p} id="phim2_chu" className="body italic" />
      </div>
    ),
  },

  // CHƯƠNG II — NHỮNG CHUYẾN VI VU (Trang 11–19)
  // 11a. Tấm vé chuyến bay hạnh phúc — Love Boarding Pass (2 slots)
  {
    id: 'vetauyeu', title: 'Tấm vé hành trình — Love Boarding Pass', chapterId: 'vi-vu',
    slots: [
      text('ve_hang', 'Hãng bay', 'LOVE AIRLINES • VÉ HẠNH PHÚC TRỌN ĐỜI', 45),
      text('ve_khach', 'Hành khách', 'HÙNG VƯƠNG ♥ PHẠM HẠNH', 40),
      text('ve_di', 'Điểm đi', '17.12.23', 14),
      text('ve_den', 'Điểm đến', 'MÃI MÃI', 14),
      text('ve_loi', 'Lời nhắn trên vé', 'Mỗi chuyến đi cùng vợ là một trang thanh xuân rực rỡ mà chồng luôn muốn cất giữ thật kỹ.', 170, true),
      ...photos('ve_anh', 2),
    ],
    Component: p => (
      <div className="pg cream col">
        <div className="boarding-pass">
          <div className="bp-top">
            <T p={p} id="ve_hang" className="mono" />
          </div>
          <div className="bp-route">
            <T p={p} id="ve_di" className="serif" />
            <span className="bp-plane" aria-hidden="true">✈ ♥</span>
            <T p={p} id="ve_den" className="serif" />
          </div>
          <div className="bp-meta">
            <div><span className="bp-lbl">HÀNH KHÁCH</span><T p={p} id="ve_khach" className="tiny" /></div>
            <div><span className="bp-lbl">GHẾ</span><div className="tx tiny"><strong>BÊN NHAU</strong></div></div>
          </div>
          <div className="bp-tear" aria-hidden="true" />
          <div className="bp-barcode" aria-hidden="true">║▌║█║▌│║▌█║ ♥ 17122023 ♥ ║▌│█║▌║</div>
        </div>
        <div className="duo-portraits compact-duo">
          <Photo p={p} id="ve_anh1" className="polaroid washi tilt-l" />
          <Photo p={p} id="ve_anh2" className="polaroid washi tilt-r" />
        </div>
        <T p={p} id="ve_loi" className="tiny italic" />
      </div>
    ),
  },

  // 9. Săn mây Tây Bắc (4 slots)
  {
    id: 'sanmay', title: 'Săn mây & những đỉnh núi mình qua', chapterId: 'vi-vu',
    slots: [
      text('may_tieude', 'Tiêu đề', 'Ôm vợ giữa biển mây đại ngàn', 45),
      text('may_chu', 'Lời nhắn', 'Bình minh trên núi se lạnh, nhưng ôm bé trong tay nhìn mây trôi dưới chân thì ấm vô cùng.', 160, true),
      ...photos('may_anh', 4),
    ],
    Component: p => (
      <div className="pg brown col spread-between">
        <T p={p} id="may_tieude" className="script lg center-text" />
        <div className="quad-portraits">
          {[1, 2, 3, 4].map(i => <Photo key={i} p={p} id={`may_anh${i}`} className="framed" />)}
        </div>
        <T p={p} id="may_chu" className="tiny center-text" />
      </div>
    ),
  },

  // 10. Ninh Bình & Cố đô Huế (5 slots)
  {
    id: 'ninhbinhhue', title: 'Non nước Ninh Bình & Cố đô Huế', chapterId: 'vi-vu',
    slots: [
      text('nbh_tieude', 'Tiêu đề', 'Từ bến thuyền Tràng An tới kinh thành Huế', 48),
      ...photos('nbh_anh', 5),
    ],
    Component: p => (
      <div className="pg paper col">
        <T p={p} id="nbh_tieude" className="script lg center-text" />
        <div className="mosaic5">
          {[1, 2, 3, 4, 5].map(i => <Photo key={i} p={p} id={`nbh_anh${i}`} className="framed" />)}
        </div>
      </div>
    ),
  },

  // 11. Biển xanh & Thủy cung ánh sáng (4 slots)
  {
    id: 'bienxanh', title: 'Gió biển xanh & Thủy cung ánh sáng', chapterId: 'vi-vu',
    slots: [
      text('bien_tieude', 'Tiêu đề', 'Biển rộng mấy cũng vừa một cái tựa vai', 45),
      ...photos('bien_anh', 4),
      text('bien_chu', 'Chú thích', 'Mặc áo đôi đón gió biển, rồi lạc vào thế giới sứa lung linh như cổ tích.', 150),
    ],
    Component: p => (
      <div className="pg cream col spread-between">
        <T p={p} id="bien_tieude" className="serif" />
        <div className="quad-portraits">
          {[1, 2, 3, 4].map(i => <Photo key={i} p={p} id={`bien_anh${i}`} className="framed" />)}
        </div>
        <T p={p} id="bien_chu" className="tiny italic" />
      </div>
    ),
  },

  // 12. Hoàng hôn & Pháo hoa ghép trái tim (3 slots)
  {
    id: 'phaohoa', title: 'Hoàng hôn & Pháo hoa ghép trái tim', chapterId: 'vi-vu',
    slots: [
      text('ph_tieude', 'Tiêu đề', 'Bầu trời rực rỡ nhất là bầu trời có vợ', 48),
      ...photos('ph_anh', 3),
      text('ph_chu', 'Lời nhắn', 'Khoảnh khắc hai bàn tay ghép thành trái tim dưới pháo hoa đêm giao mùa — chồng vẫn nhớ mãi.', 160, true),
    ],
    Component: p => (
      <div className="pg black col spread-between">
        <T p={p} id="ph_tieude" className="script lg center-text" />
        <div className="trio-strip">
          {[1, 2, 3].map(i => <Photo key={i} p={p} id={`ph_anh${i}`} className="framed" />)}
        </div>
        <T p={p} id="ph_chu" className="small center-text" />
      </div>
    ),
  },

  // 13. Con tem & Cuộn phim du lịch (3 slots)
  {
    id: 'temthu', title: 'Con tem & dấu chân hành trình', chapterId: 'vi-vu',
    slots: [
      text('tem_chu', 'Chữ trên tem', 'Đi đâu cũng được, miễn là cùng vợ', 40),
      ...photos('tem_anh', 3),
    ],
    Component: p => (
      <div className="pg red col">
        <div className="tem-grid">
          <div className="stamp">
            <T p={p} id="tem_chu" className="script md center-text" />
            <Photo p={p} id="tem_anh1" className="grow" />
          </div>
          <div className="stack2">
            <Photo p={p} id="tem_anh2" className="framed" />
            <Photo p={p} id="tem_anh3" className="framed" />
          </div>
        </div>
      </div>
    ),
  },

  // 14. Giáng sinh & Chợ hoa xuân (1 ngang + 2 dọc = 3 slots)
  {
    id: 'mualehoi', title: 'Mùa Giáng sinh & sắc hoa ngày Tết', chapterId: 'vi-vu',
    slots: [
      text('lehoi_tieude', 'Tiêu đề', 'Ba mùa đông đi qua đều ấm vì có bé', 45),
      photo('lehoi_ngang', 'Ảnh ngang mùa Giáng sinh'),
      ...photos('lehoi_anh', 2),
    ],
    Component: p => (
      <div className="pg pink col spread-between">
        <T p={p} id="lehoi_tieude" className="script lg center-text" />
        <Photo p={p} id="lehoi_ngang" className="hero-landscape framed" />
        <div className="duo-portraits compact-duo">
          <Photo p={p} id="lehoi_anh1" className="framed" />
          <Photo p={p} id="lehoi_anh2" className="framed" />
        </div>
      </div>
    ),
  },

  // 15. Đêm phố lung linh (2 slots)
  {
    id: 'phodem', title: 'Phố đêm lung linh ánh đèn', chapterId: 'vi-vu',
    slots: [
      text('dem_tieude', 'Tiêu đề', 'Nắm tay vợ giữa phố đêm rực sáng', 45),
      ...photos('dem_anh', 2),
      text('dem_chu', 'Chú thích', 'Thành phố lên đèn là lúc hai đứa lại rủ nhau dạo hết những con đường quen.', 140),
    ],
    Component: p => (
      <div className="pg brown col spread-between">
        <T p={p} id="dem_tieude" className="serif" />
        <div className="duo-portraits">
          <Photo p={p} id="dem_anh1" className="polaroid washi tilt-l" />
          <Photo p={p} id="dem_anh2" className="polaroid washi tilt-r" />
        </div>
        <T p={p} id="dem_chu" className="body italic" />
      </div>
    ),
  },

  // 15b. Dây đèn đom đóm & kẹp ảnh Polaroid đung đưa (3 slots)
  {
    id: 'dayanh', title: 'Dây đèn đom đóm & kẹp gỗ Polaroid', chapterId: 'vi-vu',
    slots: [
      text('day_tieude', 'Tiêu đề', 'Lung linh những đêm mình bên nhau', 44),
      text('day_chu', 'Lời nhắn', 'Gió khẽ đung đưa những tấm hình kỷ niệm dưới ánh đèn vàng ấm áp như vòng tay của hai đứa.', 170, true),
      ...photos('day_anh', 3),
    ],
    Component: p => (
      <div className="pg black fairy-bg col spread-between">
        <T p={p} id="day_tieude" className="script lg center-text" />
        <div className="clothesline-wrap">
          <div className="fairy-wire" aria-hidden="true">
            <span className="bulb b1" /><span className="bulb b2" /><span className="bulb b3" /><span className="bulb b4" /><span className="bulb b5" />
          </div>
          <div className="hanging-row">
            {[1, 2, 3].map(i => (
              <div key={i} className={`hanging-card sway-${i}`}>
                <span className="wood-clip" aria-hidden="true" />
                <Photo p={p} id={`day_anh${i}`} className="polaroid" />
              </div>
            ))}
          </div>
        </div>
        <T p={p} id="day_chu" className="small center-text" />
      </div>
    ),
  },

  // CHƯƠNG III — CUNG ĐƯỜNG MARATHON (Trang 16–19, 16 slots)
  // 16. 5 giờ sáng & bước chạy có đôi (4 slots)
  {
    id: 'chaysom', title: '5 giờ sáng & những bước chạy có đôi', chapterId: 'marathon',
    slots: [
      text('chaysom_tieude', 'Tiêu đề', 'Bạn đời cũng là bạn đồng hành từng cây số', 48),
      ...photos('chaysom_anh', 4),
      text('chaysom_chu', 'Lời nhắn', 'Từ những buổi dậy sớm chạy ven hồ tới chiếc áo BIB xếp ngay ngắn — vợ chồng mình luôn tiếp sức cho nhau.', 170, true),
    ],
    Component: p => (
      <div className="pg paper col spread-between">
        <div className="label">OUR RUNNING MILES</div>
        <T p={p} id="chaysom_tieude" className="script md center-text" />
        <div className="quad-portraits">
          {[1, 2, 3, 4].map(i => <Photo key={i} p={p} id={`chaysom_anh${i}`} className="framed" />)}
        </div>
        <T p={p} id="chaysom_chu" className="tiny center-text" />
      </div>
    ),
  },

  // 17. Chạy xuyên màn đêm Hà Nội (3 ngang + 1 dọc = 4 slots)
  {
    id: 'chaydem', title: 'Chạy xuyên màn đêm Hà Nội', chapterId: 'marathon',
    slots: [
      text('chaydem_tieude', 'Tiêu đề', 'Nắm tay chạy giữa đêm Thủ đô', 45),
      ...photos('chaydem_ngang', 3, 'Ảnh ngang chạy đêm'),
      photo('chaydem_doc', 'Ảnh dọc giữa đoàn chạy'),
    ],
    Component: p => (
      <div className="pg black col spread-between">
        <T p={p} id="chaydem_tieude" className="script lg center-text" />
        <Photo p={p} id="chaydem_ngang1" className="hero-landscape framed" />
        <div className="chaydem-mix">
          <div className="stack2">
            <Photo p={p} id="chaydem_ngang2" className="framed" />
            <Photo p={p} id="chaydem_ngang3" className="framed" />
          </div>
          <Photo p={p} id="chaydem_doc" className="framed" />
        </div>
      </div>
    ),
  },

  // 18. Nắm tay nhau qua vạch Finish (4 slots)
  {
    id: 'vachdich', title: 'Nắm tay nhau qua vạch Finish', chapterId: 'marathon',
    slots: [
      text('dich_tieude', 'Tiêu đề', 'Mọi vạch đích đều đẹp hơn khi nắm tay vợ', 48),
      ...photos('dich_anh', 4),
    ],
    Component: p => (
      <div className="pg red dots col spread-between">
        <T p={p} id="dich_tieude" className="script lg center-text" />
        <div className="quad-portraits">
          {[1, 2, 3, 4].map(i => <Photo key={i} p={p} id={`dich_anh${i}`} className="framed" />)}
        </div>
      </div>
    ),
  },

  // 19. Cùng đứng trên bục chiến thắng (1 ngang + 3 dọc = 4 slots)
  {
    id: 'buchuychuong', title: 'Huy chương của sự bền bỉ bên nhau', chapterId: 'marathon',
    slots: [
      text('buc_tieude', 'Tiêu đề', 'Giải thưởng lớn nhất của chồng chính là vợ', 48),
      photo('buc_ngang', 'Ảnh ngang đứng bục'),
      ...photos('buc_anh', 3),
    ],
    Component: p => (
      <div className="pg cream col spread-between">
        <T p={p} id="buc_tieude" className="serif" />
        <Photo p={p} id="buc_ngang" className="hero-landscape framed" />
        <div className="trio-strip">
          {[1, 2, 3].map(i => <Photo key={i} p={p} id={`buc_anh${i}`} className="framed" />)}
        </div>
      </div>
    ),
  },

  // CHƯƠNG IV — VỀ CHUNG MỘT NHÀ (Trang 20–25, 17 slots)
  // 20. 3 năm & Con đường 5 cột mốc vàng (2 slots)
  {
    id: 'conduong', title: '3 năm & Con đường về chung một nhà', chapterId: 've-mot-nha',
    slots: [
      text('nam_so', 'Số năm', '3', 2),
      ...photos('nam_anh', 2),
      date('moc_ngay1', 'Mốc 1: Yêu nhau', '2023-12-17'), text('moc_chu1', 'Tên mốc 1', 'Ngày mình bắt đầu yêu', 34),
      date('moc_ngay2', 'Mốc 2: Dạm ngõ', '2025-03-03'), text('moc_chu2', 'Tên mốc 2', 'Lễ dạm ngõ thưa chuyện hai nhà', 34),
      date('moc_ngay3', 'Mốc 3: Ăn hỏi', '2026-03-15'), text('moc_chu3', 'Tên mốc 3', 'Lễ ăn hỏi sắc đỏ uyên ương', 34),
      date('moc_ngay4', 'Mốc 4: Ngày cưới', '2026-03-28'), text('moc_chu4', 'Tên mốc 4', 'Lễ thành hôn — Về chung một nhà', 34),
      date('moc_ngay5', 'Mốc 5: 3 năm', '2026-12-17'), text('moc_chu5', 'Tên mốc 5', 'Tròn 3 năm yêu thương', 34),
    ],
    Component: p => (
      <div className="pg paper two">
        <div className="col road-left">
          <div className="year"><T p={p} id="nam_so" className="bignum dark" /><span className="serif">NĂM</span></div>
          {[1, 2].map(i => <Photo key={i} p={p} id={`nam_anh${i}`} className="road-photo framed" />)}
        </div>
        <div className="col">
          <div className="script md center-text">Hành trình yêu</div>
          <div className="road">
            <svg viewBox="0 0 100 220" preserveAspectRatio="none" aria-hidden="true">
              <path d="M25 0 C90 45 10 85 75 130 S15 180 65 220" fill="none" stroke="#8e1622" strokeWidth="10" />
              <path d="M25 0 C90 45 10 85 75 130 S15 180 65 220" fill="none" stroke="#fff" strokeWidth="1.2" strokeDasharray="4 4" />
            </svg>
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="stop">
                <span className="pin">♥</span>
                <div>
                  <div className="tx tiny"><strong>{day(p, `moc_ngay${i}`)}</strong></div>
                  <T p={p} id={`moc_chu${i}`} className="tiny" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },

  // 21. Lời cầu hôn & Giấy Đăng ký kết hôn (4 slots)
  {
    id: 'cauhon', title: 'Lời cầu hôn & Tờ giấy Đăng ký kết hôn', chapterId: 've-mot-nha',
    slots: [
      text('cauhon_tieude', 'Tiêu đề', 'Từ lời cầu hôn đến ngày thành vợ chồng hợp pháp', 52),
      ...photos('cauhon_anh', 4),
      text('cauhon_chu', 'Lời nhắn', 'Dưới ánh đèn ấm áp em gật đầu đồng ý, rồi hai đứa tự hào cầm trên tay tờ Giấy chứng nhận kết hôn.', 170, true),
    ],
    Component: p => (
      <div className="pg brown col spread-between">
        <T p={p} id="cauhon_tieude" className="script md center-text" />
        <div className="quad-portraits">
          {[1, 2, 3, 4].map(i => <Photo key={i} p={p} id={`cauhon_anh${i}`} className="framed" />)}
        </div>
        <T p={p} id="cauhon_chu" className="tiny center-text" />
      </div>
    ),
  },

  // 22. Lễ Dạm Ngõ 03/03/2025 & Gia đình hai bên (1 ngang + 2 dọc = 3 slots)
  {
    id: 'damngo', title: 'Dạm ngõ 03.03.2025 & Tình thân hai họ', chapterId: 've-mot-nha',
    slots: [
      text('damngo_tieude', 'Tiêu đề', 'Thưa chuyện trầu cau — Hai nhà kết nghĩa', 48),
      date('damngo_ngay', 'Ngày lễ dạm ngõ', '2025-03-03'),
      photo('damngo_ngang', 'Ảnh ngang gia đình'),
      ...photos('damngo_doc', 2, 'Ảnh dọc ngày lễ'),
    ],
    Component: p => (
      <div className="pg cream col spread-between">
        <div className="tx mono center-text">Dạm ngõ {day(p, 'damngo_ngay')}</div>
        <T p={p} id="damngo_tieude" className="script lg center-text" />
        <Photo p={p} id="damngo_ngang" className="hero-landscape framed" />
        <div className="duo-portraits compact-duo">
          <Photo p={p} id="damngo_doc1" className="framed" />
          <Photo p={p} id="damngo_doc2" className="framed" />
        </div>
      </div>
    ),
  },

  // 23. Lễ Ăn Hỏi 15/03/2026 sắc đỏ uyên ương (4 ảnh ngang = 4 slots)
  {
    id: 'anhoi', title: 'Lễ Ăn Hỏi 15.03.2026 — Sắc đỏ uyên ương', chapterId: 've-mot-nha',
    slots: [
      text('anhoi_tieude', 'Tiêu đề', 'Phạm Hạnh & Hùng Vương — 15.03.2026', 45),
      text('anhoi_chu', 'Lời nhắn', 'Tà áo dài đỏ rạng ngời ngày chồng mang tráp lễ sang đón nàng về.', 130),
      ...photos('anhoi_ngang', 4, 'Ảnh ngang lễ ăn hỏi'),
    ],
    Component: p => (
      <div className="pg red col spread-between">
        <T p={p} id="anhoi_tieude" className="script lg center-text" />
        <div className="quad-landscapes">
          {[1, 2, 3, 4].map(i => <Photo key={i} p={p} id={`anhoi_ngang${i}`} className="framed" />)}
        </div>
        <T p={p} id="anhoi_chu" className="tiny center-text" />
      </div>
    ),
  },

  // 24. Lễ Thành Hôn 28/03/2026 — Ngày vui đại gia đình (2 ảnh ngang = 2 slots)
  {
    id: 'thanhhon1', title: 'Lễ Thành Hôn 28.03.2026 — Ngày chung đôi', chapterId: 've-mot-nha',
    slots: [
      text('cuoi1_tieude', 'Tiêu đề', 'Ngày vui trọn vẹn dưới mưa hoa chúc phúc', 48),
      date('cuoi1_ngay', 'Ngày cưới', '2026-03-28'),
      ...photos('cuoi1_ngang', 2, 'Ảnh ngang ngày cưới'),
    ],
    Component: p => (
      <div className="pg paper col spread-between">
        <div className="gold-tag center-text" style={{ color: '#8e1622' }}>Lễ Thành Hôn • {day(p, 'cuoi1_ngay')}</div>
        <T p={p} id="cuoi1_tieude" className="serif" />
        <div className="duo-landscapes">
          <Photo p={p} id="cuoi1_ngang1" className="framed" />
          <Photo p={p} id="cuoi1_ngang2" className="framed" />
        </div>
      </div>
    ),
  },

  // 25. Chính thức gọi nhau hai tiếng Vợ Chồng (2 ảnh dọc = 2 slots)
  {
    id: 'thanhhon2', title: 'Chính thức là Chồng & Vợ của nhau', chapterId: 've-mot-nha',
    slots: [
      text('cuoi2_tieude', 'Tiêu đề', 'Cô dâu xinh đẹp nhất đời chồng', 42),
      text('cuoi2_chu', 'Lời nhắn', 'Chiếc nhẫn lấp lánh trên tay nhắc mình rằng từ ngày 28/03/2026, mọi buồn vui đều có nhau chung mái nhà.', 180, true),
      ...photos('cuoi2_doc', 2, 'Ảnh cưới cô dâu chú rể'),
    ],
    Component: p => (
      <div className="pg pink col spread-between">
        <T p={p} id="cuoi2_tieude" className="script xl center-text" />
        <div className="duo-portraits">
          <Photo p={p} id="cuoi2_doc1" className="polaroid washi tilt-l" />
          <Photo p={p} id="cuoi2_doc2" className="polaroid washi tilt-r" />
        </div>
        <T p={p} id="cuoi2_chu" className="body italic" />
      </div>
    ),
  },

  // CHƯƠNG V — MỘT ĐỜI BÊN NHAU (Trang 26–30, 20 slots)
  // 26. Giai điệu “Một Đời” (2 slots)
  {
    id: 'baihat', title: 'Bài hát của chúng mình — Một Đời', chapterId: 'mot-doi',
    slots: [
      text('hat_tieude', 'Tiêu đề', 'Giai điệu vang lên là nhớ về vợ', 40),
      text('hat_cau', 'Câu trích', '“Mình dành cho nhau cả một đời, bình yên đi qua bao tháng năm…”', 120, true),
      photo('hat_anh', 'Ảnh kỷ niệm'),
      photo('hat_dia', 'Ảnh giữa đĩa than'),
      list('hat_ds', 'Danh sách bài hát', [
        'Một Đời — 14 Casper & Bon Nghiêm',
        'Hơn Cả Yêu — Đức Phúc',
        'Ánh Nắng Của Anh — Đức Phúc',
        'Ta Là Của Nhau — Đông Nhi & Ông Cao Thắng',
        'Until I Found You — Stephen Sanchez',
      ], 5, 48),
    ],
    Component: p => (
      <div className="pg brown two">
        <div className="col spread-between">
          <T p={p} id="hat_cau" className="body italic" />
          <Photo p={p} id="hat_anh" className="song-portrait framed" />
        </div>
        <div className="col">
          <T p={p} id="hat_tieude" className="script md center-text" />
          <button
            type="button"
            className={`vinyl-btn${p.music?.playing ? ' spinning' : ''}`}
            onClick={e => { e.stopPropagation(); p.music?.toggle() }}
            aria-label={p.music?.playing ? 'Tạm dừng nhạc Một Đời' : 'Phát nhạc Một Đời'}
          >
            <Photo p={p} id="hat_dia" className="round" />
          </button>
          <div className="vinyl-note">{p.music?.playing ? '♪ Đang phát: Một Đời' : '♪ Chạm đĩa than để nghe Một Đời'}</div>
          <ol className="songs">{items(p, 'hat_ds').map((s, i) => <li key={i}>{s}</li>)}</ol>
        </div>
      </div>
    ),
  },

  // 27. Trái tim ghép từ 12 mảnh ghép yêu thương (12 slots)
  {
    id: 'traitim', title: 'Trái tim 12 mảnh ghép yêu thương', chapterId: 'mot-doi',
    slots: [
      text('tim_tieude', 'Tiêu đề', 'Trọn vẹn một trái tim dành cho vợ', 42),
      ...photos('tim_anh', 12),
    ],
    Component: p => (
      <div className="pg pink col">
        <T p={p} id="tim_tieude" className="script lg center-text" />
        <div className="heart-wrap">
          <div className="heart">
            {Array.from({ length: 12 }, (_, i) => (
              <Photo key={i} p={p} id={`tim_anh${i + 1}`} className={`h${i + 1}`} />
            ))}
          </div>
        </div>
      </div>
    ),
  },

  // 28. 20 điều chồng thương ở vợ (2 slots)
  {
    id: 'haimuoi', title: '20 điều chồng thương ở vợ', chapterId: 'mot-doi',
    slots: [
      text('yeu_tieude', 'Tiêu đề', '20 điều chồng thương nhất ở bé', 42),
      ...photos('yeu_anh', 2),
      list('yeu_ds', 'Những điều thương ở vợ', [
        'Nụ cười rạng rỡ mỗi khi nhìn chồng',
        'Cách vợ viết mảnh giấy nhỏ để lại cho ck',
        'Sự dịu dàng khi chăm lo cho tổ ấm',
        'Đôi mắt sáng lên mỗi lần được tặng hoa',
        'Kiên trì chạy cùng chồng tới tận vạch đích',
        'Vòng tay ôm chặt sau lưng trên mỗi chuyến xe',
        'Biểu cảm nhí nhố đáng yêu khi chụp photobooth',
        'Luôn lắng nghe và thấu hiểu cho công việc của ck',
        'Cách bé dỗi một chút rồi lại cười làm lành',
        'Nắm tay chồng thật chặt giữa phố đông',
        'Cùng chồng dậy từ 5 giờ sáng chạy bộ',
        'Vẻ xinh đẹp tinh khôi trong chiếc váy cưới',
        'Những bữa ăn ấm cúng hai vợ chồng cùng thưởng thức',
        'Sự chu đáo vợ dành cho gia đình hai bên',
        'Luôn hào hứng lên đường vi vu cùng chồng',
        'Giọng nói ngọt ngào gọi hai tiếng “chồng ơi”',
        'Làm những ngày bình thường nhất cũng hóa đặc biệt',
        'Luôn tin tưởng và đồng hành cùng ước mơ của ck',
        'Trái tim ấm áp biết quan tâm đến mọi điều nhỏ xíu',
        'Và đơn giản vì em là Phạm Hạnh — vợ yêu của chồng',
      ], 20, 56),
    ],
    Component: p => (
      <div className="pg paper col">
        <T p={p} id="yeu_tieude" className="script lg center-text" />
        <div className="grid2 compact-hero">
          <Photo p={p} id="yeu_anh1" className="framed" />
          <Photo p={p} id="yeu_anh2" className="framed" />
        </div>
        <ol className="things">{items(p, 'yeu_ds').map((s, i) => <li key={i}>{s}</li>)}</ol>
      </div>
    ),
  },

  // 28b. Phiếu đặc quyền trọn đời của vợ yêu — Love Coupons (2 slots)
  {
    id: 'phieuyeu', title: 'Phiếu đặc quyền trọn đời tặng vợ', chapterId: 'mot-doi',
    slots: [
      text('phieu_tieude', 'Tiêu đề', 'Phiếu đặc quyền riêng của vợ yêu', 42),
      list('phieu_ds', 'Danh sách phiếu đặc quyền', [
        '🎟 01 Phiếu ôm thật chặt làm lành ngay lập tức',
        '🎟 01 Phiếu chồng vào bếp nấu mọi món bé thèm',
        '🎟 01 Phiếu xách ba lô đi trốn cùng nhau cuối tuần',
        '🎟 Đặc quyền được chồng yêu chiều — Hiệu lực: Cả Một Đời',
      ], 4, 65),
      ...photos('phieu_anh', 2),
    ],
    Component: p => (
      <div className="pg pink dots col">
        <T p={p} id="phieu_tieude" className="script lg center-text" />
        <div className="coupon-list">
          {items(p, 'phieu_ds').map((cp, i) => (
            <div key={i} className="love-coupon">
              <span className="coupon-text">{cp}</span>
              <span className="coupon-stamp">VIP ♥ VK</span>
            </div>
          ))}
        </div>
        <div className="duo-portraits compact-duo">
          <Photo p={p} id="phieu_anh1" className="polaroid washi tilt-l" />
          <Photo p={p} id="phieu_anh2" className="polaroid washi tilt-r" />
        </div>
      </div>
    ),
  },

  // 29. Lá thư kỷ niệm 3 năm chồng gửi vợ (2 slots)
  {
    id: 'chuongtiep', title: 'Lá thư kỷ niệm 3 năm gửi vợ', chapterId: 'mot-doi',
    slots: [
      text('tiep_tieude', 'Tiêu đề', 'Gửi vợ yêu của chồng,', 36),
      text('tiep_thu', 'Lá thư', 'Vậy là từ ngày 17/12/2023 đến 17/12/2026, mình đã đi cùng nhau tròn ba năm — từ lúc còn bẽn lẽn hẹn hò, cùng nắm tay qua bao cung đường chạy, bao đỉnh núi bờ biển, tới lễ dạm ngõ 03/03/2025, lễ ăn hỏi 15/03/2026 và ngày cưới 28/03/2026.\n\nCảm ơn bé đã đến, đã thương chồng và cùng chồng vun đắp một mái nhà. Ba năm mới chỉ là chương mở đầu thôi; chồng mong mình sẽ nắm tay nhau đi hết cả “Một Đời” thật bình yên và hạnh phúc.\n\nYêu vợ thật nhiều!', 620, true),
      ...photos('tiep_anh', 2),
    ],
    Component: p => (
      <div className="pg cream col">
        <T p={p} id="tiep_tieude" className="script lg" />
        <div className="letter-box">
          <T p={p} id="tiep_thu" className="body" />
        </div>
        <div className="letter-photos">
          <Photo p={p} id="tiep_anh1" className="framed" />
          <Photo p={p} id="tiep_anh2" className="framed" />
        </div>
      </div>
    ),
  },

  // 30. Bìa sau (2 slots)
  {
    id: 'biasau', title: 'Bìa sau', chapterId: 'mot-doi', required: true,
    slots: [
      text('cuoi_chu', 'Dòng chủ đề', 'Một đời bên nhau • 17.12.2023 → mãi về sau', 50),
      text('cuoi_ten', 'Chữ ký', 'Chồng thương vợ — Hùng Vương ♥ Phạm Hạnh', 48),
      photo('cuoi_anh1', 'Ảnh bìa sau 1'),
      photo('cuoi_anh2', 'Ảnh bìa sau 2'),
    ],
    Component: p => (
      <div className="pg red center">
        <T p={p} id="cuoi_chu" className="mono" />
        <div className="duo-portraits">
          <Photo p={p} id="cuoi_anh1" className="cover-photo framed" />
          <Photo p={p} id="cuoi_anh2" className="cover-photo framed" />
        </div>
        <T p={p} id="cuoi_ten" className="script md" />
      </div>
    ),
  },
]
