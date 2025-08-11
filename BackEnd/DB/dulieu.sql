-- Dữ liệu mẫu cho bảng Role
INSERT INTO role (id, name) VALUES
  (1, 'admin'),
  (2, 'business'),
  (3, 'user');

-- Dữ liệu mẫu cho bảng User
INSERT INTO user (id, username, email, password, roleid, active, create_at, update_at) VALUES
  (1, 'admin', 'admin@example.com', '$2b$10$abcdefghijklmnopqrstuv', 1, 1, NOW(), NOW()),
  (2, 'business1', 'business1@example.com', '$2b$10$abcdefghijklmnopqrstuv', 2, 1, NOW(), NOW()),
  (3, 'user1', 'user1@example.com', '$2b$10$abcdefghijklmnopqrstuv', 3, 1, NOW(), NOW());

-- Dữ liệu mẫu cho bảng Customer
INSERT INTO customer (id, userid, fullname, dateofbirth, image, phonenumber, address, update_at) VALUES
  (1, 3, 'Nguyen Van A', '1990-01-01', NULL, '0901234567', 'Hà Nội', NOW());

-- Dữ liệu mẫu cho bảng Point
INSERT INTO point (id, userid, point, start_date, history_point) VALUES
  (1, 3, 100, '2024-01-01', '[{"date":"2024-01-01","points":100,"reason":"Tặng điểm đầu tiên"}]');

-- Dữ liệu mẫu cho bảng Hotel
INSERT INTO hotel (id, name, address, description, start_checkin, end_checkin, start_checkout, end_checkout, link, userid, rateid, active, status, create_at, update_at) VALUES
  (1, 'Khách sạn Hà Nội', '123 Đường Lớn, Hà Nội', 'Khách sạn trung tâm thành phố', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (2, 'Khách sạn Sài Gòn', '456 Đường Nhỏ, TP.HCM', 'Khách sạn gần sân bay', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'pending', NOW(), NOW()),
  (3, 'Khách sạn Sài Gòn 1', 'Quận 1, TP.HCM', 'Khách sạn trung tâm Quận 1', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (4, 'Khách sạn Sài Gòn 2', 'Quận 3, TP.HCM', 'Khách sạn gần công viên', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (5, 'Khách sạn Sài Gòn 3', 'Quận 5, TP.HCM', 'Khách sạn giá rẻ', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (6, 'Khách sạn Sài Gòn 4', 'Quận 7, TP.HCM', 'Khách sạn gần Phú Mỹ Hưng', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (7, 'Khách sạn Sài Gòn 5', 'Quận 10, TP.HCM', 'Khách sạn tiện nghi', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (8, 'Khách sạn Sài Gòn 6', 'Quận 2, TP.HCM', 'Khách sạn view đẹp', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (9, 'Khách sạn Sài Gòn 7', 'Quận 4, TP.HCM', 'Khách sạn gần bến Nhà Rồng', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (10, 'Khách sạn Sài Gòn 8', 'Quận 6, TP.HCM', 'Khách sạn giá tốt', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (11, 'Khách sạn Sài Gòn 9', 'Quận 8, TP.HCM', 'Khách sạn sạch sẽ', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (12, 'Khách sạn Sài Gòn 10', 'Quận Bình Thạnh, TP.HCM', 'Khách sạn gần bến xe miền Đông', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (13, 'Khách sạn Hà Nội 1', 'Quận Hoàn Kiếm, Hà Nội', 'Khách sạn gần Hồ Gươm', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (14, 'Khách sạn Hà Nội 2', 'Quận Ba Đình, Hà Nội', 'Khách sạn gần Lăng Bác', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (15, 'Khách sạn Hà Nội 3', 'Quận Đống Đa, Hà Nội', 'Khách sạn giá rẻ', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (16, 'Khách sạn Hà Nội 4', 'Quận Hai Bà Trưng, Hà Nội', 'Khách sạn trung tâm', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (17, 'Khách sạn Hà Nội 5', 'Quận Cầu Giấy, Hà Nội', 'Khách sạn gần trường ĐH', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (18, 'Khách sạn Hà Nội 6', 'Quận Thanh Xuân, Hà Nội', 'Khách sạn tiện nghi', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (19, 'Khách sạn Hà Nội 7', 'Quận Tây Hồ, Hà Nội', 'Khách sạn view Hồ Tây', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (20, 'Khách sạn Hà Nội 8', 'Quận Long Biên, Hà Nội', 'Khách sạn gần cầu Long Biên', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (21, 'Khách sạn Hà Nội 9', 'Quận Hà Đông, Hà Nội', 'Khách sạn giá tốt', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (22, 'Khách sạn Hà Nội 10', 'Quận Nam Từ Liêm, Hà Nội', 'Khách sạn gần sân vận động Mỹ Đình', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (23, 'KS Quận 1', '20 Lê Quý Đôn, Quận 1, TP.HCM', 'Khách sạn trung tâm', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (24, 'KS Quận 3', '15 Nguyễn Thị Minh Khai, Quận 3, TP.HCM', 'Khách sạn gần công viên', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (25, 'KS Quận 5', '88 Trần Hưng Đạo, Quận 5, TP.HCM', 'Khách sạn giá rẻ', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (26, 'KS Quận 7', '35/50/10 Lê Trọng Phụng, Quận 7, TP.HCM', 'Khách sạn mới', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (27, 'KS Bình Thạnh', '50 Đinh Bộ Lĩnh, Bình Thạnh, TP.HCM', 'Khách sạn gần bến xe', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (28, 'KS Quận 10', 'Quận 10, TP.HCM', 'Khách sạn tiện nghi', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (29, 'KS Quận 2', 'Quận 2, TP.HCM', 'Khách sạn view đẹp', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (30, 'KS Quận 4', 'Quận 4, TP.HCM', 'Khách sạn gần bến Nhà Rồng', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (31, 'KS Quận 6', 'Quận 6, TP.HCM', 'Khách sạn giá tốt', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (32, 'KS Quận 8', 'Quận 8, TP.HCM', 'Khách sạn sạch sẽ', '13:00', '22:00', '07:00', '11:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (33, 'KS Hoàn Kiếm', '1 Hàng Bông, Hoàn Kiếm, Hà Nội', 'Khách sạn gần Hồ Gươm', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (34, 'KS Ba Đình', '10 Kim Mã, Ba Đình, Hà Nội', 'Khách sạn gần Lăng Bác', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (35, 'KS Đống Đa', '25 Tây Sơn, Đống Đa, Hà Nội', 'Khách sạn giá rẻ', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (36, 'KS Hai Bà Trưng', '8 Bạch Mai, Hai Bà Trưng, Hà Nội', 'Khách sạn trung tâm', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (37, 'KS Cầu Giấy', '12 Trần Thái Tông, Cầu Giấy, Hà Nội', 'Khách sạn gần trường ĐH', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (38, 'KS Thanh Xuân', 'Quận Thanh Xuân, Hà Nội', 'Khách sạn tiện nghi', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (39, 'KS Tây Hồ', 'Quận Tây Hồ, Hà Nội', 'Khách sạn view Hồ Tây', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (40, 'KS Long Biên', 'Quận Long Biên, Hà Nội', 'Khách sạn gần cầu Long Biên', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (41, 'KS Hà Đông', 'Quận Hà Đông, Hà Nội', 'Khách sạn giá tốt', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW()),
  (42, 'KS Nam Từ Liêm', 'Quận Nam Từ Liêm, Hà Nội', 'Khách sạn gần sân vận động Mỹ Đình', '14:00', '23:00', '06:00', '12:00', NULL, 2, NULL, 1, 'approved', NOW(), NOW());

-- Mỗi khách sạn có 2 phòng
INSERT INTO room (id, hotelid, name, qualitypeople, price, active, create_at, update_at) VALUES
  (4, 3, 'Phòng Đơn', 2, 400000, 1, NOW(), NOW()),
  (5, 3, 'Phòng Đôi', 4, 700000, 1, NOW(), NOW()),
  (6, 4, 'Phòng Đơn', 2, 420000, 1, NOW(), NOW()),
  (7, 4, 'Phòng Đôi', 4, 720000, 1, NOW(), NOW()),
  (8, 5, 'Phòng Đơn', 2, 430000, 1, NOW(), NOW()),
  (9, 5, 'Phòng Đôi', 4, 730000, 1, NOW(), NOW()),
  (10, 6, 'Phòng Đơn', 2, 440000, 1, NOW(), NOW()),
  (11, 6, 'Phòng Đôi', 4, 740000, 1, NOW(), NOW()),
  (12, 7, 'Phòng Đơn', 2, 450000, 1, NOW(), NOW()),
  (13, 7, 'Phòng Đôi', 4, 750000, 1, NOW(), NOW()),
  (14, 8, 'Phòng Đơn', 2, 460000, 1, NOW(), NOW()),
  (15, 8, 'Phòng Đôi', 4, 760000, 1, NOW(), NOW()),
  (16, 9, 'Phòng Đơn', 2, 470000, 1, NOW(), NOW()),
  (17, 9, 'Phòng Đôi', 4, 770000, 1, NOW(), NOW()),
  (18, 10, 'Phòng Đơn', 2, 480000, 1, NOW(), NOW()),
  (19, 10, 'Phòng Đôi', 4, 780000, 1, NOW(), NOW()),
  (20, 11, 'Phòng Đơn', 2, 490000, 1, NOW(), NOW()),
  (21, 11, 'Phòng Đôi', 4, 790000, 1, NOW(), NOW()),
  (22, 12, 'Phòng Đơn', 2, 500000, 1, NOW(), NOW()),
  (23, 12, 'Phòng Đôi', 4, 800000, 1, NOW(), NOW()),
  (24, 13, 'Phòng Đơn', 2, 410000, 1, NOW(), NOW()),
  (25, 13, 'Phòng Đôi', 4, 710000, 1, NOW(), NOW()),
  (26, 14, 'Phòng Đơn', 2, 415000, 1, NOW(), NOW()),
  (27, 14, 'Phòng Đôi', 4, 715000, 1, NOW(), NOW()),
  (28, 15, 'Phòng Đơn', 2, 420000, 1, NOW(), NOW()),
  (29, 15, 'Phòng Đôi', 4, 720000, 1, NOW(), NOW()),
  (30, 16, 'Phòng Đơn', 2, 425000, 1, NOW(), NOW()),
  (31, 16, 'Phòng Đôi', 4, 725000, 1, NOW(), NOW()),
  (32, 17, 'Phòng Đơn', 2, 430000, 1, NOW(), NOW()),
  (33, 17, 'Phòng Đôi', 4, 730000, 1, NOW(), NOW()),
  (34, 18, 'Phòng Đơn', 2, 435000, 1, NOW(), NOW()),
  (35, 18, 'Phòng Đôi', 4, 735000, 1, NOW(), NOW()),
  (36, 19, 'Phòng Đơn', 2, 440000, 1, NOW(), NOW()),
  (37, 19, 'Phòng Đôi', 4, 740000, 1, NOW(), NOW()),
  (38, 20, 'Phòng Đơn', 2, 445000, 1, NOW(), NOW()),
  (39, 20, 'Phòng Đôi', 4, 745000, 1, NOW(), NOW()),
  (40, 21, 'Phòng Đơn', 2, 450000, 1, NOW(), NOW()),
  (41, 21, 'Phòng Đôi', 4, 750000, 1, NOW(), NOW()),
  (42, 22, 'Phòng Đơn', 2, 455000, 1, NOW(), NOW()),
  (43, 22, 'Phòng Đôi', 4, 755000, 1, NOW(), NOW()),
  (44, 23, 'Phòng Đơn', 2, 410000, 1, NOW(), NOW()),
  (45, 23, 'Phòng Đôi', 4, 710000, 1, NOW(), NOW()),
  (46, 24, 'Phòng Đơn', 2, 420000, 1, NOW(), NOW()),
  (47, 24, 'Phòng Đôi', 4, 720000, 1, NOW(), NOW()),
  (48, 25, 'Phòng Đơn', 2, 430000, 1, NOW(), NOW()),
  (49, 25, 'Phòng Đôi', 4, 730000, 1, NOW(), NOW()),
  (50, 26, 'Phòng Đơn', 2, 440000, 1, NOW(), NOW()),
  (51, 26, 'Phòng Đôi', 4, 740000, 1, NOW(), NOW()),
  (52, 27, 'Phòng Đơn', 2, 450000, 1, NOW(), NOW()),
  (53, 27, 'Phòng Đôi', 4, 750000, 1, NOW(), NOW()),
  (54, 28, 'Phòng Đơn', 2, 460000, 1, NOW(), NOW()),
  (55, 28, 'Phòng Đôi', 4, 760000, 1, NOW(), NOW()),
  (56, 29, 'Phòng Đơn', 2, 470000, 1, NOW(), NOW()),
  (57, 29, 'Phòng Đôi', 4, 770000, 1, NOW(), NOW()),
  (58, 30, 'Phòng Đơn', 2, 480000, 1, NOW(), NOW()),
  (59, 30, 'Phòng Đôi', 4, 780000, 1, NOW(), NOW()),
  (60, 31, 'Phòng Đơn', 2, 490000, 1, NOW(), NOW()),
  (61, 31, 'Phòng Đôi', 4, 790000, 1, NOW(), NOW()),
  (62, 32, 'Phòng Đơn', 2, 500000, 1, NOW(), NOW()),
  (63, 32, 'Phòng Đôi', 4, 800000, 1, NOW(), NOW()),
  (64, 33, 'Phòng Đơn', 2, 410000, 1, NOW(), NOW()),
  (65, 33, 'Phòng Đôi', 4, 710000, 1, NOW(), NOW()),
  (66, 34, 'Phòng Đơn', 2, 420000, 1, NOW(), NOW()),
  (67, 34, 'Phòng Đôi', 4, 720000, 1, NOW(), NOW()),
  (68, 35, 'Phòng Đơn', 2, 430000, 1, NOW(), NOW()),
  (69, 35, 'Phòng Đôi', 4, 730000, 1, NOW(), NOW()),
  (70, 36, 'Phòng Đơn', 2, 440000, 1, NOW(), NOW()),
  (71, 36, 'Phòng Đôi', 4, 740000, 1, NOW(), NOW()),
  (72, 37, 'Phòng Đơn', 2, 450000, 1, NOW(), NOW()),
  (73, 37, 'Phòng Đôi', 4, 750000, 1, NOW(), NOW()),
  (74, 38, 'Phòng Đơn', 2, 460000, 1, NOW(), NOW()),
  (75, 38, 'Phòng Đôi', 4, 760000, 1, NOW(), NOW()),
  (76, 39, 'Phòng Đơn', 2, 470000, 1, NOW(), NOW()),
  (77, 39, 'Phòng Đôi', 4, 770000, 1, NOW(), NOW()),
  (78, 40, 'Phòng Đơn', 2, 480000, 1, NOW(), NOW()),
  (79, 40, 'Phòng Đôi', 4, 780000, 1, NOW(), NOW()),
  (80, 41, 'Phòng Đơn', 2, 490000, 1, NOW(), NOW()),
  (81, 41, 'Phòng Đôi', 4, 790000, 1, NOW(), NOW()),
  (82, 42, 'Phòng Đơn', 2, 500000, 1, NOW(), NOW()),
  (83, 42, 'Phòng Đôi', 4, 800000, 1, NOW(), NOW());

-- Dữ liệu mẫu cho bảng ImageHotel
INSERT INTO imagehotel (id, hotelid, name) VALUES
  (1, 1, 'hanoi1.jpg'),
  (2, 1, 'hanoi2.jpg'),
  (3, 2, 'saigon1.jpg');

-- Dữ liệu mẫu cho bảng Utility
INSERT INTO utility (id, name, type, description, icon) VALUES
  (1, 'Wifi miễn phí', 'service', 'Truy cập internet tốc độ cao', 'wifi'),
  (2, 'Bể bơi', 'facility', 'Bể bơi ngoài trời', 'pool'),
  (3, 'Bãi đỗ xe', 'facility', 'Bãi đỗ xe miễn phí', 'parking');

-- Dữ liệu mẫu cho bảng HotelToUtility
INSERT INTO hoteltountility (id, hotelid, utilityid) VALUES
  (1, 1, 1),
  (2, 1, 2),
  (3, 2, 1),
  (4, 2, 3);

-- Dữ liệu mẫu cho bảng Rate
INSERT INTO rate (id, hotelid, userid, rating, status, comment, created_at) VALUES
  (1, 1, 3, 5, 'approved', 'Rất tốt!', NOW()),
  (2, 1, 3, 4, 'approved', 'Phòng sạch sẽ', NOW());

-- Dữ liệu mẫu cho bảng BookingHotel
INSERT INTO bookinghotel (id, userid, roomid, roomquanlity, total_price, start_date, end_date, status, create_at, update_at) VALUES
  (1, 3, 4, 1, 500000, '2024-06-01', '2024-06-02', 'completed', NOW(), NOW()),
  (2, 3, 5, 1, 900000, '2024-06-10', '2024-06-12', 'pending', NOW(), NOW());

-- Dữ liệu mẫu cho bảng hoteluntility (nếu dùng)
INSERT INTO hoteluntility (id, hotelid, name, type) VALUES
  (1, 1, 'Phòng tập gym', 'facility'),
  (2, 2, 'Nhà hàng', 'service');