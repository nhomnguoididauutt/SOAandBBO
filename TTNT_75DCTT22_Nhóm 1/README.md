# BBO — 4 đảo, mỗi đảo 3 bữa của 1 ngày

Mở `index.html` trực tiếp bằng trình duyệt. Không cần backend, framework hoặc cài đặt. Giao diện tiếng Việt, sáng/tối và responsive.

## Quy tắc hiện tại

**Chỉ so tổng giá tiền: rẻ nhất là tốt nhất.** Mỗi đảo có 3 chỉ số món cho sáng, trưa, tối. Mục tiêu bằng tổng giá 3 bữa; không tính kcal, protein, chất béo, chất xơ, tiền phạt hay giới hạn lặp món. Các trường dinh dưỡng trong dữ liệu chỉ là thông tin lưu sẵn, không ảnh hưởng kết quả. Một món có thể dùng cả 3 bữa.

Giá thấp nhất có thể bằng 3 lần giá món rẻ nhất; dữ liệu mẫu hiện tại là **30 nghìn đồng**. Mốc tự cập nhật khi thay dữ liệu. Mốc dinh dưỡng 81 của phiên bản cũ không còn áp dụng.

## Cách dùng

Mở trang chưa có đảo. Bấm **Bắt đầu** để bốc 4 thực đơn. Mặc định chia khoảng giá quanh giá trung vị, lệch nhau khoảng 4 nghìn giữa các khoảng, thêm chút ngẫu nhiên rồi bốc một tổ hợp món có tổng giá gần mục tiêu. Danh tính A–D được gán khoảng giá theo thứ tự xáo ngẫu nhiên, không cố định đảo A rẻ nhất. Món và giá đều lấy đúng từ dữ liệu, không sửa giá để tạo chênh lệch. Với danh sách có ít mức giá có thể không tạo đủ 4 giá khác nhau. Tắt tùy chọn này để bốc hoàn toàn ngẫu nhiên.

**Bước tiếp theo** đi qua xếp hạng, di cư, đột biến, đánh giá lại. Mặc định 20 vòng và m_max=0,35 cho minh họa. Space chạy/dừng, → bước tiếp theo. Mỗi lần bắt đầu dùng seed mới; bật **Khóa seed** để lặp lại đúng kết quả. Đổi tham số / khởi tạo lại trở về màn hình chờ.

Tên và màu A–D giữ cố định khi đổi hạng. Di cư có nhãn CHO/NHẬN, mũi tên, hai đảo nổi nhẹ và các đảo khác mờ đi. Món đột biến sáng vàng. Chi phí được chấm lại ở bước 4. Một bước minh họa tối đa 2 lượt thay đổi, mọi sự kiện thuật toán đều được áp dụng. Khi tinh hoa được sao chép, đảo đích vẫn giữ danh tính và ghi nguồn.

## Thuật toán

Hạng i từ 0: μ=(N−i)/N, λ=i/N; di cư từng biến bằng snapshot, chọn nguồn roulette theo μ. Đột biến có xác suất m_max×i/(N−1). Giữ E tinh hoa. Đảo rẻ nhất đứng trái, hạng 1. Đồng giá được phân thứ tự ổn định bằng ID.

Đồ thị thanh ngang: dọc là vòng lặp, ngang là giá tiền; thanh càng ngắn càng tốt. Hiện 20 vòng gần nhất. CSV xuất đầy đủ lịch sử. Có PNG, bảng thực đơn tốt nhất và đối chứng 30 lần BBO/GA/Random với cùng N×(G+1) lần đánh giá và cùng cách khởi tạo. Mann–Whitney dùng xấp xỉ chuẩn hai phía.

## Dữ liệu và kiểm thử

50 món trong `data.js` là dữ liệu giả lập, giá theo nghìn đồng / suất. Thay mảng JSON hoặc nạp CSV có cột `name,price,kcal,protein,fat,fiber`; chỉ cột giá tham gia tối ưu. Nút **Thực đơn đang có** liệt kê toàn bộ món và giá.

`node test-bbo.js` kiểm tra thuật toán, danh tính và xếp hạng chỉ theo giá; trong đó một số bài kiểm tra còn kiểm chứng hàm dinh dưỡng cũ như bài độc lập, không dùng trong giao diện. `node test-ui.cjs` kiểm tra Chrome (cần Playwright), 4 đảo × 3 món, hoạt hình, xuất file và đối chứng. `test-data-ilp.py` là mô hình dinh dưỡng cũ để tham khảo, không phải mốc của bài chỉ so giá hiện tại.

Bốn món mẫu giá 10.000đ/suất: Bánh mì trứng, Xôi đậu, Cháo đậu, Mì đậu phụ. Đây vẫn là giá giả lập.
