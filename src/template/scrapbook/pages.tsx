import type { PageDef, PageProps, PhotoValue, SlotDef } from '../types'

const photo = (id: string, label: string): SlotDef => ({ id, kind: 'photo', label })
const photos = (prefix: string, n: number) =>
  Array.from({ length: n }, (_, i) => photo(`${prefix}${i + 1}`, `Ảnh ${i + 1}`))
const text = (id: string, label: string, def: string, max: number, multiline = false): SlotDef =>
  ({ id, kind: 'text', label, default: def, max, multiline })
const date = (id: string, label: string, def: string): SlotDef => ({ id, kind: 'date', label, default: def })
const list = (id: string, label: string, def: string[], maxItems: number, maxLength: number): SlotDef =>
  ({ id, kind: 'list', label, default: def, maxItems, maxLength })

function Photo({ p, id, className = '' }: { p: PageProps; id: string; className?: string }) {
  const v = p.values[id] as PhotoValue | undefined
  const url = v && p.photoUrl(v.photoId)
  return (
    <div className={`ph ${className}`}>
      {v && url ? (
        <img src={url} alt="" style={{
          objectPosition: `${v.x}% ${v.y}%`,
          transformOrigin: `${v.x}% ${v.y}%`,
          transform: `scale(${v.zoom})`,
        }} />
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
  {
    id: 'bia', title: 'Bìa trước', required: true,
    slots: [text('bia_tieude', 'Tiêu đề', '1 year with you', 30), photo('bia_anh', 'Ảnh bìa'), date('bia_ngay', 'Ngày kỷ niệm', '2026-01-18')],
    Component: p => (
      <div className="pg red center">
        <T p={p} id="bia_tieude" className="script xl" />
        <Photo p={p} id="bia_anh" className="cover-photo framed" />
        <div className="tx small">{day(p, 'bia_ngay')}</div>
      </div>
    ),
  },
  {
    id: 'batdau', title: 'Chuyện bắt đầu',
    slots: [
      text('batdau_so', 'Ngày ghi to (vd 1801)', '1801', 4),
      text('batdau_tieude', 'Tiêu đề', 'The start of forever', 30),
      text('batdau_chu', 'Câu chuyện', 'Mọi chuyện bắt đầu từ một ngày rất bình thường, cho đến khi mình gặp nhau. Từ hôm đó, ngày nào cũng có thêm một điều để nhớ.', 300, true),
      photo('batdau_anh', 'Ảnh'),
    ],
    Component: p => (
      <div className="pg brown">
        <T p={p} id="batdau_so" className="bignum" />
        <div className="side">
          <T p={p} id="batdau_tieude" className="script lg" />
          <T p={p} id="batdau_chu" className="body" />
          <Photo p={p} id="batdau_anh" className="grow framed" />
        </div>
      </div>
    ),
  },
  {
    id: 'landau', title: 'Những lần đầu',
    slots: [text('landau_tieude', 'Tiêu đề', 'Những “lần đầu”', 30), ...photos('landau_anh', 3)],
    Component: p => (
      <div className="pg cream grid2">
        <Photo p={p} id="landau_anh1" />
        <div className="block brown center"><T p={p} id="landau_tieude" className="serif lg" /></div>
        <Photo p={p} id="landau_anh2" />
        <Photo p={p} id="landau_anh3" />
      </div>
    ),
  },
  {
    id: 'iloveyou', title: 'I love you',
    slots: [
      text('love_tieude', 'Tiêu đề', 'I Love You', 24),
      text('love_loi', 'Lời nhắn', 'Em iu anh nhiều lắmmm', 60),
      text('love_cau', 'Câu tiếng Anh', '365 days of loving you and still counting.', 80),
      ...photos('love_anh', 2),
    ],
    Component: p => (
      <div className="pg red dots grid2">
        <div className="span2 center"><T p={p} id="love_tieude" className="script xl" /><T p={p} id="love_loi" className="serif" /></div>
        <Photo p={p} id="love_anh1" />
        <div className="block paper center"><T p={p} id="love_cau" className="script md" /></div>
        <Photo p={p} id="love_anh2" className="span2" />
      </div>
    ),
  },
  {
    id: 'hoibe', title: 'Anh và em hồi bé',
    slots: [
      photo('be_anh1', 'Ảnh người thứ nhất'), text('be_ten1', 'Tên 1', 'mini me', 20), text('be_chu1', 'Giới thiệu 1', 'Hồi bé em hay khóc nhè, lớn lên vẫn vậy, chỉ khác là giờ có người dỗ.', 180, true),
      photo('be_anh2', 'Ảnh người thứ hai'), text('be_ten2', 'Tên 2', 'mini you', 20), text('be_chu2', 'Giới thiệu 2', 'Hồi bé anh ít nói, ai ngờ lớn lên nói yêu em mỗi ngày.', 180, true),
    ],
    Component: p => (
      <div className="pg paper two">
        {[1, 2].map(i => (
          <div key={i} className="col center">
            <T p={p} id={`be_ten${i}`} className="script lg" />
            <Photo p={p} id={`be_anh${i}`} className="oval" />
            <T p={p} id={`be_chu${i}`} className="body italic" />
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'motnam', title: '1 năm và con đường kỷ niệm',
    slots: [
      text('nam_so', 'Số năm', '1', 2), ...photos('nam_anh', 3),
      date('moc_ngay1', 'Ngày mốc 1', '2026-01-30'), text('moc_chu1', 'Mốc 1', 'Our First Meet', 30),
      date('moc_ngay2', 'Ngày mốc 2', '2026-02-01'), text('moc_chu2', 'Mốc 2', 'Our First Date', 30),
      date('moc_ngay3', 'Ngày mốc 3', '2026-07-26'), text('moc_chu3', 'Mốc 3', 'Become Us', 30),
      date('moc_ngay4', 'Ngày mốc 4', '2027-01-18'), text('moc_chu4', 'Mốc 4', '365 Days Together', 30),
    ],
    Component: p => (
      <div className="pg paper two">
        <div className="col">
          <div className="year"><T p={p} id="nam_so" className="bignum dark" /><span className="serif lg">YEAR</span></div>
          {[1, 2, 3].map(i => <Photo key={i} p={p} id={`nam_anh${i}`} className="grow gray" />)}
        </div>
        <div className="col">
          <div className="script md center-text">our love journey</div>
          <div className="road">
            <svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true">
              <path d="M70 0 C0 40 100 70 40 110 S90 170 30 200" fill="none" stroke="#6b6b6b" strokeWidth="16" />
              <path d="M70 0 C0 40 100 70 40 110 S90 170 30 200" fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="5 5" />
            </svg>
            {[4, 3, 2, 1].map(i => (
              <div key={i} className="stop">
                <span className="pin">📍</span>
                <div><div className="tx small">{day(p, `moc_ngay${i}`)}</div><T p={p} id={`moc_chu${i}`} className="tiny" /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'traitim', title: 'Ảnh ghép trái tim',
    slots: photos('tim_anh', 12),
    Component: p => (
      <div className="pg pink center">
        <div className="heart">
          {Array.from({ length: 12 }, (_, i) => <Photo key={i} p={p} id={`tim_anh${i + 1}`} className={`h${i + 1}`} />)}
        </div>
      </div>
    ),
  },
  {
    id: 'contem', title: 'Con tem và cuộn phim',
    slots: [text('tem_chu', 'Chữ trên tem', 'Em Yêu Anh', 20), photo('tem_anh', 'Ảnh trên tem'), ...photos('phim_anh', 3)],
    Component: p => (
      <div className="pg black two wide-left">
        <div className="col center"><div className="stamp"><T p={p} id="tem_chu" className="script md" /><Photo p={p} id="tem_anh" className="grow" /></div></div>
        <div className="col red film">{[1, 2, 3].map(i => <Photo key={i} p={p} id={`phim_anh${i}`} className="grow framed" />)}</div>
      </div>
    ),
  },
  {
    id: 'baihat', title: 'Bài hát của chúng mình',
    slots: [
      text('hat_tieude', 'Tiêu đề', 'songs that sound like us', 40),
      text('hat_cau', 'Câu trích', '“Every melody is so much sweeter with you by my side.”', 100, true),
      photo('hat_anh', 'Ảnh'), photo('hat_dia', 'Ảnh giữa đĩa'),
      list('hat_ds', 'Danh sách bài hát', ['Hẹn Gặp Em Dưới Ánh Trăng', 'Cần Gì Nói Iu', 'Until I Found You', 'Để Dành Cho Em', 'Try Again'], 5, 40),
    ],
    Component: p => (
      <div className="pg brown two">
        <div className="col"><T p={p} id="hat_cau" className="serif" /><Photo p={p} id="hat_anh" className="grow" /></div>
        <div className="col">
          <T p={p} id="hat_tieude" className="script md center-text" />
          <div className="vinyl"><Photo p={p} id="hat_dia" className="round" /></div>
          <ol className="songs">{items(p, 'hat_ds').map((s, i) => <li key={i}>{s}</li>)}</ol>
        </div>
      </div>
    ),
  },
  {
    id: 'haimuoi', title: '20 điều yêu ở nhau',
    slots: [
      text('yeu_tieude', 'Tiêu đề', '20 things I love about you', 40),
      photo('yeu_anh', 'Ảnh'),
      list('yeu_ds', 'Những điều yêu', [
        'Nụ cười của anh', 'Cách anh lắng nghe', 'Anh nhớ những điều nhỏ xíu', 'Cái ôm thật chặt', 'Anh luôn đợi em',
        'Giọng nói buổi sáng', 'Anh chịu được tính em', 'Những lần đưa đón', 'Anh nấu ăn cho em', 'Ánh mắt anh nhìn em',
        'Anh làm em cười', 'Sự kiên nhẫn của anh', 'Anh nắm tay khi qua đường', 'Tin nhắn chúc ngủ ngon', 'Anh thật thà',
        'Cách anh cố gắng', 'Anh nhường em miếng ngon', 'Anh chụp ảnh cho em', 'Anh ở bên khi em buồn', 'Vì anh là anh',
      ], 20, 40),
    ],
    Component: p => (
      <div className="pg paper col">
        <T p={p} id="yeu_tieude" className="script lg center-text" />
        <Photo p={p} id="yeu_anh" className="wide" />
        <ol className="things">{items(p, 'yeu_ds').map((s, i) => <li key={i}>{s}</li>)}</ol>
      </div>
    ),
  },
  {
    id: 'khoanhkhac', title: 'Khoảnh khắc đẹp nhất',
    slots: [text('kk_tieude', 'Tiêu đề', 'OUR BEST MOMENTS', 30), text('kk_chu', 'Chú thích', 'our sweet little moments', 40), ...photos('kk_anh', 6)],
    Component: p => (
      <div className="pg pink dots col">
        <T p={p} id="kk_tieude" className="label" />
        <div className="grid2 grow">{[1, 2, 3, 4, 5, 6].map(i => <Photo key={i} p={p} id={`kk_anh${i}`} className="framed" />)}</div>
        <T p={p} id="kk_chu" className="script md center-text" />
      </div>
    ),
  },
  {
    id: 'maimai', title: 'Mãi mãi bên nhau',
    slots: [text('mai_chu1', 'Chữ 1', 'FOREVER and ALWAYS', 24), text('mai_chu2', 'Chữ 2', 'ANYWHERE and EVERYWHERE', 24), ...photos('mai_anh', 7)],
    Component: p => (
      <div className="pg cream grid3">
        {[1, 2, 3].map(i => <Photo key={i} p={p} id={`mai_anh${i}`} />)}
        <div className="block red center"><T p={p} id="mai_chu1" className="serif" /></div>
        <Photo p={p} id="mai_anh4" />
        <div className="block red center"><T p={p} id="mai_chu2" className="serif" /></div>
        {[5, 6, 7].map(i => <Photo key={i} p={p} id={`mai_anh${i}`} />)}
      </div>
    ),
  },
  {
    id: 'chuongtiep', title: 'Chương tiếp theo',
    slots: [
      text('tiep_tieude', 'Tiêu đề', 'Our Next Chapter', 30),
      text('tiep_thu', 'Lá thư', 'Gửi anh,\n\nMột năm qua mình đã đi cùng nhau qua bao nhiêu chuyện. Em mong chương tiếp theo vẫn có anh, vẫn nắm tay nhau như bây giờ.\n\nYêu anh.', 600, true),
      ...photos('tiep_anh', 4),
    ],
    Component: p => (
      <div className="pg paper col">
        <div className="strip">{[1, 2, 3].map(i => <Photo key={i} p={p} id={`tiep_anh${i}`} />)}</div>
        <T p={p} id="tiep_tieude" className="script lg" />
        <T p={p} id="tiep_thu" className="body" />
        <Photo p={p} id="tiep_anh4" className="grow gray" />
      </div>
    ),
  },
  {
    id: 'biasau', title: 'Bìa sau', required: true,
    slots: [text('cuoi_chu', 'Dòng giữa', 'chapter ongoing', 30), text('cuoi_ten', 'Ký tên', 'A & E', 24)],
    Component: p => (
      <div className="pg red center">
        <T p={p} id="cuoi_chu" className="mono" />
        <T p={p} id="cuoi_ten" className="script lg sign" />
      </div>
    ),
  },
]
