/* 이달의 전략 — 쇼츠 장면 대본 베트남어 번역 (shorts.board.js 와 같은 담보·같은 장면 순서·같은 키)
 * 용어·금액 표기는 strategies.vi.js 를 따른다 (만원 → nghìn/triệu won, 보험료 원 → won, 천 단위 점 · 소수 쉼표).
 */
window.SY_SHORTS_I18N = window.SY_SHORTS_I18N || {};
window.SY_SHORTS_I18N.vi = {
  brainheart: {
    hook: { tag: 'Chẩn đoán não · tim', pre: 'Tiền chẩn đoán não · tim\ntrước đây nhận 1 lần là hết', lead: 'Nay tối đa', num: '5', unit: 'lần', cap: 'Phí nhẹ nhàng,\n**bảo vệ rộng hơn**', foot: 'Tích hợp 2 bệnh lớn · mỗi nhóm 1 lần, 5 nhóm' },
    scenes: [
      { t: 'tally', cap: '5 nhóm, **mỗi nhóm 1 lần**', items: ['Bệnh mạch máu não', 'Đột quỵ', 'Xuất huyết não', 'Bệnh tim thiếu máu cục bộ', 'Nhồi máu cơ tim cấp'], unit: 'lần' },
      { t: 'vs', cap: 'Cùng tham gia 10 triệu,\n**số tiền tối đa nhận được**', L: { l: 'Mạch máu não + thiếu máu\ncục bộ cũ, mỗi loại 10 triệu', n: '20', u: 'triệu won' }, R: { l: 'Tích hợp 2 bệnh lớn\nchỉ một quyền lợi 10 triệu', n: '50', u: 'triệu won' }, note: 'Đây là ví dụ về số tiền tối đa khi bệnh não · tim xảy ra nối tiếp và được chẩn đoán đủ cả 5 nhóm.' },
      { t: 'vs', low: true, cap: 'Nhưng phí bảo hiểm\n**lại rẻ hơn**', L: { l: 'Cùng mức bảo vệ,\nmua riêng 5 quyền lợi', n: '34.090', u: 'won' }, R: { l: 'Tích hợp 2 bệnh lớn\nchỉ một quyền lợi', n: '23.520', u: 'won' }, badge: 'giảm ~31%', note: 'Ví dụ phí tháng cho nam 40 tuổi · đóng phí 20 năm, đáo hạn 100 tuổi. Phí thực tế thay đổi theo điều kiện tham gia.' },
      { t: 'checks', cap: 'Rất phù hợp\n**với những vị khách sau**', items: ['Đã có tiền chẩn đoán não · tim nhưng chỉ nhận 1 lần là hết', 'Muốn giảm phí mà vẫn mở rộng bảo vệ', 'Có cao huyết áp · mỡ máu cao hoặc có tiền sử gia đình'] }
    ]
  },

  term: {
    hook: { tag: 'Bảo vệ tử vong', pre: 'Dù tai nạn hay bệnh tật,\ntiền bảo hiểm tử vong', lead: '', num: '100', unit: 'triệu won', cap: '**Chỉ trong thời gian cần thiết**', foot: 'Tiền bảo hiểm tử vong 100 triệu won (bảo hiểm có kỳ hạn)' },
    scenes: [
      { t: 'board', cap: 'Tai nạn hay bệnh tật\n**đều 100 triệu**', rows: [['Tử vong do thương tích (tai nạn)', '100 triệu'], ['Tử vong do bệnh tật', '100 triệu']], hl: 1, note: 'Gói tử vong do thương tích 100 triệu + tử vong do bệnh tật 100 triệu. Tử vong do bệnh tật trong vòng 1 năm sau khi tham gia được nhận 50%.' },
      { t: 'price', cap: 'Quyền lợi này\n**khoảng 30–40 nghìn won/tháng**', pre: 'Thương tích 100 triệu + bệnh tật 100 triệu', n: '30+', u: 'nghìn won', sub: 'Thay đổi theo tuổi · giới tính · nghề nghiệp · thời hạn' },
      { t: 'points', cap: 'Bảo hiểm có kỳ hạn\n**là gì**', items: [{ t: 'Chỉ trong thời gian cần thiết', d: 'Chọn thời hạn 10 · 15 · 20 · 25 · 30 năm' }, { t: 'Hết hạn thì gia hạn', d: 'Thương tích tối đa đến 100 tuổi, bệnh tật tối đa đến 80 tuổi' }] },
      { t: 'checks', cap: 'Rất **phù hợp** với\nnhững vị khách sau', items: ['Lo lắng về khoảng trống của trụ cột gia đình cho đến khi con cái tự lập', 'Còn khoản nợ phải trả như vay mua nhà', 'Từng thấy phí bảo hiểm trọn đời quá nặng'] }
    ]
  },

  circ2: {
    hook: { tag: 'Chi phí điều trị tuần hoàn', pre: 'Chi phí điều trị não · tim,', lead: 'Mỗi năm tối đa', num: '130', unit: 'triệu won', cap: '**14 loại điều trị**\nchỉ trong một quyền lợi', foot: 'Chi phí điều trị tích hợp bệnh tuần hoàn (Sun.Tong.Chi)' },
    scenes: [
      { t: 'board', cap: 'Nếu điều trị như sau,\n**nhận được chừng này**', rows: [['Điều trị tiêu huyết khối', 'Tối đa 25 triệu'], ['Phẫu thuật (mỗi lần phẫu thuật)', 'Tối đa 20 triệu'], ['ICU (không điều kiện số giờ)', 'Tối đa 20 triệu'], ['Sinh hoạt phí (4 điều trị chính)', 'Tối đa +30 triệu']], hl: 0 },
      { t: 'points', cap: 'Sun.Tong.Chi\n**bốn điểm mạnh**', items: [{ t: 'Mỗi năm tối đa **130 triệu**', d: '14 loại điều trị chỉ trong một quyền lợi' }, { t: 'ICU **tối đa 20 triệu**', d: 'Không cần điều kiện số giờ nằm viện' }, { t: 'Năm đầu tiên cũng nhận **50%**', d: 'Ngay trong vòng 1 năm sau khi tham gia' }, { t: 'Thêm sinh hoạt phí **tối đa 30 triệu**', d: 'Nếu có 4 loại điều trị chính' }] },
      { t: 'stack', cap: 'Vững vàng hơn\n**gói đề xuất**', parts: [{ l: 'Sun.Tong.Chi\n(điều trị tuần hoàn + sinh hoạt phí)', n: '130', u: 'triệu' }, { l: 'Chi phí điều trị tích hợp tuần hoàn\n(tổn thương và bệnh chính)', n: '30', u: 'triệu' }], total: { l: 'Tối đa', n: '160', u: 'triệu won' } },
      { t: 'price', cap: 'Phí bảo hiểm\n**ví dụ như sau**', pre: 'Gói đề xuất · nữ 30 tuổi, mỗi tháng', n: '18.726', u: 'won', sub: 'Nam 29.490 won · Nae-mam 5.10.5 · đóng phí 20 năm, đáo hạn 100 tuổi · ví dụ với phí tối thiểu 20 nghìn won' }
    ]
  },

  surgery: {
    hook: { tag: 'Chi phí phẫu thuật', pre: 'Từ tháng 12, tiền phẫu thuật\nbệnh tật loại 3', lead: '', num: '3', unit: 'triệu won', cap: 'Đến tháng 11: 1 triệu\n→ **từ tháng 12: 3 triệu**', foot: 'Chi phí phẫu thuật loại 1-5 (loại tăng dần)' },
    scenes: [
      { t: 'ladder', cap: 'Từ tháng 12,\n**hạn mức đã tăng**', sub: 'Đến tháng 11 → Từ tháng 12', rows: [['Bệnh tật loại 2', '300 nghìn', '500 nghìn'], ['Bệnh tật loại 3', '1 triệu', '3 triệu']], note: 'Tai nạn loại 2 · loại 3 cũng từ 300 nghìn · 1 triệu lên 500 nghìn · 3 triệu.' },
      { t: 'ladder', cap: 'Càng phẫu thuật càng tăng,\n**tối đa gấp 2 lần**', sub: 'Số tiền ban đầu → Bảo vệ tối đa', rows: [['Bệnh tật loại 3', '3 triệu', '6 triệu'], ['Bệnh tật loại 4', '10 triệu', '20 triệu'], ['Bệnh tật loại 5', '20 triệu', '40 triệu']] },
      { t: 'count', cap: 'Phẫu thuật nay\n**đã là chuyện thường ngày**', items: [{ n: '2,05', u: 'triệu ca', l: 'Số ca của 35 loại phẫu thuật chính trong 1 năm (2024)' }, { n: '7,6', u: '%', l: 'Tỷ lệ phải đặt lại stent tim' }] }
    ]
  },

  cancer: {
    hook: { tag: 'Chi phí điều trị ung thư', pre: 'Mỗi giai đoạn điều trị ung thư,', lead: 'Hằng năm đến khi đáo hạn, tối đa', num: '100', unit: 'triệu won', cap: 'Từ xét nghiệm đến phục hồi\n**chỉ bằng một quyền lợi**', foot: 'Chi phí điều trị tích hợp ung thư' },
    scenes: [
      { t: 'steps', cap: 'Theo **đúng quá trình**\nđiều trị ung thư', items: [{ t: 'Xét nghiệm', d: 'Nội soi · MRI · CT · PET · xét nghiệm gen' }, { t: 'Điều trị chống ung thư', d: 'Thuốc chống ung thư · xạ trị · miễn dịch trị liệu · điều trị đích · trị liệu proton' }, { t: 'Phẫu thuật', d: 'Phẫu thuật ung thư · phẫu thuật ung thư bằng robot' }, { t: 'Phục hồi chức năng', d: 'Phục hồi chức năng nội trú · ngoại trú' }] },
      { t: 'board', cap: 'Điều trị ung thư đắt tiền,\n**nhận được chừng này**', rows: [['Miễn dịch trị liệu', 'Tối đa 70 triệu won'], ['Điều trị đích', 'Tối đa 40 triệu won'], ['Xạ trị proton', 'Tối đa 40 triệu won'], ['Phẫu thuật ung thư bằng robot', 'Tối đa 20 triệu won']], hl: 0 },
      { t: 'stack', cap: 'Nữ 42 tuổi, ung thư vú,\n**thử tính xem**', parts: [{ l: 'Xét nghiệm (CT · MRI · siêu âm · sinh thiết)', n: '450', u: 'nghìn' }, { l: 'Phẫu thuật ung thư bằng robot', n: '20', u: 'triệu' }, { l: 'Miễn dịch trị liệu (Keytruda)', n: '70', u: 'triệu' }, { l: 'Phục hồi chức năng ngoại trú 10 lần', n: '200', u: 'nghìn' }], total: { l: 'Bằng một quyền lợi', n: '90,65', u: 'triệu won' }, note: 'Ví dụ bảo vệ dựa trên trường hợp chẩn đoán 4 tháng sau khi tham gia · tham gia Chi phí điều trị tích hợp ung thư 100 triệu won.' },
      { t: 'checks', cap: 'Rất phù hợp\n**với những vị khách sau**', items: ['Chỉ có tiền chẩn đoán ung thư, chưa có bảo vệ chi phí điều trị', 'Lo lắng về di căn · tái phát', 'Lo lắng về chi phí điều trị chống ung thư đắt tiền ngoài danh mục bảo hiểm'] }
    ]
  },

  carehelp: {
    hook: { tag: 'Hỗ trợ người chăm bệnh', pre: 'Chăm bệnh ở\nbệnh viện dưỡng lão cũng', lead: 'Tự chi trả', num: '0', unit: 'won', cap: 'Chúng tôi **cử người chăm bệnh**\nđến trực tiếp', foot: 'Trợ cấp ngày hỗ trợ người chăm bệnh · bệnh viện thường · bệnh viện dưỡng lão' },
    scenes: [
      { t: 'vs', cap: 'Ở bệnh viện dưỡng lão,\n**nằm viện dài hơn nhiều**', L: { l: 'Đa khoa tuyến trên\nnằm viện trung bình', n: '7,3', u: 'ngày' }, R: { l: 'Bệnh viện dưỡng lão\nnằm viện trung bình', n: '164,4', u: 'ngày' }, note: 'Chi phí chăm bệnh trung bình mỗi ngày gần đây là 120~150 nghìn won (vài năm trước: 70~80 nghìn won).' },
      { t: 'points', cap: 'Vì sao trợ cấp hỗ trợ\n**giúp Quý khách yên tâm**', items: [{ t: 'Bệnh viện dưỡng lão cũng **tự chi trả 0 won**', d: 'Dù bệnh viện thường hay bệnh viện dưỡng lão, người chăm bệnh đều đến trực tiếp' }, { t: 'Chi phí chăm bệnh tăng **vẫn như cũ**', d: 'Phần chi phí tăng thêm do công ty chịu' }, { t: 'Nằm viện lâu **vẫn đến cùng**', d: 'Từ ngày 1~180 + từ ngày 181 trở đi · cả tai nạn và bệnh tật' }] },
      { t: 'checks', cap: 'Rất phù hợp\n**với những vị khách sau**', items: ['Muốn chuẩn bị yên tâm cho cả trường hợp nằm bệnh viện dưỡng lão', 'Mong gánh nặng không tăng dù chi phí chăm bệnh liên tục tăng', 'Muốn bớt công tìm người chăm bệnh'] }
    ]
  },

  care: {
    hook: { tag: 'Chi phí người chăm bệnh', pre: 'Khi thuê người chăm bệnh', lead: 'Mỗi ngày', num: '150', unit: 'nghìn won', cap: 'Ngay sau khi tham gia\n**nhận 100%**', foot: 'Trợ cấp ngày sử dụng người chăm bệnh (trừ bệnh viện dưỡng lão)' },
    scenes: [
      { t: 'board', cap: 'Nhận **theo từng ngày**\nnhư sau', rows: [['Thuê người chăm bệnh\n(trừ bệnh viện dưỡng lão)', '150 nghìn won'], ['Khu dịch vụ điều dưỡng–chăm sóc\ntích hợp', '70 nghìn won'], ['Thuê người chăm bệnh\n(bệnh viện dưỡng lão)', '50 nghìn won']], hl: 0 },
      { t: 'points', cap: 'Vì vậy\n**nhiều người tìm đến**', items: [{ t: 'Ngay sau khi tham gia **100%**', d: 'Không có điều kiện giảm chi trả năm đầu tiên' }, { t: '**Không lo** về loại bệnh viện', d: 'Dưỡng lão · Đông y · cả bệnh viện tâm thần' }, { t: '**Không điều kiện** số giờ nằm viện', d: 'Không yêu cầu nằm viện trên bao nhiêu giờ' }, { t: 'Từ **10 nghìn won** mỗi tháng', d: 'Phí tối thiểu của gói Man-man' }] },
      { t: 'checks', cap: 'Rất phù hợp\n**với những vị khách sau**', items: ['Khi nằm viện, gia đình khó tự chăm sóc', 'Đã từng chăm sóc cha mẹ nằm viện', 'Chưa có bảo vệ chăm bệnh hoặc số tiền còn thấp'] }
    ]
  },

  cancerdx: {
    hook: { tag: 'Chẩn đoán + điều trị ung thư', pre: 'Nhận tiền chẩn đoán,\nkèm luôn chi phí điều trị', lead: 'Tối đa', num: '120', unit: 'triệu won', cap: '**Chỉ bằng một quyền lợi**', foot: 'Tiền chẩn đoán và điều trị ung thư' },
    scenes: [
      { t: 'vs', cap: 'So với cách chỉ có\n**tiền chẩn đoán trước đây**', L: { l: 'Trước đây\ntiền chẩn đoán ung thư', n: '20', u: 'triệu won' }, R: { l: 'Tiền chẩn đoán và\nđiều trị ung thư', n: '120', u: 'triệu won' }, note: 'Chẩn đoán 20 triệu + điều trị tối đa 100 triệu.' },
      { t: 'stack', cap: '**Cấu thành** như sau', parts: [{ l: 'Tiền chẩn đoán ung thư\n(trừ ung thư dạng nhẹ)', n: '20', u: 'triệu' }, { l: 'Điều trị đích loại 2\n(ngoài danh mục bảo hiểm)', n: '50', u: 'triệu' }, { l: 'Điều trị đích loại 3 trở lên\n(ngoài danh mục bảo hiểm)', n: '50', u: 'triệu' }], total: { l: 'Tối đa', n: '120', u: 'triệu won' }, note: 'Điều trị đích được chi trả khi lần lượt đáp ứng điều kiện chi trả loại 2 · loại 3 trở lên quy định trong điều khoản.' },
      { t: 'price', cap: 'Phí bảo hiểm\n**ví dụ như sau**', pre: 'Nữ 40 tuổi, mỗi tháng', n: '18.849', u: 'won', sub: 'Ví dụ phí quyền lợi · Nae-mam 5.10.5 · đóng phí 20 năm, đáo hạn 100 tuổi' }
    ]
  },

  hosp: {
    hook: { tag: 'Bảo vệ nằm viện', pre: 'Chỉ cần nằm viện 2 ngày', lead: 'Một lần', num: '1', unit: 'triệu won', cap: 'Không theo từng ngày,\n**nhận một khoản lớn**', foot: 'Chi phí điều trị nội trú 1 triệu won · tuyến trên · bệnh chi phí cao' },
    scenes: [
      { t: 'vs', cap: 'Nếu cùng\n**nằm viện 2 ngày**', L: { l: 'Trợ cấp nằm viện\n30 nghìn won × 2 ngày', n: '60', u: 'nghìn won' }, R: { l: 'Chi phí điều trị nội trú\n1 triệu won', n: '1', u: 'triệu won' }, note: 'Ví dụ đơn giản: tuyến trên · bệnh chi phí cao · trường hợp không giảm trừ.' },
      { t: 'grid', cap: 'Theo bệnh viện × mức độ bệnh\n**mà xác định**', cols: ['Đa khoa tuyến trên', 'Bệnh viện đa khoa', 'Bệnh viện · phòng khám'], rows: [{ h: 'Chi phí cao', cells: ['100%', '50%', '10%'] }, { h: 'Chi phí trung bình', cells: ['50%', '30%', '10%'] }, { h: 'Chi phí thấp', cells: ['5%', '5%', '5%'] }], note: 'Tỷ lệ nhân với số tiền bảo hiểm · mỗi ô được nhận 1 lần mỗi năm.' },
      { t: 'vs', cap: 'Cùng 9 ngày nằm viện,\n**số tiền nhận được**', L: { l: 'Trợ cấp nằm viện\n30 nghìn won × 9 ngày', n: '270', u: 'nghìn won' }, R: { l: 'Chi phí điều trị nội trú\n1 triệu won', n: '1,35', u: 'triệu won' }, note: 'Một năm của người phụ nữ 52 tuổi, nằm viện ba lần · số tiền bảo hiểm 1 triệu won (ví dụ giả định).' },
      { t: 'vs', low: true, cap: 'Phí bảo hiểm\n**nhẹ hơn trợ cấp ngày**', L: { l: 'Trợ cấp nằm viện\n30 nghìn won', n: '38.700', u: 'won' }, R: { l: 'Chi phí điều trị nội trú\n1 triệu won', n: '14.100', u: 'won' }, badge: 'nhẹ hơn', note: 'Ví dụ phí tháng nữ 50 tuổi · Tích hợp giản tiện · đáo hạn theo tuổi.' }
    ]
  },

  thyroid: {
    hook: { tag: 'Ung thư dạng nhẹ · ung thư tuyến giáp', pre: 'Nếu chẩn đoán ung thư\ntuyến giáp sau 1 năm (ví dụ)', lead: '', num: '32,8', unit: 'triệu won', cap: 'Dù là ung thư nhẹ,\n**nhận tiền mặt hằng tháng**', foot: '40 tuổi · 100 nghìn won/tháng · ví dụ đóng phí 20 năm' },
    scenes: [
      { t: 'count', cap: 'Còn trẻ\n**cũng khó mà yên tâm**', items: [{ n: 'Số 1', u: '', l: 'Ung thư tuyến giáp — hạng 1 về số ca ung thư mới tại Hàn Quốc năm 2023' }, { n: '35', u: '%↑', l: 'Mức tăng bệnh nhân ung thư tuyến giáp nam độ tuổi 20 (2020→2024)' }, { n: '24', u: '%', l: 'Tỷ lệ mất việc sau khi chẩn đoán ung thư (nghiên cứu 433 người sống sót sau ung thư)' }] },
      { t: 'steps', cap: 'Nhận **như sau**', items: [{ t: 'Chẩn đoán ung thư dạng nhẹ', d: 'Lần chẩn đoán đầu tiên: ung thư da khác · ung thư tuyến giáp · ung thư tại chỗ · u giáp biên, 1 lần' }, { t: 'Tiền mặt hằng tháng', d: 'Mỗi tháng nhận số tiền bảo hiểm từ ngày chẩn đoán đến trước khi đáo hạn' }, { t: 'Dùng vào việc gì cũng được', d: 'Phí bảo hiểm · sinh hoạt phí · chi phí điều trị (chi trả cho bên mua bảo hiểm)' }] },
      { t: 'stack', cap: 'Chẩn đoán sau 1 năm,\n**nhận được chừng này**', parts: [{ l: 'Hỗ trợ đóng phí 100 nghìn won/tháng\n× 228 tháng còn lại', n: '22,8', u: 'triệu' }, { l: 'Tiền chẩn đoán ung thư tuyến giáp\n(trừ giai đoạn sớm)', n: '10', u: 'triệu' }], total: { l: 'Tổng', n: '32,8', u: 'triệu won' }, note: 'Thời gian và số tiền chi trả theo điều khoản và điều kiện tham gia.' }
    ]
  },

  driver: {
    hook: { tag: 'Bảo hiểm người lái xe', pre: 'Có tai nạn, chỉ 1 cuộc gọi:\ntừ điều tra cảnh sát đến xét xử', lead: '', num: '3', unit: 'cấp', cap: 'Chúng tôi **cử luật sư đến**', foot: 'Chi phí thuê luật sư (nhận bằng hiện vật) · không thêm chi phí' },
    scenes: [
      { t: 'steps', cap: 'Chúng tôi **hỗ trợ như sau**', items: [{ t: 'Đăng ký bằng 1 cuộc gọi', d: 'Khi có tai nạn, Quý khách đăng ký ngay' }, { t: '6 đơn vị đối tác toàn quốc', d: 'Kết nối luật sư đối tác cho Quý khách' }, { t: 'Đến cùng, không thêm chi phí', d: 'Điều tra của cảnh sát · xét xử cấp 1 · cấp 2 · cấp 3' }] },
      { t: 'board', cap: 'Quyền lợi chính\n**trong nháy mắt**', rows: [['Tiền hỗ trợ xử lý\ntai nạn giao thông', '200 triệu'], ['Tiền phạt (người / tài sản)', '30 triệu / 5 triệu'], ['Hỗ trợ xử lý tai nạn giao thông\ndưới 6 tuần', '10 triệu'], ['Chi phí thuê luật sư', '5 triệu'], ['Luật sư vụ xe tăng tốc đột ngột', '5 triệu']], hl: 0 },
      { t: 'price', cap: 'Phí bảo hiểm\n**ví dụ như sau**', pre: 'Nam 40 tuổi, mỗi tháng', n: '15.080', u: 'won', sub: 'Nữ 13.820 won · gói giản tiện Bảo hiểm thương tật người lái xe · đóng phí 20 năm, đáo hạn sau 20 năm (ví dụ)' }
    ]
  },

  winter: {
    hook: { tag: 'Nhà ở mùa đông', pre: 'Vỡ ống nồi hơi · rò rỉ nước,\ncả thiệt hại nhà tầng dưới', lead: 'Bồi thường trong sinh hoạt hằng ngày', num: '100', unit: 'triệu won', cap: 'Chuẩn bị với\n**10 nghìn won/tháng**', foot: 'Nam nữ 15~70 tuổi từ 10 nghìn won/tháng · ví dụ số tiền bảo hiểm' },
    scenes: [
      { t: 'steps', cap: 'Mùa đông nếu\n**xảy ra chuyện như sau**', items: [{ t: 'Ống nồi hơi bị vỡ', d: 'Thay sàn · giấy dán tường → Thiệt hại rò rỉ hệ thống cấp thoát nước' }, { t: 'Không thể ở nhà vì sửa chữa', d: 'Chỗ ở · ăn uống → Chi phí lưu trú tạm thời 250 nghìn won/ngày' }, { t: 'Nước nhà mình chảy xuống nhà dưới', d: 'Thiệt hại gây cho người khác → Trách nhiệm bồi thường trong sinh hoạt hằng ngày' }] },
      { t: 'board', cap: 'Quyền lợi chính\n**trong nháy mắt**', rows: [['Trách nhiệm bồi thường\ntrong sinh hoạt hằng ngày', '100 triệu'], ['Rò rỉ hệ thống cấp thoát nước\n(nhà ở)', '10 triệu'], ['Lưu trú tạm thời\ndo rò rỉ cấp thoát nước', '250 nghìn/ngày'], ['Thiệt hại do hỏa hoạn\n(công trình + đồ dùng gia đình)', '250 triệu']], hl: 1 }
    ]
  },

  circ: {
    hook: { tag: 'Thông tin thay đổi tháng 1', pre: 'Tháng 1/2027 (dự kiến)\nhạn mức bệnh không nặng giảm', lead: 'Tối đa', num: '77', unit: '%↓', cap: 'Điều trị mạch máu não · tim:\n**dự kiến đổi tiêu chuẩn**', foot: 'Dự kiến chia hạn mức theo bệnh nặng · không nặng' },
    scenes: [
      { t: 'count', cap: 'Tháng 1/2027,\n**dự kiến thay đổi như sau**', items: [{ n: '58', u: 'quyền lợi', l: 'Số quyền lợi được chia hạn mức theo bệnh nặng · không nặng' }, { n: '77', u: '%↓', l: 'Mức giảm tối đa của hạn mức bệnh không nặng' }, { n: '18', u: '%↑', l: 'Mức tăng phí tối đa của tiền chẩn đoán não · tim cho nữ (đáo hạn theo tuổi)' }] },
      { t: 'ladder', down: true, cap: 'Cùng thủ thuật,\n**tùy thời điểm tham gia**', sub: 'Tiêu chuẩn hiện nay → sau tháng 1, nếu giảm tối đa', rows: [['Phẫu thuật tuần hoàn đặc định\n(gói 50 triệu won)', '10 triệu', '3,2 triệu'], ['Phẫu thuật bệnh mạch máu não', '10 triệu', '3 triệu'], ['Phẫu thuật 5 bệnh lớn\n(thủ thuật)', '10 triệu', '2,3 triệu'], ['Phẫu thuật 130 · 131 loại bệnh', '3 triệu', '1,92 triệu'], ['Tổng', '33 triệu', '10,42 triệu']], note: 'Ví dụ nam 55 tuổi · đặt stent do hẹp động mạch cảnh · tỷ lệ giảm là dự kiến và có thể thay đổi khi được xác định.' },
      { t: 'checks', cap: 'Chúng tôi sẽ cùng kiểm tra\n**cho những vị khách sau**', items: ['Chưa có quyền lợi chi phí điều trị tuần hoàn', 'Chỉ có tiền phẫu thuật mạch máu não · 131 loại bệnh · 5 bệnh lớn', 'Từ 40~60 tuổi, có cao huyết áp hoặc tiền sử gia đình'] }
    ]
  }
};
