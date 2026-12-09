/* 돈되는 정보 쇼츠 장면 대본 — 베트남어 (shorts.money.js 의 SY_SHORTS 와 같은 장면·같은 순서) */
window.SY_SHORTS_I18N = window.SY_SHORTS_I18N || {};
window.SY_SHORTS_I18N.vi = {
 "pension": {
  "hook": {
   "tag": "Hưu trí · IRP",
   "pre": "Nộp đến hết 31/12\nđược hoàn thuế",
   "lead": "Tối đa",
   "num": "1.485.000",
   "unit": "won",
   "cap": "Nộp **9.000.000 won**, khấu trừ 16,5%",
   "foot": "Tổng lương không quá 55.000.000 won · tiền nộp năm 2026"
  },
  "scenes": [
   {
    "t": "count",
    "cap": "Nộp bao nhiêu\n**hoàn bấy nhiêu**",
    "items": [
     {
      "n": "495.000",
      "u": "won",
      "l": "Chỉ nộp tiết kiệm hưu trí 3.000.000 won"
     },
     {
      "n": "990.000",
      "u": "won",
      "l": "Tiết kiệm hưu trí 6.000.000 won (đủ hạn mức)"
     },
     {
      "n": "1.485.000",
      "u": "won",
      "l": "Hưu trí 6.000.000 + IRP 3.000.000 won"
     }
    ]
   },
   {
    "t": "vs",
    "cap": "Cùng 9.000.000 won,\n**tùy thu nhập**",
    "badge": "Khấu trừ 16,5%",
    "low": true,
    "L": {
     "l": "Tổng lương trên\n55.000.000 won: 13,2%",
     "n": "1,188",
     "u": "triệu"
    },
    "R": {
     "l": "Tổng lương đến\n55.000.000 won: 16,5%",
     "n": "1,485",
     "u": "triệu"
    },
    "note": "Khi chỉ có thu nhập từ lương. Trường hợp khác xét thu nhập tổng hợp 45.000.000 won · đã gồm thuế thu nhập địa phương."
   },
   {
    "t": "checks",
    "cap": "Để không bỏ lỡ\n**chỉ cần nhớ**",
    "items": [
     "Chỉ tiền nộp đến hết 31/12 được tính năm nay",
     "Hưu trí đến 6.000.000 won, thêm IRP đến 9.000.000 won",
     "Được hoàn trong phạm vi số thuế phải nộp"
    ]
   }
  ]
 },
 "cartax": {
  "hook": {
   "tag": "Thuế xe cả năm",
   "pre": "Đóng thuế xe\ncả năm vào tháng 1",
   "lead": "Giảm khoảng",
   "num": "4,6",
   "unit": "%",
   "cap": "Đóng **cả năm** một lần thì nộp ít hơn",
   "foot": "Theo mức năm 2026 · xe đứng tên mình"
  },
  "scenes": [
   {
    "t": "count",
    "cap": "Theo thuế xe 1 năm\n**tiết kiệm khoảng**",
    "items": [
     {
      "n": "14.000",
      "u": "won",
      "l": "Thuế xe 1 năm 300.000 won"
     },
     {
      "n": "23.000",
      "u": "won",
      "l": "Thuế xe 1 năm 500.000 won"
     },
     {
      "n": "37.000",
      "u": "won",
      "l": "Thuế xe 1 năm 800.000 won"
     }
    ]
   },
   {
    "t": "steps",
    "cap": "Tháng 1\n**đóng như sau**",
    "items": [
     {
      "t": "**16/1 ~ 31/1**",
      "d": "Thời gian đóng cả năm theo nguyên tắc"
     },
     {
      "t": "Wetax (Seoul: ETAX)",
      "d": "Nộp ở mục 'đăng ký đóng thuế xe cả năm'"
     },
     {
      "t": "Giấy báo thuế, phòng thuế",
      "d": "Giấy báo tháng 1 hoặc phòng thuế địa phương"
     }
    ]
   },
   {
    "t": "checks",
    "cap": "Để không bỏ lỡ\n**chỉ cần nhớ**",
    "items": [
     "Phải đóng lại mỗi năm",
     "Bán xe vẫn được hoàn thuế phần còn lại",
     "Đóng vào tháng 3·6·9 được giảm ít hơn"
    ]
   }
  ]
 },
 "cheongyak": {
  "hook": {
   "tag": "Tài khoản mua nhà",
   "pre": "Tiền nộp tài khoản mua nhà\nđược trừ khỏi thu nhập",
   "lead": "Tối đa",
   "num": "1.200.000",
   "unit": "won",
   "cap": "Nộp **3.000.000 won**, giảm trừ 40%",
   "foot": "Chủ hộ không có nhà · tổng lương đến 70.000.000 won"
  },
  "scenes": [
   {
    "t": "count",
    "cap": "Theo tiền nộp mỗi tháng\n**số tiền giảm trừ**",
    "items": [
     {
      "n": "480.000",
      "u": "won",
      "l": "100.000 won/tháng (1.200.000 won/năm)"
     },
     {
      "n": "960.000",
      "u": "won",
      "l": "200.000 won/tháng (2.400.000 won/năm)"
     },
     {
      "n": "1.200.000",
      "u": "won",
      "l": "250.000 won/tháng (3.000.000 won/năm)"
     }
    ]
   },
   {
    "t": "points",
    "cap": "Những người này\n**có thể được nhận**",
    "items": [
     {
      "t": "**Chủ hộ không có nhà**",
      "d": "Cả năm nay không có nhà, tính cả vợ/chồng"
     },
     {
      "t": "Tổng lương **đến 70.000.000 won**",
      "d": "Chỉ dành cho người lao động"
     },
     {
      "t": "Giảm thuế **khoảng 80.000~200.000 won**",
      "d": "Khi nộp 3.000.000 won, tùy thuế suất"
     }
    ]
   },
   {
    "t": "checks",
    "cap": "Để không bỏ lỡ\n**chỉ cần nhớ**",
    "items": [
     "Tiền nộp đến 31/12 được tính năm nay",
     "Nộp giấy xác nhận không có nhà cho ngân hàng",
     "Phần nộp trên 3.000.000 won không được tính"
    ]
   }
  ]
 },
 "energy": {
  "hook": {
   "tag": "Phiếu năng lượng",
   "pre": "Chi phí sưởi ấm, làm mát\nhỗ trợ qua thẻ",
   "lead": "Tối đa 1 năm",
   "num": "701.300",
   "unit": "won",
   "cap": "**Hộ từ 4 người trở lên**, tính 1 năm",
   "foot": "Hộ nhận trợ cấp sinh hoạt cơ bản · đăng ký đến 31/12"
  },
  "scenes": [
   {
    "t": "count",
    "cap": "Gia đình càng đông\n**nhận càng nhiều**",
    "items": [
     {
      "n": "295.200",
      "u": "won",
      "l": "Hộ 1 người, 1 năm"
     },
     {
      "n": "407.500",
      "u": "won",
      "l": "Hộ 2 người, 1 năm"
     },
     {
      "n": "701.300",
      "u": "won",
      "l": "Hộ từ 4 người, 1 năm"
     }
    ]
   },
   {
    "t": "price",
    "cap": "Sưởi bằng dầu hỏa, LPG\n**dự kiến hỗ trợ thêm**",
    "pre": "Hộ nhận trợ cấp dùng dầu hỏa, LPG",
    "n": "147.000",
    "u": "won",
    "sub": "Dự kiến cấp qua Thẻ Hạnh phúc Quốc dân từ 09/12"
   },
   {
    "t": "checks",
    "cap": "Những ai\n**nên kiểm tra**",
    "items": [
     "Đăng ký đến 31/12 tại trung tâm hành chính, Bokjiro",
     "Cần cả trợ cấp lẫn điều kiện thành viên hộ",
     "Phần mùa đông dùng đến 31/05/2027"
    ]
   }
  ]
 },
 "gohyang": {
  "hook": {
   "tag": "Gohyang Sarang",
   "pre": "Quyên góp đến hết 31/12\nđược hoàn thuế",
   "lead": "Tối đa",
   "num": "100.000",
   "unit": "won",
   "cap": "Quyên góp **100.000 won**, khấu trừ toàn bộ",
   "foot": "Khi đủ số thuế phải nộp · quyên góp năm 2026"
  },
  "scenes": [
   {
    "t": "count",
    "cap": "Theo số tiền quyên góp\n**số tiền được khấu trừ**",
    "items": [
     {
      "n": "100.000",
      "u": "won",
      "l": "Quyên góp 100.000 won"
     },
     {
      "n": "144.000",
      "u": "won",
      "l": "Quyên góp 200.000 won"
     },
     {
      "n": "276.000",
      "u": "won",
      "l": "Quyên góp 1.000.000 won (địa phương thông thường)"
     }
    ]
   },
   {
    "t": "points",
    "cap": "Được khấu trừ thuế\n**lại còn nhận quà**",
    "items": [
     {
      "t": "Quà **đến 30%**",
      "d": "100.000 won thì quà tối đa 30.000 won"
     },
     {
      "t": "**Trừ nơi cư trú** của bạn",
      "d": "Trừ quận/huyện, tỉnh/thành nơi đăng ký cư trú"
     },
     {
      "t": "Gohyang Sarang e-eum · Nonghyup",
      "d": "Quyên góp trên web, app hoặc quầy Nonghyup"
     }
    ]
   },
   {
    "t": "checks",
    "cap": "Để không bỏ lỡ\n**chỉ cần nhớ**",
    "items": [
     "Chỉ khoản quyên góp đến 31/12 được tính năm nay",
     "Phần trên 100.000 won chỉ được khấu trừ một phần",
     "Được hoàn trong phạm vi số thuế phải nộp"
    ]
   }
  ]
 },
 "hidden": {
  "hook": {
   "tag": "Tìm tiền bị quên",
   "pre": "Tiền của bạn bị bỏ quên\ntìm bằng điện thoại",
   "lead": "Nơi tra cứu",
   "num": "4",
   "unit": "nơi",
   "cap": "**Tra cứu miễn phí** sau khi xác minh danh tính",
   "foot": "Tiền hoàn thuế quốc gia có thể mất sau 5 năm"
  },
  "scenes": [
   {
    "t": "points",
    "cap": "Những khoản tiền\n**có thể đang nằm quên**",
    "items": [
     {
      "t": "**Tài khoản**, tiền gửi không hoạt động",
      "d": "Account Info · dịch vụ tìm tiền gửi không hoạt động"
     },
     {
      "t": "Tiền **hoàn thuế**",
      "d": "Thuế quốc gia: Hometax, thuế địa phương: Wetax"
     },
     {
      "t": "**Điểm thẻ**",
      "d": "Tra cứu tổng hợp rồi đổi tiền mặt vào tài khoản"
     },
     {
      "t": "Tiền hoàn **cước điện thoại**",
      "d": "Thuê bao đã hủy: Smart Choice"
     }
    ]
   },
   {
    "t": "price",
    "cap": "Để lâu\n**có thể mất**",
    "pre": "Tiền hoàn thuế quốc gia, nếu không nhận",
    "n": "5",
    "u": "năm",
    "sub": "trôi qua thì có thể mất quyền nhận"
   },
   {
    "t": "checks",
    "cap": "Để tìm an toàn\n**chỉ cần nhớ**",
    "items": [
     "Mọi tra cứu đều miễn phí",
     "Không bấm link trong tin nhắn",
     "Giữ bí mật mã xác thực, mật khẩu"
    ]
   }
  ]
 },
 "isa": {
  "hook": {
   "tag": "ISA",
   "pre": "Giữ 3 năm, lợi nhuận\nkhông mất thuế",
   "lead": "Loại thông thường",
   "num": "2.000.000",
   "unit": "won",
   "cap": "**Loại cho người thu nhập thấp** đến 4.000.000 won",
   "foot": "Theo lợi nhuận ròng chịu thuế · tính đến 11/2026"
  },
  "scenes": [
   {
    "t": "vs",
    "cap": "Hạn mức miễn thuế\n**khác theo loại**",
    "badge": "ISA thu nhập thấp",
    "low": true,
    "L": {
     "l": "ISA thông thường\nhạn mức miễn thuế",
     "n": "2",
     "u": "triệu won"
    },
    "R": {
     "l": "ISA thu nhập thấp\nhạn mức miễn thuế",
     "n": "4",
     "u": "triệu won"
    },
    "note": "Loại thu nhập thấp có điều kiện như tổng lương năm trước đến 50.000.000 won. Người cư trú tại Hàn Quốc từ đủ 19 tuổi có thể đăng ký."
   },
   {
    "t": "count",
    "cap": "Lợi nhuận vượt mức\n**cũng ít thuế hơn**",
    "items": [
     {
      "n": "15,4",
      "u": "%",
      "l": "Thuế tài khoản thông thường"
     },
     {
      "n": "9,9",
      "u": "%",
      "l": "Phần vượt mức miễn thuế của ISA"
     }
    ]
   },
   {
    "t": "checks",
    "cap": "Trước khi đăng ký\n**chỉ cần nhớ**",
    "items": [
     "Giữ 3 năm từ ngày đăng ký mới có ưu đãi",
     "Mỗi năm 20.000.000 won, tổng 100.000.000 won",
     "Sản phẩm đầu tư có thể lỗ vốn gốc"
    ]
   }
  ]
 },
 "jeonse": {
  "hook": {
   "tag": "Vay jeonse",
   "pre": "Vay jeonse của người có 1 nhà\nthay đổi từ tháng 1",
   "lead": "Tỷ lệ bảo lãnh",
   "num": "70",
   "unit": "%",
   "cap": "Ở **vùng thủ đô · khu vực bị quản lý**",
   "foot": "Áp dụng từ 1/1/2027 · người có 1 căn nhà"
  },
  "scenes": [
   {
    "t": "vs",
    "cap": "Tỷ lệ bảo lãnh\n**khác theo khu vực**",
    "badge": "Khu vực khác",
    "low": true,
    "L": {
     "l": "Vùng thủ đô ·\nkhu vực bị quản lý",
     "n": "70",
     "u": "%"
    },
    "R": {
     "l": "Các\nkhu vực khác",
     "n": "80",
     "u": "%"
    },
    "note": "Tỷ lệ bảo lãnh giảm thì hạn mức hoặc lãi suất có thể thay đổi."
   },
   {
    "t": "points",
    "cap": "Còn thay đổi\n**thêm hai điểm**",
    "items": [
     {
      "t": "Có 1 nhà **cho thuê, không ở**",
      "d": "Căn hộ vùng thủ đô, khu vực bị quản lý: hạn chế vay mới, gia hạn"
     },
     {
      "t": "**Cách tính thu nhập** DSR",
      "d": "Tăng trên 20%: trung bình 2 năm, trên 30%: 3 năm"
     }
    ]
   },
   {
    "t": "checks",
    "cap": "Trước khi áp dụng\n**kiểm tra ba điều**",
    "items": [
     "Ngày đáo hạn khoản vay jeonse",
     "Số nhà đang có (cả hai vợ chồng)",
     "Hỏi ngân hàng hạn mức năm sau"
    ]
   }
  ]
 },
 "prepay": {
  "hook": {
   "tag": "Vay Didimdol",
   "pre": "Trả trước đến hết 31/12,\nphí trả nợ trước hạn",
   "lead": "",
   "num": "0",
   "unit": "won",
   "cap": "**Trả một phần** cũng vậy",
   "foot": "Trong 3 năm sau khi vay · khoản trả đến 31/12/2026"
  },
  "scenes": [
   {
    "t": "count",
    "cap": "Phí thường phải trả,\n**đến cuối năm là 0 won**",
    "items": [
     {
      "n": "250.000",
      "u": "won",
      "l": "Vay 6 tháng · trả 50 triệu won"
     },
     {
      "n": "120.000",
      "u": "won",
      "l": "Vay 1 năm · trả 30 triệu won"
     },
     {
      "n": "0",
      "u": "won",
      "l": "Nếu trả đến hết 31/12"
     }
    ],
    "note": "Ví dụ ước tính với giả định mức phí 0,6%."
   },
   {
    "t": "points",
    "cap": "Khoản vay của tôi\n**có được áp dụng?**",
    "items": [
     {
      "t": "**5 sản phẩm dòng Didimdol**",
      "d": "Gồm trẻ sơ sinh, vợ chồng mới cưới, thanh niên, New Home"
     },
     {
      "t": "**Trong 3 năm sau khi vay**",
      "d": "Sau 3 năm vốn đã không có phí"
     },
     {
      "t": "**Vay jeonse Beotimmok**",
      "d": "Vốn không có phí trả nợ trước hạn"
     },
     {
      "t": "**Vay thế chấp ngân hàng thì khác**",
      "d": "Bogeumjari… theo quy định của ngân hàng"
     }
    ]
   },
   {
    "t": "checks",
    "cap": "Trước khi trả\n**chỉ cần nhớ**",
    "items": [
     "Đăng ký trả tại ngân hàng đã vay",
     "Hỏi trước giờ xử lý ngày 31/12",
     "Giữ lại tiền dự phòng rồi mới trả"
    ]
   }
  ]
 },
 "rent": {
  "hook": {
   "tag": "Trừ thuế tiền thuê",
   "pre": "Từ tiền thuê nhà đã trả\nđược hoàn thuế",
   "lead": "Tối đa",
   "num": "1.700.000",
   "unit": "won",
   "cap": "Tiền thuê **10.000.000 won** × 17%",
   "foot": "Chủ hộ không có nhà · tổng lương đến 80.000.000 won"
  },
  "scenes": [
   {
    "t": "count",
    "cap": "Theo tiền thuê\n**nhận lại bao nhiêu**",
    "items": [
     {
      "n": "1.020.000",
      "u": "won",
      "l": "500.000 won/tháng (6.000.000 won/năm)"
     },
     {
      "n": "1.428.000",
      "u": "won",
      "l": "700.000 won/tháng (8.400.000 won/năm)"
     },
     {
      "n": "1.700.000",
      "u": "won",
      "l": "900.000 won/tháng (tính đến 10.000.000 won)"
     }
    ]
   },
   {
    "t": "vs",
    "cap": "Cùng tiền thuê,\n**tùy tổng lương**",
    "badge": "Khấu trừ 17%",
    "low": true,
    "L": {
     "l": "Tổng lương trên\n55.000.000 won: 15%",
     "n": "1,5",
     "u": "triệu won"
    },
    "R": {
     "l": "Tổng lương đến\n55.000.000 won: 17%",
     "n": "1,7",
     "u": "triệu won"
    },
    "note": "Mức tối đa khi trả tiền thuê cả năm và đủ số thuế phải nộp."
   },
   {
    "t": "checks",
    "cap": "Trước cuối năm\n**chuẩn bị những điều này**",
    "items": [
     "Đăng ký chuyển đến theo địa chỉ hợp đồng",
     "Trả tiền thuê bằng chuyển khoản",
     "Lỡ rồi vẫn điều chỉnh được trong 5 năm"
    ]
   }
  ]
 },
 "telecom": {
  "hook": {
   "tag": "Giảm cước điện thoại",
   "pre": "Người cao tuổi nhận trợ cấp\nhưu trí cơ bản: cước điện thoại",
   "lead": "Giảm tối đa",
   "num": "50",
   "unit": "%",
   "cap": "Tối đa **12.100 won** mỗi tháng",
   "foot": "Tối đa 145.200 won/năm · phải đăng ký mới áp dụng"
  },
  "scenes": [
   {
    "t": "count",
    "cap": "Theo cước mỗi tháng\n**giảm được bao nhiêu**",
    "items": [
     {
      "n": "10.000",
      "u": "won",
      "l": "Khi cước tháng 20.000 won"
     },
     {
      "n": "120.000",
      "u": "won",
      "l": "Cước tháng 20.000 won, trong 1 năm"
     },
     {
      "n": "12.100",
      "u": "won",
      "l": "Khi cước tháng 30.000 won"
     }
    ]
   },
   {
    "t": "steps",
    "cap": "Đăng ký\n**chọn một cách**",
    "items": [
     {
      "t": "Gọi **1523**",
      "d": "Gọi bằng chính điện thoại được giảm"
     },
     {
      "t": "Bokjiro · Chính phủ 24",
      "d": "Tìm 'giảm cước viễn thông', chỉ cho bản thân"
     },
     {
      "t": "Trung tâm hành chính · cửa hàng",
      "d": "Mang theo giấy tờ tùy thân"
     }
    ]
   },
   {
    "t": "checks",
    "cap": "Cần biết\n**phải đăng ký mới được**",
    "items": [
     "Không tự động áp dụng",
     "Chỉ 1 thuê bao đứng tên mình",
     "Không áp dụng cho nhà mạng giá rẻ"
    ]
   }
  ]
 },
 "voucher": {
  "hook": {
   "tag": "Voucher kinh doanh",
   "pre": "Qua 31/12 là mất\nvoucher này",
   "lead": "Tối đa",
   "num": "250.000",
   "unit": "won",
   "cap": "**Mỗi cơ sở** · không dùng sẽ bị thu hồi",
   "foot": "Hộ kinh doanh nhỏ doanh thu năm 2025 dưới 104.000.000 won"
  },
  "scenes": [
   {
    "t": "points",
    "cap": "Dùng cho chi phí\n**cố định hằng tháng**",
    "items": [
     {
      "t": "**Điện, gas, nước**",
      "d": "Tiền điện, gas đô thị · LPG, cấp thoát nước"
     },
     {
      "t": "**Phí 4 loại bảo hiểm**",
      "d": "Của chủ cửa hàng và nhân viên"
     },
     {
      "t": "**Nhiên liệu, phí tương hỗ hỏa hoạn**",
      "d": "Nhiên liệu xe, phí tương hỗ hỏa hoạn chợ truyền thống"
     }
    ],
    "note": "Không dùng cho cước viễn thông, tiền thuê mặt bằng."
   },
   {
    "t": "steps",
    "cap": "Nếu chưa nhận\n**làm như sau**",
    "items": [
     {
      "t": "Đăng ký trên trang web",
      "d": "Đến 18 giờ ngày 18/12 (thứ Sáu) (dự kiến)"
     },
     {
      "t": "Chọn công ty thẻ",
      "d": "Xác nhận đối tượng xong thì không đổi được"
     },
     {
      "t": "Thanh toán bằng thẻ đó",
      "d": "Tự động trừ cho 9 khoản quy định"
     }
    ]
   },
   {
    "t": "checks",
    "cap": "Nếu đã nhận\n**chỉ cần nhớ**",
    "items": [
     "Chỉ tính khoản dùng đến 31/12",
     "Đổi thẻ trả tự động sang thẻ voucher",
     "Xem số dư trên app, web công ty thẻ"
    ]
   }
  ]
 },
 "yellow": {
  "hook": {
   "tag": "Quỹ Ô Vàng",
   "pre": "Khoản đóng đến 31/12\nđược khấu trừ năm nay",
   "lead": "Tối đa",
   "num": "6.000.000",
   "unit": "won",
   "cap": "**Hạn mức khấu trừ thu nhập mỗi năm**",
   "foot": "Thu nhập kinh doanh đến 40 triệu won · dành cho chủ kinh doanh"
  },
  "scenes": [
   {
    "t": "points",
    "cap": "Theo thu nhập kinh doanh\n**hạn mức khác nhau**",
    "items": [
     {
      "t": "**6 triệu won**",
      "d": "Từ 40 triệu won trở xuống"
     },
     {
      "t": "**5 triệu won**",
      "d": "Trên 40 đến 60 triệu won"
     },
     {
      "t": "**4 triệu won**",
      "d": "Trên 60 đến 100 triệu won"
     },
     {
      "t": "**2 triệu won**",
      "d": "Trên 100 triệu won"
     }
    ]
   },
   {
    "t": "count",
    "cap": "Thuế giảm được,\n**ví dụ như sau**",
    "items": [
     {
      "n": "990.000",
      "u": "won",
      "l": "Thu nhập 30 triệu · đóng 6 triệu won"
     },
     {
      "n": "1.060.000",
      "u": "won",
      "l": "Thu nhập 70 triệu · đóng 4 triệu won"
     },
     {
      "n": "770.000",
      "u": "won",
      "l": "Thu nhập 120 triệu · đóng 2 triệu won"
     }
    ],
    "note": "Ví dụ ước tính, giả định thuế suất 16,5% · 26,4% · 38,5% theo thu nhập kinh doanh và khoản đóng."
   },
   {
    "t": "checks",
    "cap": "Trước khi đóng\n**chỉ cần nhớ**",
    "items": [
     "Khoản đóng đến 31/12 được khấu trừ năm nay",
     "Hủy giữa chừng có thể thiệt nhiều",
     "Trước hết xem có đóng lâu dài được không"
    ]
   }
  ]
 },
 "nuri": {
  "hook": {
   "tag": "Thẻ Munhwa Nuri",
   "pre": "Qua 31/12 là\ntiền hỗ trợ bị trả về",
   "lead": "Mỗi người/năm",
   "num": "150.000",
   "unit": "won",
   "cap": "Đến **23:59 ngày 31/12**",
   "foot": "Từ 6 tuổi, nhận trợ cấp sinh hoạt cơ bản, cận nghèo · một số độ tuổi thêm 10.000 won"
  },
  "scenes": [
   {
    "t": "count",
    "cap": "Cùng số dư,\n**tùy lúc dùng**",
    "items": [
     {
      "n": "50.000",
      "u": "won trả về",
      "l": "Để nguyên 50.000 won còn lại"
     },
     {
      "n": "3~5",
      "u": "ngày sau hoàn",
      "l": "Thanh toán 24/12 → hủy 29/12"
     },
     {
      "n": "0",
      "u": "won trả về",
      "l": "Dùng trước 23:59 ngày 31/12"
     }
    ],
    "note": "Hoàn lại sau khi sang năm mới thì số đó cũng bị trả về (ví dụ hướng dẫn chính thức)."
   },
   {
    "t": "points",
    "cap": "Ở cửa hàng liên kết\n**dùng cho những việc này**",
    "items": [
     {
      "t": "**Văn hóa**",
      "d": "Sách, phim, biểu diễn, triển lãm, đĩa nhạc"
     },
     {
      "t": "**Du lịch**",
      "d": "Tàu hỏa, xe buýt cao tốc, liên tỉnh, lưu trú, điểm du lịch"
     },
     {
      "t": "**Thể thao**",
      "d": "Xem thi đấu, dụng cụ thể thao, bơi, gym…"
     }
    ],
    "note": "Không dùng cho thực phẩm, nhà hàng, cà phê, quần áo, giày dép…"
   },
   {
    "t": "checks",
    "cap": "Trước 31/12\n**kiểm tra những điều này**",
    "items": [
     "Số dư: web, app, 1544-3412",
     "Cẩn thận khi hủy thanh toán tháng 12",
     "Tiền tự nạp được hoàn hoặc chuyển năm sau"
    ]
   }
  ]
 },
 "withhold": {
  "hook": {
   "tag": "Thuế nguồn nửa năm",
   "pre": "Khai thuế tại nguồn hằng tháng,\nnếu được phê duyệt",
   "lead": "Mỗi năm",
   "num": "2",
   "unit": "lần",
   "cap": "Đăng ký đến **31/12**, áp dụng từ phần tháng 1/2027",
   "foot": "Lao động thường xuyên năm trước đến 20 người · trừ tài chính, bảo hiểm"
  },
  "scenes": [
   {
    "t": "vs",
    "cap": "Cửa hàng 3 nhân viên,\n**số lần khai 1 năm**",
    "badge": "Thuế không đổi",
    "low": true,
    "L": {
     "l": "Như hiện nay\nkhai, nộp hằng tháng",
     "n": "12",
     "u": "lần"
    },
    "R": {
     "l": "Được phê duyệt\nnộp theo nửa năm",
     "n": "2",
     "u": "lần"
    },
    "note": "Phần tháng 1~6 nộp đến 10/7, phần tháng 7~12 đến 10/1 năm sau (cuối tuần thì sang ngày làm việc kế tiếp)."
   },
   {
    "t": "steps",
    "cap": "Trên Hometax\n**đăng ký như sau**",
    "items": [
     {
      "t": "Đăng ký **01/12~31/12**",
      "d": "'Đăng ký phê duyệt nộp thuế tại nguồn theo nửa năm'"
     },
     {
      "t": "Xem thông báo phê duyệt",
      "d": "Đến 01/02/2027 (thứ Hai) · nhớ xem kết quả"
     },
     {
      "t": "Khai lần đầu đến 12/07 (thứ Hai)",
      "d": "Phần tháng 1~6/2027 một lần"
     }
    ]
   },
   {
    "t": "checks",
    "cap": "Trước khi đăng ký\n**chỉ cần nhớ**",
    "items": [
     "Thuế không giảm đi",
     "Phần trả tháng 12 vẫn nộp đến 11/1 như hằng tháng",
     "Để riêng tiền thuế đã khấu trừ mỗi tháng"
    ]
   }
  ]
 },
 "kamco": {
  "hook": {
   "tag": "Quỹ mua nợ KAMCO",
   "pre": "Bị đòi nợ quá hạn,\ncon đường để thở và bắt đầu lại",
   "lead": "Đăng ký đến cuối tháng",
   "num": "12",
   "unit": "/2026",
   "cap": "Nợ cá nhân không bảo đảm **quá hạn từ 2/2020**",
   "foot": "Quỹ mua lại nợ quá hạn cá nhân KAMCO · đến cuối tháng 12/2026"
  },
  "scenes": [
   {
    "t": "count",
    "cap": "Bớt áp lực đòi nợ,\n**định lại cách trả**",
    "items": [
     {
      "n": "10",
      "u": "năm",
      "l": "Tối đa · trả góp theo hoàn cảnh"
     },
     {
      "n": "60",
      "u": "%",
      "l": "Tối đa · giảm nợ khi rất khó khăn"
     }
    ],
    "note": "Khi được mua lại: miễn lãi phạt quá hạn, tạm hoãn đòi nợ chủ động. Điều kiện thực tế do tư vấn với KAMCO theo thu nhập, khả năng trả nợ."
   },
   {
    "t": "steps",
    "cap": "Nếu tự đăng ký\n**thường theo thứ tự này**",
    "items": [
     {
      "t": "Tư vấn ☎ **1375**",
      "d": "Điều chỉnh nợ ở Ủy ban Phục hồi Tín dụng trước"
     },
     {
      "t": "Đăng ký bán nợ cho KAMCO",
      "d": "Khi không được điều chỉnh nợ · OnCredit"
     },
     {
      "t": "Tư vấn kế hoạch trả nợ",
      "d": "Cùng KAMCO, theo thu nhập, khả năng trả"
     }
    ]
   },
   {
    "t": "checks",
    "cap": "Ai cũng có thể gặp phải\n**chỉ cần nhớ**",
    "items": [
     "Đăng ký đến cuối tháng 12/2026",
     "Hỏi KAMCO ☎1588-3570",
     "Cẩn thận ai đòi bạn trả tiền trước"
    ]
   }
  ]
 },
 "saechul": {
  "hook": {
   "tag": "Quỹ Khởi đầu mới",
   "pre": "Gánh nặng vay của chủ kinh doanh,\nthời gian chia trả",
   "lead": "Dài nhất",
   "num": "20",
   "unit": "năm",
   "cap": "**Sau thẩm định**, điều chỉnh điều kiện trả nợ",
   "foot": "Vay tín chấp thường 10 năm · đăng ký đến tháng 12/2026"
  },
  "scenes": [
   {
    "t": "points",
    "cap": "Tùy tình trạng quá hạn\n**mức hỗ trợ khác nhau**",
    "items": [
     {
      "t": "Quá hạn **10~89 ngày**, đóng cửa…",
      "d": "Gốc giữ nguyên, điều chỉnh lãi suất, thời hạn"
     },
     {
      "t": "Quá hạn **từ 3 tháng**",
      "d": "Sau thẩm định, điều chỉnh gốc tối đa 80%"
     },
     {
      "t": "Thu nhập thấp, nhóm dễ bị tổn thương",
      "d": "Tùy điều kiện, điều chỉnh gốc tối đa 90%"
     }
    ],
    "note": "Tùy kết quả thẩm định tài sản, khả năng trả nợ, có thể không được giảm."
   },
   {
    "t": "steps",
    "cap": "Trực tuyến hoặc tại quầy\n**đăng ký như sau**",
    "items": [
     {
      "t": "Xác minh tại **새출발기금.kr**",
      "d": "Tra cứu có thuộc diện không"
     },
     {
      "t": "Quá hạn **từ 3 tháng**",
      "d": "Vay tín chấp, bảo lãnh → 새출발기금.kr · quầy KAMCO"
     },
     {
      "t": "Nguy cơ quá hạn · vay thế chấp",
      "d": "Nộp tại Ủy ban Phục hồi Tín dụng"
     }
    ]
   },
   {
    "t": "checks",
    "cap": "Trước khi đăng ký\n**chỉ cần nhớ**",
    "items": [
     "Không phải vay mới · không mất phí",
     "Hỏi tổng đài 1660-1378",
     "Không bấm link tin nhắn mạo danh"
    ]
   }
  ]
 },
 "hire": {
  "hook": {
   "tag": "Trợ cấp tuyển thanh niên",
   "pre": "Tuyển thanh niên làm chính thức,\nmỗi người 1 năm",
   "lead": "Tối đa",
   "num": "7.200.000",
   "unit": "won",
   "cap": "Đăng ký tham gia **trong 3 tháng sau khi tuyển**",
   "foot": "DN vừa và nhỏ từ 5 người… · chương trình 2026: tuyển đến 31/12"
  },
  "scenes": [
   {
    "t": "count",
    "cap": "Nếu tuyển ngày 23/02,\n**đăng ký từng đợt**",
    "items": [
     {
      "n": "3.600.000",
      "u": "won",
      "l": "Đợt 1: tối đa 6 tháng · hạn 31/10"
     },
     {
      "n": "1.800.000",
      "u": "won",
      "l": "Đợt 2: tối đa 3 tháng · hạn 31/01 năm sau"
     },
     {
      "n": "1.800.000",
      "u": "won",
      "l": "Đợt 3: tối đa 3 tháng · hạn 30/04 năm sau"
     }
    ],
    "note": "Theo mức tối đa 600.000 won/tháng. Quá hạn từng đợt có thể không được hỗ trợ."
   },
   {
    "t": "points",
    "cap": "Doanh nghiệp và thanh niên\n**đều phải đáp ứng**",
    "items": [
     {
      "t": "DN vừa và nhỏ **từ 5 người**…",
      "d": "Số người có bảo hiểm việc làm, bình quân 1 năm"
     },
     {
      "t": "Chính thức, **15~34 tuổi**",
      "d": "Từ 28 giờ/tuần · có bảo hiểm việc làm"
     },
     {
      "t": "Tuyển dụng **từ 6 tháng**",
      "d": "Nghỉ trước 6 tháng thì không có trợ cấp"
     }
    ]
   },
   {
    "t": "checks",
    "cap": "Để không bỏ lỡ\n**chỉ cần nhớ ngày**",
    "items": [
     "Đăng ký tham gia trong 3 tháng từ ngày tuyển",
     "Mỗi đợt đăng ký trong 2 tháng",
     "Đăng ký trên Work24 · hỏi 1350"
    ]
   }
  ]
 },
 "youthtax": {
  "hook": {
   "tag": "Giảm thuế thanh niên",
   "pre": "Thanh niên làm ở DN vừa và nhỏ:\nthuế thu nhập từ lương",
   "lead": "Trong 5 năm, giảm",
   "num": "90",
   "unit": "%",
   "cap": "Hạn mức **2.000.000 won**/năm",
   "foot": "15~34 tuổi · theo luật hiện hành: vào làm đến 31/12/2026"
  },
  "scenes": [
   {
    "t": "vs",
    "cap": "Tùy người nhận\n**mức giảm khác nhau**",
    "badge": "Hạn mức 2.000.000 won/năm",
    "low": true,
    "L": {
     "l": "Từ 60 tuổi, khuyết tật,\ngián đoạn sự nghiệp · 3 năm",
     "n": "70",
     "u": "%"
    },
    "R": {
     "l": "Thanh niên (15~34 tuổi)\n· 5 năm",
     "n": "90",
     "u": "%"
    },
    "note": "Khi tính tuổi được trừ thời gian nghĩa vụ quân sự (tối đa 6 năm)."
   },
   {
    "t": "count",
    "cap": "Nếu thuế thu nhập được giảm\n**là bấy nhiêu**",
    "items": [
     {
      "n": "360.000",
      "u": "won",
      "l": "Thanh niên · thuế 1 năm 400.000 won"
     },
     {
      "n": "700.000",
      "u": "won",
      "l": "Từ 60 tuổi · thuế 1 năm 1.000.000 won"
     },
     {
      "n": "2.000.000",
      "u": "won",
      "l": "Thanh niên · thuế 3.000.000 won (hạn mức năm)"
     }
    ],
    "note": "Ví dụ giả định đơn giản. Số giảm thực tế tùy kết quả quyết toán thuế cuối năm."
   },
   {
    "t": "checks",
    "cap": "Trước khi đăng ký\n**chỉ cần nhớ**",
    "items": [
     "Nộp 1 tờ đơn xin giảm thuế cho công ty",
     "Quá hạn vẫn áp dụng từ ngày vào làm",
     "Năm trước: xem yêu cầu điều chỉnh thuế"
    ]
   }
  ]
 }
};
