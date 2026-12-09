
# SOAandBBO — Mô phỏng trực quan BBO

Ứng dụng minh họa **Biogeography-Based Optimization (BBO)** cho môn Trí tuệ nhân tạo: **4 đảo**, mỗi đảo là **3 bữa sáng – trưa – tối của một ngày**.

**Chỉ so tổng giá tiền: rẻ nhất là tốt nhất.** Không tính dinh dưỡng, tiền phạt hay giới hạn lặp món.

![Giao diện mô phỏng](TTNT_75DCTT22_Nh%C3%B3m%201/kiem-tra/don-gian-desktop.png)

## Cách chạy

```powershell
git clone https://github.com/nhomnguoididauutt/SOAandBBO.git
cd SOAandBBO
Start-Process '.\TTNT_75DCTT22_Nhóm 1\index.html'
```

Hoặc mở trực tiếp `TTNT_75DCTT22_Nhóm 1/index.html` bằng trình duyệt. Không cần backend, framework, Python hay Node.js để mở web. Font Be Vietnam Pro tải từ Google Fonts; ngoại tuyến dùng font hệ thống.

## Sử dụng

Ban đầu chưa có đảo. Bấm **Bắt đầu** để tạo thực đơn, rồi dùng **Bước tiếp theo** hoặc **Chạy tự động**:

| Bước | Minh họa |
| --- | --- |
| Chọn đảo tốt | Xếp theo giá tăng dần; đảo tốt chia sẻ nhiều, đảo kém học hỏi nhiều. |
| Chia sẻ món | Sao chép món sang đúng bữa ở đảo nhận; đảo nguồn vẫn giữ nguyên. |
| Thử món mới | Đổi ngẫu nhiên một số món; ô đột biến sáng vàng. |
| Chấm lại điểm | Tính giá mới, giữ lời giải tinh hoa và xếp lại vị trí. |

- Tên và màu **A–D cố định**, thứ hạng hiển thị riêng. Đảo rẻ nhất đứng bên trái.
- Di cư có nhãn **CHO / NHẬN**, mũi tên, hai đảo nổi nhẹ và các đảo khác mờ đi.
- Khi khôi phục tinh hoa, đảo đích giữ tên và ghi nguồn lời giải được sao chép.
- **Space**: chạy/dừng; **→**: bước tiếp theo khi không nhập liệu hoặc focus nút.
- **Khởi tạo lại** hoặc đổi tham số: trở về màn hình chờ.
- **Thực đơn đang có**: xem toàn bộ món và giá.
- Mỗi lần bắt đầu dùng seed mới; bật **Khóa seed** để tái hiện kết quả.
- Mỗi bước minh họa tối đa 2 lượt thay đổi; mọi sự kiện thuật toán vẫn được áp dụng đầy đủ.

## Thuật toán và tham số

Mặc định **N = 4**, **E = 1**, **20 vòng**, **m_max = 0,35**. Xác suất đột biến được tăng để minh họa với lời giải chỉ có 3 biến; có thể chỉnh lại trong phần thiết lập.

Khởi tạo mặc định bốc ngẫu nhiên trong các khoảng giá quanh giá trung vị, cách nhau khoảng 4 nghìn giữa các khoảng. Khoảng giá được gán ngẫu nhiên cho A–D. Món và giá lấy đúng từ dữ liệu, không sửa giá để tạo kết quả. Có thể tắt tùy chọn này để bốc hoàn toàn ngẫu nhiên. Với dữ liệu ít mức giá, không bảo đảm cả 4 đảo có giá khác nhau.

Với hạng `i` bắt đầu từ 0:

- Tỷ lệ cho đi `μ_i = (N − i) / N`; tỷ lệ nhận vào `λ_i = i / N`.
- Di cư từng biến theo `λ_i`, chọn nguồn roulette theo `μ`, đọc **snapshot đầu thế hệ**.
- Đột biến mỗi biến với xác suất `m_max × i / (N − 1)`.
- Đánh giá N đảo mới, thay E đảo tệ nhất bằng E lời giải tinh hoa cũ rồi xếp lại. Đồng giá được phân thứ tự ổn định bằng ID.

**Các đảo giống nhau không đồng nghĩa đã tìm được tối ưu.** Dòng “Đa dạng: X/4” cho biết số thực đơn khác nhau; không ép kết quả cải thiện theo số vòng. Thuật toán dựa trên ý tưởng BBO của Dan Simon (2008).

## Dữ liệu và kết quả

`data.js` chứa **50 món giả lập**, giá theo **nghìn đồng/suất**. Bánh mì trứng, Xôi đậu, Cháo đậu và Mì đậu phụ có giá 10.000đ. Vì cho phép dùng cùng món cả 3 bữa, giá thấp nhất có thể của bộ mẫu là **30.000đ/ngày**. Đây không phải tư vấn dinh dưỡng.

Thay mảng JSON trong `data.js` hoặc nạp CSV có cột `name,price,kcal,protein,fat,fiber`. Chỉ giá tham gia xếp hạng; dữ liệu nhập chỉ giữ trong phiên trình duyệt. Mốc tối thiểu tự cập nhật bằng 3 lần giá món rẻ nhất.

- Biểu đồ thanh ngang: **dọc là vòng lặp, ngang là giá tiền**; thanh ngắn hơn là tốt hơn. Hiện 20 vòng gần nhất.
- Xuất **PNG** mô phỏng và **CSV** lịch sử đầy đủ.
- Đối chứng **30 lần BBO, GA và Random**, cùng cách khởi tạo và ngân sách `N × (G + 1)` lần đánh giá mỗi lần chạy. Mann–Whitney hai phía giữa BBO và GA dùng xấp xỉ chuẩn, hiệu chỉnh đồng hạng và liên tục.
- Giao diện tiếng Việt, nền quần đảo, Liquid Glass, sáng/tối và responsive; có chế độ giảm chuyển động/độ trong và nền đặc dự phòng.

## Cấu trúc project

Các file nằm trong [`TTNT_75DCTT22_Nhóm 1/`](TTNT_75DCTT22_Nh%C3%B3m%201/):

| File / thư mục | Vai trò |
| --- | --- |
| `index.html`, `style.css` | Giao diện và định dạng |
| `bbo.js` | Thuật toán thuần, không thao tác DOM |
| `app.js` | Canvas, hoạt hình và điều khiển |
| `data.js` | Dữ liệu món mẫu |
| `assets/`, `kiem-tra/` | Ảnh nền, ảnh kiểm tra và kết quả mẫu |
| `test-bbo.js`, `test-ui.cjs` | Kiểm thử thuật toán và trình duyệt |
| `test-data-ilp.py` | Kiểm chứng bài dinh dưỡng cũ; không dùng để xếp hạng hiện tại |

## Kiểm thử

```powershell
cd '.\TTNT_75DCTT22_Nhóm 1'
node test-bbo.js
```

Kiểm thử giao diện cần Google Chrome và Playwright. Nếu máy chưa có phụ thuộc kiểm thử:

```powershell
npm install --no-save playwright
node test-ui.cjs
```

Python, NumPy và SciPy chỉ phục vụ script ILP của phiên bản dinh dưỡng cũ, không cần để mở web hoặc tính giá hiện tại. Một số unit test vẫn kiểm chứng hàm dinh dưỡng cũ như bài độc lập.

## Phiên bản đã đo trên máy phát triển

Đây là phiên bản đo bằng lệnh thực tế, không phải yêu cầu phiên bản tối thiểu hay file khóa phụ thuộc.

| Công cụ | Phiên bản |
| --- | --- |
| Windows 11 Home | 26H2 — build 26300.9974 |
| Python | 3.12.10 |
| Node.js | 26.12.1 |
| NumPy | 1.26.4 |
| SciPy | 1.17.1 |
| Playwright | 1.65.2 |
| Google Chrome | 158.0.8127.108 |
| Git | 2.56.1.windows.1 |

Python được đo từ bản cài hệ thống Python312, không kích hoạt venv. Chưa có `requirements.txt`. Giao diện đã được kiểm thử bằng Chrome trên kích thước desktop và mobile giả lập; chưa xác nhận trên mọi trình duyệt hoặc điện thoại thật.
