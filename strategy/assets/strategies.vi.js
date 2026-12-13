/* 이달의 전략 — 베트남어 번역 (strategies.js 와 같은 담보·같은 블록 순서) */
window.SY_STRATEGY_I18N = window.SY_STRATEGY_I18N || {};
window.SY_STRATEGY_I18N.vi = {
  ITEMS: {
    brainheart: {
      tag: 'Chẩn đoán não · tim', name: 'Tích hợp 2 bệnh lớn + 11 bệnh tuần hoàn',
      msg: 'Chúng tôi đã tóm tắt bằng hình ảnh dễ hiểu quyền lợi chẩn đoán não · tim mới: phí nhẹ hơn mà bảo vệ rộng hơn.',
      hero: { title: 'Phí bảo hiểm nhẹ nhàng,\n**bảo vệ rộng hơn**', sub: 'Tiền chẩn đoán não · tim trước đây nhận 1 lần là hết, nay nhận **tối đa 5 lần**, và bổ sung thêm **11 loại** bệnh tim dễ bị bỏ sót.' },
      blocks: [
        { type: 'vs', title: 'Quyền lợi cũ nhận 1 lần, quyền lợi mới tối đa 5 lần', left: { l: 'Tiền chẩn đoán bệnh mạch máu não + thiếu máu cục bộ cũ, mỗi loại 10 triệu', n: '20', u: 'triệu won', sub: 'Mỗi loại nhận 1 lần là hết' }, right: { l: 'Chỉ một quyền lợi Tích hợp 2 bệnh lớn 10 triệu', n: '50', u: 'triệu won', sub: 'Mỗi nhóm 1 lần, tối đa 5 nhóm' }, note: 'Đây là ví dụ về số tiền tối đa khi bệnh não · tim xảy ra nối tiếp và được chẩn đoán đủ cả 5 nhóm.' },
        { type: 'vs', title: 'Nhưng phí bảo hiểm lại rẻ hơn', left: { l: 'Cùng mức bảo vệ nhưng mua riêng 5 quyền lợi', n: '34.090', u: 'won', sub: 'Mỗi quyền lợi 10 triệu won' }, right: { l: 'Chỉ một quyền lợi Tích hợp 2 bệnh lớn', n: '23.520', u: 'won', sub: '10 triệu won · ít hơn khoảng 31%' }, note: 'Ví dụ phí tháng cho nam 40 tuổi · đóng phí 20 năm, đáo hạn 100 tuổi. Với nữ: 20.270 won → 14.590 won (ít hơn khoảng 28%). Phí thực tế thay đổi theo tuổi · sản phẩm · điều kiện tham gia.' },
        { type: 'table', title: 'So sánh trong nháy mắt', head: ['', 'Tiền chẩn đoán cũ', 'Tiền chẩn đoán mới'], hl: 2, rows: [
          ['Chẩn đoán não · tim', 'Mỗi quyền lợi chỉ 1 lần đầu', '5 nhóm, mỗi nhóm 1 lần, **tối đa 5 lần**'],
          ['Tái phát · tiến triển · di chứng', 'Đã nhận rồi thì hết', 'Khác nhóm thì nhận tiếp'],
          ['Phí (ví dụ)', 'Mua riêng 5 quyền lợi thì đắt hơn', 'Gộp làm một, **ít hơn khoảng 30%**'],
          ['Phạm vi bệnh tim', 'Đau thắt ngực · nhồi máu cơ tim', '+ rối loạn nhịp · suy tim · van tim v.v. **11 loại**']
        ] },
        { type: 'groups', title: 'Tích hợp 2 bệnh lớn · 5 nhóm, mỗi nhóm 1 lần', sub: 'Chỉ nhóm đã nhận mới kết thúc, các nhóm còn lại vẫn tiếp tục được bảo vệ.', items: [
          { name: 'Bệnh mạch máu não', desc: 'Hẹp mạch máu não · phình động mạch não chưa vỡ · di chứng đột quỵ' },
          { name: 'Đột quỵ', desc: 'Nhồi máu não · mạch máu dẫn lên não bị tắc hoặc hẹp' },
          { name: 'Xuất huyết não', desc: 'Xuất huyết dưới nhện · xuất huyết trong não' },
          { name: 'Bệnh tim thiếu máu cục bộ', desc: 'Đau thắt ngực · bệnh tim thiếu máu cục bộ mạn tính' },
          { name: 'Nhồi máu cơ tim cấp', desc: 'Nhồi máu cơ tim cấp · biến chứng sau đó' }
        ] },
        { type: 'timeline', title: 'Hẹp → tắc → vỡ', sub: '52 tuổi · cao huyết áp · mỡ máu cao 10 năm · tham gia 10 triệu won (ví dụ giả định, tất cả đều được chẩn đoán sau khi tham gia 1 năm)', items: [
          { when: 'Tháng 4/2028', what: 'Khám sức khỏe phát hiện hẹp mạch máu não', tag: 'Bệnh mạch máu não', amt: '10 triệu' },
          { when: 'Tháng 9/2029', what: 'Đau ngực khi leo cầu thang, đặt stent do đau thắt ngực', tag: 'Tim thiếu máu cục bộ', amt: '10 triệu' },
          { when: 'Tháng 2/2031', what: 'Nói ngọng, được chẩn đoán nhồi máu não', tag: 'Đột quỵ', amt: '10 triệu' },
          { when: 'Tháng 6/2033', what: 'Đau ngực lúc rạng sáng, nhồi máu cơ tim cấp', tag: 'Nhồi máu cơ tim cấp', amt: '10 triệu' },
          { when: 'Tháng 1/2035', what: 'Đau đầu · giảm ý thức, xuất huyết não', tag: 'Xuất huyết não', amt: '10 triệu' }
        ], before: { l: 'Tiền chẩn đoán cũ, mỗi loại 10 triệu', n: '20 triệu won' }, after: { l: 'Một quyền lợi Tích hợp 2 bệnh lớn 10 triệu', n: '50 triệu won' } },
        { type: 'table', title: 'Thực tế bệnh cũng nối tiếp như thế này', head: ['Khách hàng', 'Bệnh nối tiếp', 'Số nhóm liên quan'], hl: 2, rows: [
          ['Nữ 73 tuổi', 'Nhồi máu não → xuất huyết não + phình động mạch não', '3 nhóm'],
          ['Nam 68 tuổi', 'Phình động mạch não → vỡ (xuất huyết dưới nhện)', '2 nhóm'],
          ['Nam 74 tuổi', 'Nhồi máu não → di chứng nhồi máu não', '2 nhóm'],
          ['Nam 54 tuổi', 'Bệnh cơ tim thiếu máu cục bộ → nhồi máu cơ tim', '2 nhóm']
        ], note: 'Đây là các ca bồi thường thực tế được chia theo nhóm, không phải số lần chi trả bảo hiểm. Việc chi trả được quyết định theo tính hợp lý của chẩn đoán và điều kiện trong điều khoản hợp đồng.' },
        { type: 'table', title: 'Bệnh tim: chỗ này có thể đang để trống', head: ['Bệnh', 'Tích hợp 2 bệnh lớn', '11 bệnh tuần hoàn'], hl: 2, rows: [
          ['Đau thắt ngực · nhồi máu cơ tim', '○', '—'],
          ['Rối loạn nhịp tim (rung nhĩ v.v.)', '✕', '○'],
          ['Suy tim', '✕', '○'],
          ['Bệnh van tim', '✕', '○'],
          ['Phình · bóc tách động mạch chủ', '✕', '○'],
          ['Bệnh cơ tim · viêm tim', '✕', '○']
        ], note: 'Ngoài ra, Tiền chẩn đoán 11 bệnh tuần hoàn còn bảo vệ các nhóm trong 11 phân loại theo điều khoản như thuyên tắc phổi, bệnh tim do thấp, block nhĩ thất. Chúng tôi sẽ cùng Quý khách kiểm tra quyền lợi hiện có qua hợp đồng bảo hiểm.' },
        { type: 'stats', title: 'Không dừng ở một lần, và càng lớn tuổi càng phổ biến', items: [
          { n: '15,5', u: '%', l: 'Tỷ lệ đột quỵ tái phát trong vòng 5 năm' },
          { n: '4,4', u: 'lần', l: 'Mức tăng tỷ lệ mắc suy tim trong 20 năm' },
          { n: '2', u: 'lần', l: 'Mức tăng tỷ lệ mắc rung nhĩ trong 10 năm' }
        ] },
        { type: 'quote', text: 'Với 11 bệnh tuần hoàn, tham gia 1 triệu won chỉ khoảng **3 nghìn won mỗi tháng** (nam 40 tuổi 3.574 won · nữ 3.924 won, ví dụ theo tài liệu đào tạo). Thêm quyền lợi này vào Tích hợp 2 bệnh lớn là bù được cả những bệnh tim dễ bị bỏ sót.' },
        { type: 'steps', title: 'Cùng chuẩn bị như thế này', items: [
          { t: 'Phần chính: Tiền chẩn đoán 2 bệnh lớn tích hợp', d: 'Gộp 3 nhóm não + 2 nhóm tim làm một, tối đa 5 lần' },
          { t: 'Lấp chỗ trống: Tiền chẩn đoán 11 bệnh tuần hoàn', d: 'Các bệnh tim còn lại như rối loạn nhịp · suy tim · van tim với số tiền nhỏ' }
        ] },
        { type: 'checks', title: 'Phù hợp với những vị khách như sau', items: [
          'Đã có tiền chẩn đoán não · tim nhưng chỉ nhận 1 lần là hết',
          'Muốn giảm phí mà vẫn mở rộng bảo vệ',
          'Có cao huyết áp · mỡ máu cao hoặc có tiền sử gia đình',
          'Bảo vệ tim chỉ có đau thắt ngực · nhồi máu cơ tim'
        ] },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Tích hợp 2 bệnh lớn chỉ chi trả 1 lần cho cùng một nhóm. Khi đã nhận đủ 5 nhóm, quyền lợi này kết thúc.',
          'Với Tích hợp 2 bệnh lớn, nếu tham gia thông thường mà được chẩn đoán trong vòng 1 năm sau khi tham gia thì nhận 50%; nếu tham gia giản tiện thì nhận 10% trong vòng 90 ngày · 50% trong vòng 1 năm; sau khi tái tục là 100%.',
          'Mỗi nhóm được xác định theo mã phân loại bệnh quy định trong điều khoản. Chỉ riêng tên chẩn đoán thì chưa chắc chắn được chi trả.',
          '11 bệnh tuần hoàn chi trả 1 lần khi lần đầu được chẩn đoán xác định rồi kết thúc. Hạn mức tham gia là 10 triệu won nếu từ 60 tuổi trở xuống, 1 triệu won nếu từ 61 tuổi trở lên, và có hạn mức cộng gộp với tiền chẩn đoán 6 bệnh tim · tuần hoàn đặc định.',
          'Các trường hợp và số tiền là ví dụ để dễ hiểu. Chi trả thực tế theo điều khoản hợp đồng.'
        ] },
        { type: 'src', items: ['Cơ quan Quản lý Dịch bệnh Hàn Quốc (질병관리청) (2022), nghiên cứu tỷ lệ sống 5 năm · tái phát đột quỵ', 'Hội Suy tim Hàn Quốc (대한심부전학회), "Fact Sheet Suy tim 2025"', 'Hội Rối loạn nhịp tim Hàn Quốc (대한부정맥학회), Fact Sheet rung nhĩ (số liệu của Bảo hiểm Y tế Quốc gia Hàn Quốc (국민건강보험공단))'] }
      ]
    },

    term: {
      tag: 'Bảo vệ tử vong', name: 'Tiền bảo hiểm tử vong 100 triệu won (bảo hiểm có kỳ hạn)',
      msg: 'Chúng tôi đã tóm tắt bằng hình ảnh cách chuẩn bị 100 triệu won tiền bảo hiểm tử vong cho gia đình một cách nhẹ nhàng, chỉ trong thời gian cần thiết.',
      hero: { title: 'Dù tai nạn hay bệnh tật,\n**tiền tử vong 100 triệu won**', sub: 'Không phải trọn đời mà **chỉ trong thời gian cần thiết**, chuẩn bị với **khoảng 30–40 nghìn won mỗi tháng**.' },
      blocks: [
        { type: 'vs', title: 'Tai nạn hay bệnh tật đều 100 triệu', left: { l: 'Khi tử vong do thương tích (tai nạn)', n: '100', u: 'triệu won', sub: 'Tham gia tử vong do thương tích 100 triệu' }, right: { l: 'Khi tử vong do bệnh tật', n: '100', u: 'triệu won', sub: 'Tham gia tử vong do bệnh tật 100 triệu' }, note: 'Gói này chỉ gồm hai quyền lợi: tử vong do thương tích 100 triệu + tử vong do bệnh tật 100 triệu. Tử vong do bệnh tật trong vòng 1 năm sau khi tham gia được nhận 50%.' },
        { type: 'quote', text: 'Phí bảo hiểm của gói này **khoảng 30–40 nghìn won mỗi tháng**. Mức phí thay đổi theo tuổi · giới tính · nghề nghiệp · thời hạn, số tiền chính xác sẽ được thông báo sau khi thiết kế.' },
        { type: 'groups', title: 'Bảo hiểm có kỳ hạn là gì', items: [
          { name: 'Chỉ trong thời gian cần thiết', desc: 'Chọn thời hạn 10 · 15 · 20 · 25 · 30 năm' },
          { name: 'Hết hạn thì gia hạn', desc: 'Tử vong do thương tích tối đa đến 100 tuổi, tử vong do bệnh tật tối đa đến 80 tuổi' },
          { name: 'Tham gia từ 15 tuổi', desc: 'Độ tuổi tham gia khác nhau tùy thời hạn và quyền lợi (tử vong do bệnh tật thời hạn 20 năm: đến 60 tuổi)' }
        ] },
        { type: 'checks', title: 'Phù hợp với những vị khách như sau', items: [
          'Lo lắng về khoảng trống của trụ cột gia đình cho đến khi con cái tự lập',
          'Còn khoản nợ phải trả như vay mua nhà',
          'Từng thấy phí bảo hiểm trọn đời quá nặng',
          'Chưa có bảo vệ tử vong hoặc chỉ có tử vong do thương tích'
        ] },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Tử vong do bệnh tật trong vòng 1 năm sau khi tham gia được nhận 50% số tiền bảo hiểm.',
          'Mức 30–40 nghìn won mỗi tháng là ví dụ. Phí thực tế khác nhau tùy tuổi · giới tính · nghề nghiệp · thời hạn · số tiền bảo hiểm.',
          'Đây là loại gia hạn nên khi gia hạn, phí có thể thay đổi theo tuổi và tỷ lệ rủi ro. Phí được đóng trong suốt thời hạn bảo hiểm.',
          'Đây là bảo hiểm bảo vệ, không phải tiết kiệm. Khi hủy giữa chừng hoặc khi đáo hạn, tiền hoàn lại có thể ít hơn phí đã đóng hoặc không có.',
          'Sản phẩm 무배당 메리츠 올바른 정기보험2610 dự kiến bán đến hết tháng 12.',
          'Tùy tuổi · tình trạng sức khỏe · nghề nghiệp, số tiền bảo hiểm có thể bị giới hạn hoặc khó tham gia. Các trường hợp không chi trả và việc chi trả thực tế theo điều khoản.'
        ] },
        { type: 'src', items: ['무배당 메리츠 올바른 정기보험2610 — bản tóm tắt sản phẩm (tài liệu hướng dẫn dài hạn số 2026-32) · phương pháp kinh doanh'] }
      ]
    },

    circ2: {
      tag: 'Chi phí điều trị tuần hoàn', name: 'Chi phí điều trị tích hợp bệnh tuần hoàn (Sun.Tong.Chi, 순.통.치)',
      msg: 'Chúng tôi đã tóm tắt bằng hình ảnh quyền lợi chi phí điều trị tuần hoàn, chi trả hằng năm mỗi khi Quý khách điều trị não · tim.',
      hero: { title: 'Chi phí điều trị não · tim,\n**mỗi năm tối đa 130 triệu**', sub: 'Bảo vệ hằng năm **14 loại điều trị**: xét nghiệm · thủ thuật · phẫu thuật · ICU · phục hồi chức năng · cả chi phí sinh hoạt.' },
      blocks: [
        { type: 'groups', title: 'Bốn điểm mạnh của Sun.Tong.Chi', items: [
          { name: 'Mỗi năm tối đa 130 triệu', desc: '14 loại điều trị như xét nghiệm · phẫu thuật · ICU · điều trị nặng · phục hồi chức năng · chi phí sinh hoạt, chỉ trong một quyền lợi' },
          { name: 'ICU tối đa 20 triệu', desc: 'Bảo vệ không cần điều kiện về số giờ nằm viện' },
          { name: 'Năm đầu tiên cũng nhận 50%', desc: 'Ngay trong vòng 1 năm sau khi tham gia vẫn có thể nhận 50%' },
          { name: 'Thêm chi phí sinh hoạt tối đa 30 triệu', desc: 'Nếu có 3 loại điều trị chính thì nhận thêm 10 triệu won, 4 loại thì thêm tối đa 30 triệu won' }
        ] },
        { type: 'table', title: 'Nếu Quý khách điều trị như sau', head: ['Điều trị', 'Số tiền có thể nhận'], hl: 1, rows: [
          ['Xét nghiệm · phục hồi chức năng tuần hoàn', '○'],
          ['Điều trị tiêu huyết khối', 'Tối đa 25 triệu'],
          ['Phẫu thuật (mỗi lần phẫu thuật)', 'Tối đa 20 triệu'],
          ['ICU (không điều kiện số giờ)', 'Tối đa 20 triệu'],
          ['4 loại điều trị nặng', '○'],
          ['Chi phí sinh hoạt (3 · 4 loại điều trị chính)', '+10 triệu / tối đa +30 triệu']
        ], note: 'Theo mức tham gia số tiền bảo vệ tối đa hằng năm 130 triệu won. Điều trị chính = phẫu thuật (mỗi lần) · tiêu huyết khối · ICU (nằm viện từ 4 ngày) · điều trị nặng (CRRT · tuần hoàn ngoài cơ thể một phần · máy thở · liệu pháp hạ thân nhiệt).' },
        { type: 'table', title: 'Phí theo tuổi (gói 130 triệu · mọi bệnh viện)', head: ['Tuổi', 'Nam', 'Nữ'], rows: [
          ['25 tuổi', '20.326 won', '14.010 won'],
          ['30 tuổi', '23.702 won', '16.118 won'],
          ['35 tuổi', '27.563 won', '18.564 won'],
          ['40 tuổi', '31.075 won', '21.051 won']
        ], note: 'Ví dụ phí của quyền lợi Chi phí điều trị tích hợp tuần hoàn (Ⅱ) · gói Nae-mam 5.10.5 (내맘5.10.5) · đóng phí 20 năm, đáo hạn 100 tuổi.' },
        { type: 'table', title: 'Nếu từ 45 tuổi trở lên (gói 80 triệu · giản tiện)', head: ['Tuổi', 'Nam', 'Nữ'], rows: [
          ['45 tuổi', '13.672 won', '11.724 won'],
          ['50 tuổi', '19.125 won', '15.182 won'],
          ['55 tuổi', '25.985 won', '17.663 won'],
          ['60 tuổi', '32.142 won', '19.248 won']
        ], note: 'Ví dụ phí quyền lợi Chi phí điều trị tích hợp tuần hoàn (Ⅱ) 50 triệu + 10 triệu + 20 triệu · gói Giản tiện 3.10.5 (간편3.10.5) · đóng phí 20 năm, đáo hạn sau 20 năm.' },
        { type: 'sum', title: 'Vững vàng hơn · gói đề xuất', parts: [
          { l: 'Sun.Tong.Chi (điều trị tuần hoàn + chi phí sinh hoạt)', n: '130', u: 'triệu' },
          { l: 'Chi phí điều trị tích hợp tuần hoàn (tổn thương và bệnh chính)', n: '30', u: 'triệu' }
        ], total: { l: 'Tối đa', n: '160', u: 'triệu won' }, note: 'Quyền lợi thứ hai mở rộng sang cao huyết áp · xơ vữa động mạch v.v. và tổn thương trong hộp sọ. Nữ 30 tuổi 18.726 won · nam 29.490 won (Nae-mam 5.10.5 · đóng phí 20 năm, đáo hạn 100 tuổi · ví dụ với phí tối thiểu 20 nghìn won). Với người 60 tuổi, gói Chi phí điều trị tích hợp tuần hoàn 110 triệu (điều trị 80 triệu + sinh hoạt 30 triệu) + tổn thương và bệnh chính 30 triệu: nữ 24.309 won · nam 36.950 won (đóng phí 20 năm, đáo hạn sau 20 năm · ví dụ với phí tối thiểu 30 nghìn won).' },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Bệnh được bảo vệ theo mã bệnh tuần hoàn quy định trong điều khoản.',
          'Trong vòng 1 năm sau khi tham gia, Quý khách nhận 50%.',
          'Số tiền là mức tối đa hằng năm; số tiền theo từng loại điều trị và điều kiện chi trả theo điều khoản hợp đồng.',
          'Phí bảo hiểm là ví dụ, thay đổi theo tuổi · sản phẩm · điều kiện tham gia.'
        ] }
      ]
    },

    care: {
      tag: 'Chi phí người chăm bệnh', name: 'Trợ cấp ngày sử dụng người chăm bệnh',
      msg: 'Chúng tôi đã tóm tắt bằng hình ảnh quyền lợi nhận chi phí người chăm bệnh theo từng ngày khi nằm viện.',
      hero: { title: 'Chi phí người chăm bệnh,\n**tối đa 150 nghìn won mỗi ngày**', sub: 'Khi thuê người chăm bệnh, Quý khách nhận theo ngày **ngay sau khi tham gia**, không giảm trừ. Bệnh viện dưỡng lão là 50 nghìn won mỗi ngày.' },
      blocks: [
        { type: 'groups', title: 'Vì vậy nhiều người tìm đến', items: [
          { name: 'Nhận 100% ngay sau khi tham gia', desc: 'Không có điều kiện giảm chi trả trong năm đầu tiên' },
          { name: 'Không lo về loại bệnh viện', desc: 'Bệnh viện thường · bệnh viện dưỡng lão · bệnh viện Đông y · cả bệnh viện tâm thần' },
          { name: 'Không điều kiện số giờ nằm viện', desc: 'Không yêu cầu phải nằm viện trên bao nhiêu giờ' },
          { name: 'Từ 10 nghìn won mỗi tháng', desc: 'Với gói Man-man (만만플랜), phí tối thiểu 10 nghìn won' }
        ] },
        { type: 'table', title: 'Nhận như sau', head: ['Phân loại', 'Mỗi ngày'], hl: 1, rows: [
          ['Thuê người chăm bệnh (trừ bệnh viện dưỡng lão)', '150 nghìn won'],
          ['Thuê người chăm bệnh (bệnh viện dưỡng lão)', '50 nghìn won'],
          ['Khu điều trị dịch vụ điều dưỡng–chăm sóc tích hợp', '70 nghìn won']
        ], note: 'Theo gói bảo vệ đến 180 ngày + tiếp tục bảo vệ từ ngày thứ 181 trở đi.' },
        { type: 'table', title: 'Phí theo tuổi', head: ['Tuổi', 'Nam', 'Nữ'], rows: [
          ['30 tuổi', '11.313 won', '19.764 won'],
          ['40 tuổi', '14.220 won', '25.520 won'],
          ['50 tuổi (giản tiện)', '28.703 won', '46.219 won'],
          ['60 tuổi (giản tiện)', '37.157 won', '52.953 won']
        ], note: '30 · 40 tuổi là gói Nae-mam 5.10.5 (내맘5.10.5), 50 · 60 tuổi là gói Tích hợp giản tiện 3.10.5 (통합간편3.10.5) (gói Man-man) · đóng phí 20 năm, đáo hạn 100 tuổi · ví dụ phí của ba quyền lợi trên.' },
        { type: 'checks', title: 'Phù hợp với những vị khách như sau', items: [
          'Khi nằm viện, gia đình khó tự chăm sóc',
          'Đã từng chăm sóc cha mẹ nằm viện',
          'Chưa có bảo vệ chăm bệnh hoặc số tiền còn thấp'
        ] },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Quý khách nhận cho những ngày thực sự thuê người chăm bệnh. Cần có chứng từ sử dụng người chăm bệnh.',
          'Hạn mức và điều kiện chi trả theo điều khoản hợp đồng.',
          'Phí bảo hiểm là ví dụ, thay đổi theo tuổi · sản phẩm · điều kiện tham gia.'
        ] }
      ]
    },

    carehelp: {
      tag: 'Hỗ trợ người chăm bệnh', name: 'Trợ cấp ngày hỗ trợ người chăm bệnh',
      msg: 'Chúng tôi đã tóm tắt bằng hình ảnh dễ hiểu quyền lợi hỗ trợ người chăm bệnh: khi nằm viện, công ty bảo hiểm cử người chăm bệnh trực tiếp đến cho Quý khách.',
      hero: { title: 'Khi nằm viện, chúng tôi\n**cử người chăm bệnh đến**', sub: 'Dù là bệnh viện thường hay bệnh viện dưỡng lão, Quý khách không phải trả riêng chi phí chăm bệnh: **tự chi trả 0 won**.' },
      blocks: [
        { type: 'steps', title: 'Chăm bệnh luôn đi kèm hai việc', items: [
          { t: 'Tìm người đáng tin để giao phó', d: 'Với trợ cấp hỗ trợ, công ty bảo hiểm kết nối và cử người chăm bệnh đến' },
          { t: 'Chi phí chăm bệnh phát sinh mỗi ngày', d: 'Với trợ cấp hỗ trợ, bảo hiểm lo cả chi phí chăm bệnh — không cần trả trước rồi mới yêu cầu bồi thường' }
        ] },
        { type: 'stats', title: 'Ở bệnh viện dưỡng lão, thời gian nằm viện dài hơn nhiều', items: [
          { n: '164,4', u: 'ngày', l: 'Số ngày nằm viện trung bình ở bệnh viện dưỡng lão (bệnh viện đa khoa tuyến trên: 7,3 ngày)' },
          { n: '120~150', u: 'nghìn won', l: 'Chi phí chăm bệnh trung bình mỗi ngày gần đây (vài năm trước: 70~80 nghìn won)' }
        ] },
        { type: 'groups', title: 'Vì sao trợ cấp hỗ trợ giúp Quý khách yên tâm', items: [
          { name: 'Ở bệnh viện dưỡng lão cũng tự chi trả 0 won', desc: 'Dù bệnh viện thường hay bệnh viện dưỡng lão, người chăm bệnh đều đến trực tiếp' },
          { name: 'Chi phí chăm bệnh tăng cũng không tăng gánh nặng', desc: 'Vì là hình thức cử người chăm bệnh chứ không trả một số tiền cố định, phần chi phí tăng thêm do công ty chịu' },
          { name: 'Nằm viện lâu cũng không dồn chi phí', desc: 'Bảo vệ từ ngày 1~180 + từ ngày 181 trở đi · cả tai nạn và bệnh tật' }
        ] },
        { type: 'table', title: 'Khác gì so với trợ cấp sử dụng?', head: ['', 'Trợ cấp hỗ trợ', 'Trợ cấp sử dụng'], hl: 1, rows: [
          ['Cách nhận', 'Cử người chăm bệnh đến trực tiếp', 'Tự thuê rồi yêu cầu bồi thường'],
          ['Tìm người chăm bệnh', 'Công ty bảo hiểm kết nối', 'Phải tự tìm'],
          ['Bệnh viện dưỡng lão', 'Hỗ trợ người chăm bệnh · 0 won', '50 nghìn won/ngày · tự trả phần chênh lệch'],
          ['Khi chi phí chăm bệnh tăng', 'Phần tăng thêm cũng do công ty chịu', 'Chỉ nhận mức trợ cấp đã định'],
          ['Chi phí phát sinh thêm', 'Không có phần tự chi trả', 'Có thể phát sinh phụ cấp ngày nghỉ tuần · ngày lễ v.v.']
        ], note: 'Trợ cấp sử dụng phù hợp với người muốn tự chọn người chăm bệnh, hoặc muốn loại trợ cấp tăng dần theo thời gian.' },
        { type: 'checks', title: 'Rất phù hợp với những vị khách như sau', items: [
          'Muốn chuẩn bị yên tâm cho cả trường hợp nằm bệnh viện dưỡng lão',
          'Mong gánh nặng không tăng dù chi phí chăm bệnh liên tục tăng',
          'Muốn bớt công tìm người chăm bệnh và phiền phức trả trước rồi yêu cầu bồi thường'
        ] },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Chúng tôi kết nối người chăm bệnh khi đáp ứng điều kiện quy định trong điều khoản.',
          'Đây là loại tái tục 20 năm, khi tái tục sau 20 năm phí bảo hiểm sẽ được xác định lại.',
          'Phí bảo hiểm thay đổi theo tuổi và điều kiện tham gia, nên chuyên viên tư vấn sẽ tính riêng theo trường hợp của Quý khách.',
          'Chi phí chăm bệnh thực tế thay đổi theo bệnh viện · khu vực · hình thức chăm sóc. Hạn mức và điều kiện chi trả theo điều khoản hợp đồng.'
        ] },
        { type: 'src', items: ['Bộ Y tế và Phúc lợi (보건복지부) · Cơ quan Thẩm định và Đánh giá Bảo hiểm Y tế (건강보험심사평가원), "Tình hình sử dụng dịch vụ y tế năm 2017"', 'Bài báo của Kookmin Ilbo (국민일보) (21/8/2022) · Yeosung Kyungje Shinmun (여성경제신문) (23/5/2023)'] }
      ]
    },

    cancerdx: {
      tag: 'Chẩn đoán + điều trị ung thư', name: 'Tiền chẩn đoán và điều trị ung thư (Am.Chi.Dan.Bi, 암.치.단.비)',
      msg: 'Chúng tôi đã tóm tắt bằng hình ảnh quyền lợi giúp chuẩn bị cùng lúc cả tiền chẩn đoán và chi phí điều trị ung thư.',
      hero: { title: 'Nhận tiền chẩn đoán,\n**kèm luôn chi phí điều trị**', sub: 'Tiền chẩn đoán ung thư 20 triệu cộng chi phí điều trị tối đa 100 triệu, chuẩn bị **tối đa 120 triệu** chỉ bằng một quyền lợi.' },
      blocks: [
        { type: 'vs', title: 'So với cách chỉ có tiền chẩn đoán trước đây', left: { l: 'Tiền chẩn đoán ung thư trước đây', n: '20', u: 'triệu won', sub: 'Chỉ có tiền chẩn đoán · chi phí điều trị phải tham gia riêng' }, right: { l: 'Tiền chẩn đoán và điều trị ung thư', n: '120', u: 'triệu won', sub: 'Chẩn đoán 20 triệu + điều trị tối đa 100 triệu' } },
        { type: 'sum', title: 'Cấu thành như sau', parts: [
          { l: 'Tiền chẩn đoán ung thư (trừ ung thư dạng nhẹ)', n: '20', u: 'triệu' },
          { l: 'Điều trị đích ngoài danh mục bảo hiểm (loại 2 · loại 3 trở lên)', n: '50 + 50', u: 'triệu' }
        ], total: { l: 'Tối đa', n: '120', u: 'triệu won' }, note: 'Điều trị đích 50 triệu + 50 triệu: tối đa 100 triệu won khi lần lượt đáp ứng điều kiện chi trả loại 2 · loại 3 trở lên quy định trong điều khoản. Đã bao gồm cả chi phí điều trị bằng thuốc chống ung thư 100 nghìn won.' },
        { type: 'quote', text: 'Với nữ 40 tuổi: **18.849 won mỗi tháng** (ví dụ phí quyền lợi · Nae-mam 5.10.5 (내맘5.10.5) · đóng phí 20 năm, đáo hạn 100 tuổi)' },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Ung thư dạng nhẹ (ung thư tuyến giáp · ung thư da khác v.v.) không thuộc tiền chẩn đoán này.',
          'Chi phí điều trị được chi trả khi Quý khách nhận các điều trị quy định trong điều khoản. Vui lòng kiểm tra điều kiện chi trả theo từng loại điều trị trong điều khoản.',
          'Giới hạn bảo vệ giai đoạn đầu · điều kiện giảm trừ theo điều khoản hợp đồng.'
        ] }
      ]
    },

    driver: {
      tag: 'Bảo hiểm người lái xe', name: 'Bảo hiểm người lái xe có cử luật sư',
      msg: 'Chúng tôi đã tóm tắt dễ hiểu về bảo hiểm người lái xe cử luật sư đến hỗ trợ khi có tai nạn.',
      hero: { title: 'Khi có tai nạn,\n**chúng tôi cử luật sư đến**', sub: 'Chỉ cần 1 cuộc gọi, luật sư hỗ trợ **từ điều tra của cảnh sát đến xét xử cấp 3** mà không tốn thêm chi phí.' },
      blocks: [
        { type: 'steps', title: 'Chúng tôi hỗ trợ như sau', items: [
          { t: 'Đăng ký bằng 1 cuộc gọi', d: 'Khi có tai nạn, Quý khách đăng ký ngay' },
          { t: '6 đơn vị đối tác toàn quốc', d: 'Kết nối luật sư đối tác cho Quý khách' },
          { t: 'Đến cùng, không thêm chi phí', d: 'Điều tra của cảnh sát · xét xử cấp 1 · cấp 2 · cấp 3' }
        ] },
        { type: 'table', title: 'Quyền lợi chính', head: ['Quyền lợi', 'Số tiền bảo hiểm'], hl: 1, rows: [
          ['Chi phí thuê luật sư (chọn nhận tiền hoặc hiện vật)', '5 triệu'],
          ['Tiền hỗ trợ xử lý tai nạn giao thông', '200 triệu'],
          ['Tiền hỗ trợ xử lý tai nạn giao thông dưới 6 tuần', '10 triệu'],
          ['Tiền phạt (gây thương tích người / thiệt hại tài sản)', '30 triệu / 5 triệu'],
          ['Thương tích do tai nạn ô tô (hạng 14)', '300 nghìn'],
          ['Chi phí thuê luật sư vụ xe tăng tốc đột ngột', '5 triệu'],
          ['Chi phí tư vấn pháp lý với luật sư', '300 nghìn'],
          ['Chi phí ra hầu tòa vụ dân sự (trừ cấp thượng thẩm)', '100 nghìn']
        ] },
        { type: 'quote', text: 'Với người 40 tuổi: **nam 15.080 won · nữ 13.820 won** (ví dụ gói giản tiện Bảo hiểm thương tật người lái xe · đóng phí 20 năm, đáo hạn sau 20 năm)' },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Chi phí thuê luật sư có thể nhận bằng tiền hoặc bằng hiện vật (hỗ trợ luật sư).',
          'Tai nạn thuộc phạm vi bảo vệ và điều kiện chi trả theo điều khoản hợp đồng.',
          'Những quyền lợi trùng với bảo hiểm người lái xe Quý khách đã có, chúng tôi sẽ cùng kiểm tra qua hợp đồng.'
        ] }
      ]
    },

    hosp: {
      tag: 'Bảo vệ nằm viện', name: 'Chi phí điều trị nội trú do tai nạn · bệnh tật',
      msg: 'Chúng tôi đã tóm tắt bằng hình ảnh quyền lợi nằm viện mới: chỉ cần nằm viện 2 ngày là nhận một khoản tiền lớn một lần.',
      hero: { title: 'Chỉ cần nằm viện 2 ngày,\n**nhận một khoản lớn một lần**', sub: 'Không tính theo số ngày nằm viện, mà theo **nằm ở bệnh viện nào, vì bệnh gì**.' },
      blocks: [
        { type: 'stats', title: 'Thời gian nằm viện ngắn lại, nhưng chi phí vẫn tốn', items: [
          { n: '5,6', u: 'ngày', l: 'Số ngày nằm viện trung bình mỗi ca phẫu thuật chính (2025)' },
          { n: '4,96', u: 'triệu won', l: 'Chi phí khám chữa bệnh trung bình mỗi ca phẫu thuật chính (2025)' }
        ] },
        { type: 'vs', title: 'Nếu cùng nằm viện 2 ngày', left: { l: 'Trợ cấp nằm viện 30 nghìn won/ngày', n: '60', u: 'nghìn won', sub: '30 nghìn won × 2 ngày' }, right: { l: 'Chi phí điều trị nội trú 1 triệu won', n: '1', u: 'triệu won', sub: 'Tuyến trên · bệnh chi phí cao' }, note: 'Ví dụ đơn giản với số tiền bảo hiểm 1 triệu won · trường hợp không giảm trừ.' },
        { type: 'rate', title: 'Xác định theo bệnh viện × mức độ bệnh', cols: ['Đa khoa tuyến trên', 'Bệnh viện đa khoa', 'Bệnh viện · phòng khám'], rows: [
          { h: 'Chi phí cao', cells: ['100%', '50%', '10%'] },
          { h: 'Chi phí trung bình', cells: ['50%', '30%', '10%'] },
          { h: 'Chi phí thấp', cells: ['5%', '5%', '5%'] },
          { h: 'Khác', cells: ['—', '—', '3%'] }
        ], note: 'Đây là tỷ lệ nhân với số tiền bảo hiểm. Mỗi ô được nhận 1 lần mỗi năm.' },
        { type: 'groups', title: 'Bệnh nào thuộc ô nào?', sub: 'Được xác định theo mã chẩn đoán, không theo viện phí thực tế.', items: [
          { name: 'Chi phí cao', desc: 'Ung thư dạ dày · đại tràng · phổi · vú · nhồi máu não · xuất huyết não · nhồi máu cơ tim cấp · viêm ruột thừa · sỏi mật · viêm túi mật · tràn khí màng phổi / gãy xương chân · tổn thương trong hộp sọ' },
          { name: 'Chi phí trung bình', desc: 'Viêm phổi · ung thư tuyến giáp · tuyến tiền liệt · bàng quang · đau thắt ngực · rung nhĩ · thoát vị · viêm tụy cấp · bong võng mạc / gãy xương sườn · cột sống · xương chậu' },
          { name: 'Chi phí thấp', desc: 'Viêm ruột · thoát vị đĩa đệm · thoái hóa khớp gối · zona · trĩ · sỏi tiết niệu / bong gân · gãy xương cổ tay' }
        ] },
        { type: 'timeline', title: 'Cùng 9 ngày nằm viện, số tiền nhận được như sau', sub: 'Một năm của người phụ nữ 52 tuổi, nằm viện ba lần · số tiền bảo hiểm 1 triệu won (ví dụ giả định)', items: [
          { when: 'Tháng 3 · bệnh viện đa khoa 2 ngày', what: 'U lành tính ở vú', tag: 'Chi phí thấp 5%', amt: '50 nghìn' },
          { when: 'Tháng 8 · tuyến trên 3 ngày', what: 'Phẫu thuật viêm túi mật', tag: 'Chi phí cao 100%', amt: '1 triệu' },
          { when: 'Tháng 12 · bệnh viện đa khoa 4 ngày', what: 'Viêm phổi', tag: 'Chi phí trung bình 30%', amt: '300 nghìn' }
        ], before: { l: 'Trợ cấp nằm viện 30 nghìn won × 9 ngày', n: '270 nghìn won' }, after: { l: 'Chi phí điều trị nội trú 1 triệu won', n: '1,35 triệu won' } },
        { type: 'sum', title: 'Chuyển viện vẫn tính riêng từng ô', parts: [ { l: 'Đau thắt ngực · bệnh viện đại học 3 ngày', n: '500', u: 'nghìn' }, { l: 'Tiếp tục ở bệnh viện đa khoa 2 ngày', n: '300', u: 'nghìn' } ], total: { l: 'Tổng', n: '800', u: 'nghìn won' }, note: 'Nếu chuyển viện trong khi đang nằm viện liên tục, mỗi loại bệnh viện có từ 2 ngày trở lên sẽ được chi trả riêng theo ô (ví dụ chi phí trung bình · số tiền bảo hiểm 1 triệu won).' },
        { type: 'table', title: 'Phí bảo hiểm nhẹ hơn trợ cấp ngày', head: ['Phí tháng, 50 tuổi', 'Nam', 'Nữ'], rows: [
          ['Trợ cấp nằm viện 30 nghìn won', '27.345 won', '38.700 won'],
          ['**Chi phí điều trị nội trú 1 triệu won**', '**16.700 won**', '**14.100 won**']
        ], note: 'Ví dụ theo gói Tích hợp giản tiện (통합간편) · đáo hạn theo tuổi. Nếu 30 tuổi, tai nạn · bệnh tật mỗi loại 1 triệu won: nam 4.905 won · nữ 4.504 won (ví dụ Nae-mam 5.10.5 (내맘5.10.5) · đóng phí 30 năm, đáo hạn 90 tuổi). Phí thực tế thay đổi theo điều kiện tham gia.' },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Phải nằm viện liên tục từ 2 ngày trở lên. 1 đêm 2 ngày được tính là 2 ngày; các lần nằm viện 1 ngày riêng lẻ không được cộng gộp.',
          'Với bệnh tật, trong vòng 1 năm sau khi tham gia chỉ nhận 50% (tai nạn không giảm trừ).',
          'Nếu một lần nằm viện có hai loại điều trị, chỉ chi trả một khoản cao hơn. 1 năm được tính từ ngày ký hợp đồng đầu tiên.',
          'Không áp dụng cho bệnh viện dưỡng lão; ô "Khác" chỉ áp dụng cho bệnh viện · phòng khám. Cùng là viêm phổi nhưng ô có thể khác nhau tùy mã chẩn đoán (đục thủy tinh thể tuổi già thuộc ô "Khác").',
          'Số tiền bảo hiểm tối đa 1 triệu won nếu từ 80 tuổi trở xuống, 300 nghìn won nếu từ 81 tuổi trở lên. Một số nghề nghiệp có thể khó tham gia.',
          'Chi trả thực tế theo điều khoản hợp đồng.'
        ] },
        { type: 'src', items: ['Bảo hiểm Y tế Quốc gia Hàn Quốc (국민건강보험공단), "Niên giám thống kê phẫu thuật chính 2025" (Dailymedi (데일리메디) đưa tin 31/8/2026)', 'Bảng tỷ lệ chi trả · phân loại của điều khoản đặc biệt Chi phí điều trị nội trú'] }
      ]
    },

    circ: {
      tag: 'Thông tin thay đổi tháng 1', name: 'Chi phí điều trị tích hợp bệnh tuần hoàn đặc định · thay đổi tháng 1',
      msg: 'Chúng tôi đã tóm tắt dễ hiểu quyền lợi chi phí điều trị mạch máu não · tim dự kiến thay đổi từ tháng 1.',
      hero: { title: 'Chi phí điều trị mạch máu não · tim:\n**dự kiến đổi tiêu chuẩn từ tháng 1**', sub: 'Phẫu thuật · điều trị · xét nghiệm cho bệnh nặng (đối tượng chế độ đặc biệt) vẫn như hiện nay, còn **các bệnh khác dự kiến bị giảm hạn mức bảo vệ**.' },
      blocks: [
        { type: 'stats', title: 'Tháng 1/2027, dự kiến thay đổi như sau', items: [
          { n: '58', u: 'quyền lợi', l: 'Số quyền lợi được chia hạn mức theo bệnh nặng · không nặng' },
          { n: '77', u: '%↓', l: 'Mức giảm tối đa của hạn mức bệnh không nặng' },
          { n: '18', u: '%↑', l: 'Mức tăng phí tối đa của tiền chẩn đoán não · tim cho nữ (đáo hạn theo tuổi)' }
        ] },
        { type: 'table', title: 'Điều gì thay đổi?', head: ['Phân loại', 'Hiện nay', 'Sau tháng 1 (dự kiến)'], hl: 2, rows: [
          ['Bệnh nặng', 'Bảo vệ cùng hạn mức', 'Giữ nguyên hạn mức phẫu thuật · điều trị · xét nghiệm'],
          ['Bệnh không nặng', 'Bảo vệ cùng hạn mức', 'Giảm xuống khoảng mức tự chi trả trung bình'],
          ['Tiêu chí phân chia', '—', 'Có thuộc đối tượng chế độ đặc biệt (산정특례) của bảo hiểm y tế không']
        ] },
        { type: 'groups', title: 'Bệnh phổ biến nhưng có thể thành bệnh không nặng', sub: 'Thường tốn kém và điều trị lâu dài.', items: [
          { name: 'Hẹp mạch máu não (động mạch cảnh v.v.)', desc: 'Nếu nặng thì đặt stent · bóc nội mạc; sau thủ thuật có thể hẹp lại nên phải dùng thuốc và chụp chiếu lâu dài.' },
          { name: 'Bệnh tim thiếu máu cục bộ mạn tính (nhóm đau thắt ngực)', desc: 'Khoảng 710 nghìn người điều trị đau thắt ngực · dùng thuốc lâu dài, nếu hẹp lại thì làm thủ thuật lại.' }
        ] },
        { type: 'table', title: 'Cùng thủ thuật, khác nhau theo thời điểm tham gia', head: ['Quyền lợi (số tiền bảo hiểm ví dụ)', 'Theo tiêu chuẩn hiện nay', 'Sau tháng 1, nếu giảm tối đa'], hl: 1, rows: [
          ['Phẫu thuật của quyền lợi điều trị tuần hoàn đặc định (특순통치, gói 50 triệu won)', '10 triệu', '3,2 triệu'],
          ['Tiền phẫu thuật bệnh mạch máu não', '10 triệu', '3 triệu'],
          ['Tiền phẫu thuật 5 bệnh lớn (thủ thuật)', '10 triệu', '2,3 triệu'],
          ['Tiền phẫu thuật 130 · 131 loại bệnh', '3 triệu', '1,92 triệu'],
          ['**Tổng**', '**33 triệu**', '**10,42 triệu**']
        ], note: 'Ví dụ nam 55 tuổi · đặt stent do hẹp động mạch cảnh. Tỷ lệ giảm là dự kiến và có thể thay đổi khi được xác định (nếu giảm tối thiểu, tổng khoảng 20,8 triệu won).' },
        { type: 'checks', title: 'Chúng tôi sẽ cùng kiểm tra cho những vị khách như sau', items: [
          'Chưa có quyền lợi chi phí điều trị tuần hoàn',
          'Chỉ có tiền phẫu thuật mạch máu não · 131 loại bệnh · 5 bệnh lớn',
          'Từ 40~60 tuổi, có cao huyết áp hoặc tiền sử gia đình',
          'Cha mẹ 71~90 tuổi — trong tháng 12 có thể tham gia đến 90 tuổi với mức 50 triệu won'
        ] },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Tỷ lệ và đối tượng giảm là dự kiến, có thể thay đổi khi được xác định.',
          'Quyền lợi nằm viện · điều trị ngoại trú (ICU v.v.) dự kiến áp dụng hạn mức đã giảm, bất kể bệnh nặng hay không.',
          'Điều kiện bán có thể thay đổi mà không báo trước tùy tình hình công ty.',
          'Số tiền là ví dụ để dễ hiểu. Phân loại phẫu thuật và việc chi trả theo điều khoản và tiêu chuẩn thẩm định.'
        ] },
        { type: 'src', items: ['Thông báo của Bộ Y tế và Phúc lợi (보건복지부), "Tiêu chuẩn về chế độ đặc biệt khi tính phần tự chi trả"', 'Bài báo Herald Kyungje (헤럴드경제) (11/3/2026) về tiêu chuẩn tính số tiền bảo vệ của Cơ quan Giám sát Tài chính (금감원)', 'Thống kê điều trị đau thắt ngực của Bảo hiểm Y tế Quốc gia Hàn Quốc (국민건강보험공단)'] }
      ]
    },

    cancer: {
      tag: 'Chi phí điều trị ung thư', name: 'Chi phí điều trị tích hợp ung thư',
      msg: 'Chúng tôi đã tóm tắt bằng hình ảnh quyền lợi chi phí điều trị ung thư nhận hằng năm, từ xét nghiệm đến phẫu thuật · điều trị chống ung thư · phục hồi chức năng.',
      hero: { title: 'Mỗi giai đoạn điều trị ung thư,\n**mỗi năm tối đa 100 triệu won**', sub: 'Từ xét nghiệm đến phẫu thuật · điều trị chống ung thư · phục hồi chức năng **chỉ bằng một quyền lợi**, bảo vệ hằng năm đến khi đáo hạn.' },
      blocks: [
        { type: 'steps', title: 'Bảo vệ theo đúng quá trình điều trị ung thư', items: [
          { t: 'Xét nghiệm', d: 'Nội soi · MRI · CT · PET · xét nghiệm gen · sinh thiết' },
          { t: 'Điều trị chống ung thư', d: 'Thuốc chống ung thư · xạ trị · miễn dịch trị liệu · điều trị đích · trị liệu proton' },
          { t: 'Phẫu thuật', d: 'Phẫu thuật ung thư · phẫu thuật ung thư bằng robot' },
          { t: 'Phục hồi chức năng', d: 'Phục hồi chức năng nội trú · ngoại trú' }
        ] },
        { type: 'table', title: 'Điều trị ung thư đắt tiền, nhận được chừng này', head: ['Điều trị', 'Số tiền có thể nhận'], hl: 1, rows: [
          ['Miễn dịch trị liệu', 'Tối đa 70 triệu won'],
          ['Điều trị đích', 'Tối đa 40 triệu won'],
          ['Xạ trị proton', 'Tối đa 40 triệu won'],
          ['Phẫu thuật ung thư bằng robot', 'Tối đa 20 triệu won']
        ], note: 'Ví dụ theo mức tham gia 100 triệu won mỗi năm (miễn dịch = khi nhận cùng lúc miễn dịch 30 triệu + điều trị đích 30 triệu + thuốc chống ung thư 10 triệu v.v.).' },
        { type: 'sum', title: 'Ví dụ bảo vệ · nữ 42 tuổi, ung thư vú', parts: [
          { l: 'Xét nghiệm (CT · MRI · siêu âm · sinh thiết)', n: '450', u: 'nghìn' },
          { l: 'Phẫu thuật ung thư bằng robot', n: '20', u: 'triệu' },
          { l: 'Miễn dịch trị liệu (Keytruda)', n: '70', u: 'triệu' },
          { l: 'Phục hồi chức năng ngoại trú 10 lần', n: '200', u: 'nghìn' }
        ], total: { l: 'Số tiền được bảo vệ bằng một quyền lợi', n: '90,65', u: 'triệu won' }, note: 'Ví dụ bảo vệ dựa trên trường hợp chẩn đoán ung thư vú 4 tháng sau khi tham gia · tham gia Chi phí điều trị tích hợp ung thư 100 triệu won. Việc chi trả thực tế tùy theo điều khoản và tình huống cụ thể.' },
        { type: 'checks', title: 'Phù hợp với những vị khách như sau', items: [
          'Chỉ có tiền chẩn đoán ung thư, chưa có bảo vệ chi phí điều trị',
          'Lo lắng về di căn · tái phát — ung thư nguyên phát · di căn · tái phát cũng được bảo vệ hằng năm đến khi đáo hạn',
          'Lo lắng về chi phí điều trị chống ung thư đắt tiền ngoài danh mục bảo hiểm'
        ] },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Phí bảo hiểm cho nam 30 tuổi là 23.290 won (ví dụ phí tháng · Nae-mam 5.10.5 (내맘5.10.5) · Chi phí điều trị tích hợp ung thư (tuyến trên + trọng điểm ung thư) 100 triệu won · đóng phí 20 năm, đáo hạn 100 tuổi).',
          'Bệnh viện và hạng mục được bảo vệ khác nhau tùy sản phẩm và hình thức tham gia (tuyến trên · trọng điểm ung thư v.v.).',
          'Vui lòng kiểm tra trong điều khoản về giới hạn bảo vệ giai đoạn đầu · điều kiện giảm trừ và tiêu chuẩn chi trả thực tế.'
        ] }
      ]
    },

    surgery: {
      tag: 'Chi phí phẫu thuật', name: 'Chi phí phẫu thuật loại 1-5 (loại tăng dần)',
      msg: 'Chúng tôi đã tóm tắt bằng hình ảnh quyền lợi phẫu thuật loại 2 · 3 — những ca phẫu thuật càng phổ biến càng cần được bảo vệ vững vàng.',
      hero: { title: 'Phẫu thuật càng thường gặp,\n**loại 2 · 3 càng phải vững**', sub: 'Từ tháng 12, bệnh tật loại 2 lên đến **500 nghìn won**, loại 3 lên đến **3 triệu won**. Loại tăng dần càng phẫu thuật nhiều càng tăng, **tối đa gấp 2 lần**.' },
      blocks: [
        { type: 'stats', title: 'Phẫu thuật nay đã là chuyện thường ngày', items: [
          { n: '2,05', u: 'triệu ca', l: 'Số ca của 35 loại phẫu thuật chính trong 1 năm (2024)' },
          { n: '7,6', u: '%', l: 'Tỷ lệ phải đặt lại stent tim' }
        ] },
        { type: 'table', title: 'Từ tháng 12, hạn mức đã tăng', head: ['Quyền lợi', 'Đến tháng 11', 'Từ tháng 12'], hl: 2, rows: [
          ['Bệnh tật loại 2', '300 nghìn', '500 nghìn'],
          ['Bệnh tật loại 3', '1 triệu', '3 triệu'],
          ['Tai nạn loại 2 / loại 3', '300 nghìn / 1 triệu', '500 nghìn / 3 triệu']
        ], note: 'Hạn mức khác nhau tùy tuổi và hình thức tham gia (thông thường · giản tiện).' },
        { type: 'groups', title: 'Mỗi loại gồm những phẫu thuật như sau', sub: 'Nhiều phẫu thuật phổ biến nằm ở loại 2 · 3.', items: [
          { name: 'Loại 1', desc: 'Đục thủy tinh thể · cắt polyp đại tràng · giãn tĩnh mạch chân · trĩ · cắt amidan' },
          { name: 'Loại 2', desc: 'Cắt polyp dạ dày · u xơ tử cung · tạo hình thần kinh đĩa đệm · ruột thừa · phẫu thuật gãy xương · tán sỏi tiết niệu' },
          { name: 'Loại 3', desc: 'Cắt đĩa đệm · glôcôm · nhân tuyến giáp · cắt túi mật · đặt stent · phẫu thuật ung thư qua nội soi' },
          { name: 'Loại 4', desc: 'Phẫu thuật tràn khí màng phổi · cắt dạ dày · phẫu thuật tắc ruột · thủng ruột' },
          { name: 'Loại 5', desc: 'Ghép tạng · bắc cầu động mạch vành · phẫu thuật mở hộp sọ · phẫu thuật ung thư (mổ mở)' }
        ] },
        { type: 'table', title: 'Loại tăng dần: càng phẫu thuật càng tăng', head: ['', 'Số tiền ban đầu', 'Bảo vệ tối đa'], hl: 2, rows: [
          ['Bệnh tật loại 1', '200 nghìn', '400 nghìn'],
          ['Bệnh tật loại 2', '500 nghìn', '1 triệu'],
          ['Bệnh tật loại 3', '3 triệu', '6 triệu'],
          ['Bệnh tật loại 4', '10 triệu', '20 triệu'],
          ['Bệnh tật loại 5', '20 triệu', '40 triệu']
        ], note: 'Loại 1~3 tăng 20% sau mỗi lần phẫu thuật, loại 4~5 tăng 50%, tối đa gấp 2 lần, bảo vệ đến khi đáo hạn.' },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Các phẫu thuật thực hiện từ 2 lần trở lên trong vòng 60 ngày được tính là 1 lần.',
          'Phẫu thuật thuộc loại nào được xác nhận cuối cùng theo bảng phân loại phẫu thuật trong điều khoản.',
          'Phí bảo hiểm cho nam 20 tuổi tham gia loại 1~5 với mức 200 nghìn · 300 nghìn · 1 triệu · 10 triệu · 20 triệu won là 15.910 won (ví dụ Nae-mam 5.10.5 (내맘5.10.5) · đóng phí 30 năm, đáo hạn 90 tuổi).',
          'Khi tham gia chi phí phẫu thuật ở mức cao, có điều kiện cân đối với các quyền lợi khác, chuyên viên tư vấn sẽ cùng Quý khách điều chỉnh.',
          'Chi trả thực tế theo điều khoản hợp đồng.'
        ] },
        { type: 'src', items: ['Bảo hiểm Y tế Quốc gia Hàn Quốc (국민건강보험공단), "Niên giám thống kê phẫu thuật chính 2024"', 'Cơ quan Thẩm định và Đánh giá Bảo hiểm Y tế (건강보험심사평가원), "Định hướng thẩm định can thiệp mạch vành qua da"', 'Bảng phân loại phẫu thuật tiêu chuẩn loại 1~5'] }
      ]
    },

    thyroid: {
      tag: 'Ung thư dạng nhẹ · ung thư tuyến giáp', name: 'Hỗ trợ đóng phí khi mắc ung thư dạng nhẹ',
      msg: 'Chúng tôi đã tóm tắt bằng hình ảnh quyền lợi nhận tiền mặt hằng tháng sau khi chẩn đoán, kể cả với ung thư nhẹ như ung thư tuyến giáp.',
      hero: { title: 'Dù là ung thư nhẹ,\n**nhận tiền mặt hằng tháng từ tháng sau**', sub: 'Khi được chẩn đoán ung thư dạng nhẹ, Quý khách nhận số tiền đã định mỗi tháng **từ ngày chẩn đoán đến trước khi đáo hạn**.' },
      blocks: [
        { type: 'stats', title: 'Còn trẻ cũng khó mà yên tâm', items: [
          { n: 'Số 1', u: '', l: 'Ung thư tuyến giáp — đứng hạng 1 về số ca ung thư mới tại Hàn Quốc năm 2023' },
          { n: '35', u: '%↑', l: 'Mức tăng bệnh nhân ung thư tuyến giáp nam ở độ tuổi 20 (2020→2024)' },
          { n: '24', u: '%', l: 'Tỷ lệ mất việc sau khi chẩn đoán ung thư (nghiên cứu 433 người sống sót sau ung thư)' }
        ] },
        { type: 'steps', title: 'Nhận như sau', items: [
          { t: 'Chẩn đoán', d: 'Lần chẩn đoán đầu tiên một trong các bệnh: ung thư da khác · ung thư tuyến giáp · ung thư tại chỗ · u giáp biên, 1 lần' },
          { t: 'Chi trả hằng tháng', d: 'Mỗi tháng nhận số tiền bảo hiểm từ ngày chẩn đoán đến trước khi đáo hạn · nếu muốn có thể nhận một lần (có chiết khấu)' },
          { t: 'Người nhận', d: 'Bên mua bảo hiểm — dùng cho phí bảo hiểm · sinh hoạt phí · chi phí điều trị đều được' }
        ] },
        { type: 'sum', title: 'Ví dụ nếu chẩn đoán ung thư tuyến giáp sau 1 năm', parts: [
          { l: 'Hỗ trợ đóng phí 100 nghìn won/tháng × 228 tháng còn lại', n: '22,8', u: 'triệu' },
          { l: 'Tiền chẩn đoán ung thư tuyến giáp (trừ giai đoạn sớm)', n: '10', u: 'triệu' }
        ], total: { l: 'Tổng số tiền nhận', n: '32,8', u: 'triệu won' }, note: 'Ví dụ 40 tuổi · 100 nghìn won/tháng · đóng phí 20 năm. Thời gian và số tiền chi trả theo điều khoản và điều kiện tham gia.' },
        { type: 'table', title: 'Khác gì so với miễn đóng phí?', head: ['', 'Miễn đóng phí bảo hiểm', 'Hỗ trợ đóng phí bảo hiểm'], hl: 2, rows: [
          ['Chẩn đoán ung thư dạng nhẹ', 'Phần lớn không phải lý do miễn', 'Là lý do chi trả ○'],
          ['Điều nhận được', 'Miễn phí bảo hiểm phải đóng sau này', 'Tiền mặt hằng tháng'],
          ['Nơi sử dụng', '—', 'Tùy ý']
        ] },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Phí bảo hiểm với người 40 tuổi, tham gia 100 nghìn won/tháng: nam 1.112 won · nữ 5.782 won (ví dụ).',
          'Có thể thêm vào gói The Geonganghan 5.10.5 (The건강한 5.10.5) · Nae-Mom-daero 5.10.5 (내Mom대로 5.10.5). Hạn mức tham gia là 200 nghìn won/tháng với kỳ đóng phí từ 20 năm trở xuống.',
          'Nếu tổng tiền chẩn đoán ung thư dạng nhẹ đã tham gia, cộng gộp toàn ngành, vượt 50 triệu won thì không thể tham gia.',
          'Tiền chẩn đoán ung thư tuyến giáp (trừ giai đoạn sớm) 10 triệu won áp dụng đến 60 tuổi, triển khai đến hết tháng 12. Ung thư tuyến giáp giai đoạn sớm (thể nhú · thể nang, dưới 2cm và không di căn) không thuộc tiền chẩn đoán này.',
          'Khi phát sinh lý do miễn đóng phí, điều khoản bổ sung này kết thúc. Chi trả thực tế theo điều khoản hợp đồng.'
        ] },
        { type: 'src', items: ['Thống kê đăng ký ung thư quốc gia 2023', 'Số liệu của Cơ quan Thẩm định và Đánh giá Bảo hiểm Y tế (건강보험심사평가원) (Newsis (뉴시스) đưa tin 5/2/2026)', 'Nhóm nghiên cứu Bệnh viện Samsung Seoul (삼성서울병원), Psycho-Oncology (2021)'] }
      ]
    },

    winter: {
      tag: 'Nhà ở mùa đông', name: 'Gói an tâm rò rỉ nước · vỡ ống do đóng băng',
      msg: 'Chúng tôi đã tóm tắt dễ hiểu quyền lợi nhà ở giúp phòng ngừa vỡ ống nồi hơi do đóng băng · rò rỉ nước mùa đông.',
      hero: { title: 'Vỡ ống nồi hơi · rò rỉ nước:\n**chuẩn bị với 10 nghìn won/tháng**', sub: 'Từ chi phí sửa sàn · giấy dán tường đến **chi phí chỗ ở trong thời gian sửa chữa**, cả bồi thường cho nhà tầng dưới, chuẩn bị một lần.' },
      blocks: [
        { type: 'steps', title: 'Nếu mùa đông xảy ra chuyện như sau', items: [
          { t: 'Ống nồi hơi bị đóng băng và vỡ', d: 'Khi nước rò rỉ phải thay sàn · giấy dán tường · thảm → Thiệt hại rò rỉ hệ thống cấp thoát nước' },
          { t: 'Không thể ở nhà vì sửa chữa', d: 'Chi phí chỗ ở · ăn uống trong thời gian sửa chữa → Chi phí lưu trú tạm thời (250 nghìn won/ngày)' },
          { t: 'Nước nhà mình chảy xuống nhà tầng dưới', d: 'Khi phải bồi thường thiệt hại gây ra cho người khác → Trách nhiệm bồi thường trong sinh hoạt hằng ngày' }
        ] },
        { type: 'table', title: 'Quyền lợi chính trong nháy mắt', head: ['Quyền lợi', 'Số tiền bảo hiểm'], hl: 1, rows: [
          ['Thiệt hại rò rỉ hệ thống cấp thoát nước (nhà ở)', '10 triệu'],
          ['Chi phí lưu trú tạm thời do rò rỉ cấp thoát nước', '250 nghìn/ngày'],
          ['Trách nhiệm bồi thường trong sinh hoạt hằng ngày', '100 triệu'],
          ['Thiệt hại do hỏa hoạn (công trình + đồ dùng gia đình)', '250 triệu'],
          ['Trách nhiệm bồi thường do hỏa hoạn / tiền phạt', '2 tỷ / 20 triệu'],
          ['Thiệt hại do gió bão · lũ lụt · rò rỉ hệ thống phun nước chữa cháy', '200 triệu · 250 triệu']
        ], note: 'Ví dụ gói cho căn hộ chung cư (công trình đặc biệt) 40 pyeong (khoảng 132 m²).' },
        { type: 'quote', text: 'Nam nữ từ 15~70 tuổi đều có thể bắt đầu với **10 nghìn won mỗi tháng**.' },
        { type: 'notes', title: 'Điều cần lưu ý', items: [
          'Ví dụ theo mức tối thiểu của hợp đồng cơ bản · đóng phí 20 năm, đáo hạn sau 20 năm. Phí và số tiền bảo hiểm thay đổi theo diện tích · loại nhà.',
          'Vui lòng kiểm tra kỹ điều kiện chi trả như mức tự chịu, các thiệt hại không được bồi thường trong điều khoản hợp đồng.',
          'Những quyền lợi trùng với bảo hiểm khác đã tham gia có thể được chia nhau chi trả.'
        ] }
      ]
    }
  }
};
