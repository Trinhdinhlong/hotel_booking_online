-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th6 09, 2025 lúc 07:24 PM
-- Phiên bản máy phục vụ: 10.4.32-MariaDB
-- Phiên bản PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `hotel_management`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `bookinghotel`
--

CREATE TABLE `bookinghotel` (
  `id` int(11) NOT NULL,
  `userid` int(11) NOT NULL,
  `roomid` int(11) NOT NULL,
  `roomquanlity` int(11) NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `status` enum('pending','confirmed','cancelled','completed') DEFAULT 'pending',
  `create_at` datetime NOT NULL,
  `update_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `customer`
--

CREATE TABLE `customer` (
  `id` int(11) NOT NULL,
  `userid` int(11) NOT NULL,
  `fullname` varchar(100) NOT NULL,
  `dateofbirth` date DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `phonenumber` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `update_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `customer`
--

INSERT INTO `customer` (`id`, `userid`, `fullname`, `dateofbirth`, `image`, `phonenumber`, `address`, `update_at`) VALUES
(1, 3, 'Nguyen Van A', '1990-01-01', NULL, '0901234567', 'Hà Nội', '2025-06-09 23:46:06');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hotel`
--

CREATE TABLE `hotel` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `address` text NOT NULL,
  `description` text DEFAULT NULL,
  `start_checkin` time DEFAULT NULL,
  `end_checkin` time DEFAULT NULL,
  `start_checkout` time DEFAULT NULL,
  `end_checkout` time DEFAULT NULL,
  `link` varchar(255) DEFAULT NULL,
  `userid` int(11) NOT NULL,
  `rateid` int(11) DEFAULT NULL,
  `active` tinyint(1) DEFAULT 1,
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  `create_at` datetime NOT NULL,
  `update_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `hotel`
--

INSERT INTO `hotel` (`id`, `name`, `address`, `description`, `start_checkin`, `end_checkin`, `start_checkout`, `end_checkout`, `link`, `userid`, `rateid`, `active`, `status`, `create_at`, `update_at`) VALUES
(2, 'Khách sạn Sài Gòn', '456 Đường Nhỏ, TP.HCM', 'Khách sạn gần sân bay', '13:00:00', '22:00:00', '07:00:00', '11:00:00', NULL, 2, NULL, 1, 'pending', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(23, 'KS Quận 1', '20 Lê Quý Đôn, Quận 1, TP.HCM', 'Khách sạn trung tâm', '13:00:00', '22:00:00', '07:00:00', '11:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(24, 'KS Quận 3', '15 Nguyễn Thị Minh Khai, Quận 3, TP.HCM', 'Khách sạn gần công viên', '13:00:00', '22:00:00', '07:00:00', '11:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(25, 'KS Quận 5', '88 Trần Hưng Đạo, Quận 5, TP.HCM', 'Khách sạn giá rẻ', '13:00:00', '22:00:00', '07:00:00', '11:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(26, 'KS Quận 7', '35/50/10 Lê Trọng Phụng, Quận 7, TP.HCM', 'Khách sạn mới', '13:00:00', '22:00:00', '07:00:00', '11:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(31, 'KS Quận 6', 'TP.HCM, Quận 1, số nhà 20 lê quý đôn\n', 'Khách sạn giá tốt', '13:00:00', '22:00:00', '07:00:00', '11:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(33, 'KS Hoàn Kiếm', '1 Hàng Bông, Hoàn Kiếm, Hà Nội', 'Khách sạn gần Hồ Gươm', '14:00:00', '23:00:00', '06:00:00', '12:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(34, 'KS Ba Đình', '10 Kim Mã, Ba Đình, Hà Nội', 'Khách sạn gần Lăng Bác', '14:00:00', '23:00:00', '06:00:00', '12:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(35, 'KS Đống Đa', '25 Tây Sơn, Đống Đa, Hà Nội', 'Khách sạn giá rẻ', '14:00:00', '23:00:00', '06:00:00', '12:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(36, 'KS Hai Bà Trưng', '8 Bạch Mai, Hai Bà Trưng, Hà Nội', 'Khách sạn trung tâm', '14:00:00', '23:00:00', '06:00:00', '12:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(37, 'KS Cầu Giấy', '12 Trần Thái Tông, Cầu Giấy, Hà Nội', 'Khách sạn gần trường ĐH', '14:00:00', '23:00:00', '06:00:00', '12:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(38, 'KS Thanh Xuân', 'Quận Thanh Xuân, Hà Nội', 'Khách sạn tiện nghi', '14:00:00', '23:00:00', '06:00:00', '12:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(39, 'KS Tây Hồ', 'Quận Tây Hồ, Hà Nội', 'Khách sạn view Hồ Tây', '14:00:00', '23:00:00', '06:00:00', '12:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(40, 'KS Long Biên', 'Quận Long Biên, Hà Nội', 'Khách sạn gần cầu Long Biên', '14:00:00', '23:00:00', '06:00:00', '12:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(41, 'KS Hà Đông', 'Quận Hà Đông, Hà Nội', 'Khách sạn giá tốt', '14:00:00', '23:00:00', '06:00:00', '12:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(42, 'KS Nam Từ Liêm', 'Quận Nam Từ Liêm, Hà Nội', 'Khách sạn gần sân vận động Mỹ Đình', '14:00:00', '23:00:00', '06:00:00', '12:00:00', NULL, 2, NULL, 1, 'approved', '2025-06-09 23:46:06', '2025-06-09 23:46:06');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hoteltountility`
--

CREATE TABLE `hoteltountility` (
  `id` int(11) NOT NULL,
  `hotelid` int(11) NOT NULL,
  `utilityid` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `hoteltountility`
--

INSERT INTO `hoteltountility` (`id`, `hotelid`, `utilityid`) VALUES
(3, 2, 1),
(4, 2, 3);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hoteluntility`
--

CREATE TABLE `hoteluntility` (
  `id` int(11) NOT NULL,
  `hotelid` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `type` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `hoteluntility`
--

INSERT INTO `hoteluntility` (`id`, `hotelid`, `name`, `type`) VALUES
(2, 2, 'Nhà hàng', 'service');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `imagehotel`
--

CREATE TABLE `imagehotel` (
  `id` int(11) NOT NULL,
  `hotelid` int(11) NOT NULL,
  `name` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `imagehotel`
--

INSERT INTO `imagehotel` (`id`, `hotelid`, `name`) VALUES
(3, 2, 'saigon1.jpg');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `point`
--

CREATE TABLE `point` (
  `id` int(11) NOT NULL,
  `userid` int(11) NOT NULL,
  `point` int(11) DEFAULT 0,
  `start_date` date DEFAULT NULL,
  `history_point` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `point`
--

INSERT INTO `point` (`id`, `userid`, `point`, `start_date`, `history_point`) VALUES
(1, 3, 100, '2024-01-01', '[{\"date\":\"2024-01-01\",\"points\":100,\"reason\":\"Tặng điểm đầu tiên\"}]');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `rate`
--

CREATE TABLE `rate` (
  `id` int(11) NOT NULL,
  `hotelid` int(11) NOT NULL,
  `userid` int(11) NOT NULL,
  `rating` int(11) NOT NULL DEFAULT 1,
  `status` varchar(50) DEFAULT NULL,
  `comment` text DEFAULT NULL,
  `created_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `role`
--

CREATE TABLE `role` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `role`
--

INSERT INTO `role` (`id`, `name`) VALUES
(1, 'admin'),
(2, 'business'),
(3, 'user');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `room`
--

CREATE TABLE `room` (
  `id` int(11) NOT NULL,
  `hotelid` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `qualitypeople` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `active` tinyint(1) DEFAULT 1,
  `create_at` datetime NOT NULL,
  `update_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `room`
--

INSERT INTO `room` (`id`, `hotelid`, `name`, `qualitypeople`, `price`, `active`, `create_at`, `update_at`) VALUES
(44, 23, 'Phòng Đơn', 2, 410000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(45, 23, 'Phòng Đôi', 4, 710000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(46, 24, 'Phòng Đơn', 2, 420000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(47, 24, 'Phòng Đôi', 4, 720000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(48, 25, 'Phòng Đơn', 2, 430000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(49, 25, 'Phòng Đôi', 4, 730000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(50, 26, 'Phòng Đơn', 2, 440000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(51, 26, 'Phòng Đôi', 4, 740000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(60, 31, 'Phòng Đơn', 2, 490000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(61, 31, 'Phòng Đôi', 4, 790000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(64, 33, 'Phòng Đơn', 2, 410000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(65, 33, 'Phòng Đôi', 4, 710000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(66, 34, 'Phòng Đơn', 2, 420000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(67, 34, 'Phòng Đôi', 4, 720000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(68, 35, 'Phòng Đơn', 2, 430000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(69, 35, 'Phòng Đôi', 4, 730000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(70, 36, 'Phòng Đơn', 2, 440000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(71, 36, 'Phòng Đôi', 4, 740000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(72, 37, 'Phòng Đơn', 2, 450000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(73, 37, 'Phòng Đôi', 4, 750000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(74, 38, 'Phòng Đơn', 2, 460000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(75, 38, 'Phòng Đôi', 4, 760000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(76, 39, 'Phòng Đơn', 2, 470000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(77, 39, 'Phòng Đôi', 4, 770000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(78, 40, 'Phòng Đơn', 2, 480000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(79, 40, 'Phòng Đôi', 4, 780000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(80, 41, 'Phòng Đơn', 2, 490000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(81, 41, 'Phòng Đôi', 4, 790000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(82, 42, 'Phòng Đơn', 2, 500000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(83, 42, 'Phòng Đôi', 4, 800000.00, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `user`
--

CREATE TABLE `user` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `roleid` int(11) NOT NULL,
  `active` tinyint(1) DEFAULT 1,
  `create_at` datetime NOT NULL,
  `update_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `user`
--

INSERT INTO `user` (`id`, `username`, `email`, `password`, `roleid`, `active`, `create_at`, `update_at`) VALUES
(1, 'admin', 'admin@example.com', '$2b$10$abcdefghijklmnopqrstuv', 1, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(2, 'business1', 'business1@example.com', '$2b$10$abcdefghijklmnopqrstuv', 2, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06'),
(3, 'user1', 'user1@example.com', '$2b$10$abcdefghijklmnopqrstuv', 3, 1, '2025-06-09 23:46:06', '2025-06-09 23:46:06');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `utility`
--

CREATE TABLE `utility` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `type` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `icon` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `utility`
--

INSERT INTO `utility` (`id`, `name`, `type`, `description`, `icon`) VALUES
(1, 'Wifi miễn phí', 'service', 'Truy cập internet tốc độ cao', 'wifi'),
(2, 'Bể bơi', 'facility', 'Bể bơi ngoài trời', 'pool'),
(3, 'Bãi đỗ xe', 'facility', 'Bãi đỗ xe miễn phí', 'parking');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `bookinghotel`
--
ALTER TABLE `bookinghotel`
  ADD PRIMARY KEY (`id`),
  ADD KEY `userid` (`userid`),
  ADD KEY `roomid` (`roomid`);

--
-- Chỉ mục cho bảng `customer`
--
ALTER TABLE `customer`
  ADD PRIMARY KEY (`id`),
  ADD KEY `userid` (`userid`);

--
-- Chỉ mục cho bảng `hotel`
--
ALTER TABLE `hotel`
  ADD PRIMARY KEY (`id`),
  ADD KEY `userid` (`userid`),
  ADD KEY `rateid` (`rateid`);

--
-- Chỉ mục cho bảng `hoteltountility`
--
ALTER TABLE `hoteltountility`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `hoteltountility_utilityid_hotelid_unique` (`hotelid`,`utilityid`),
  ADD UNIQUE KEY `unique_hotel_utility` (`hotelid`,`utilityid`),
  ADD KEY `utilityid` (`utilityid`);

--
-- Chỉ mục cho bảng `hoteluntility`
--
ALTER TABLE `hoteluntility`
  ADD PRIMARY KEY (`id`),
  ADD KEY `hotelid` (`hotelid`);

--
-- Chỉ mục cho bảng `imagehotel`
--
ALTER TABLE `imagehotel`
  ADD PRIMARY KEY (`id`),
  ADD KEY `hotelid` (`hotelid`);

--
-- Chỉ mục cho bảng `point`
--
ALTER TABLE `point`
  ADD PRIMARY KEY (`id`),
  ADD KEY `userid` (`userid`);

--
-- Chỉ mục cho bảng `rate`
--
ALTER TABLE `rate`
  ADD PRIMARY KEY (`id`),
  ADD KEY `hotelid` (`hotelid`),
  ADD KEY `userid` (`userid`);

--
-- Chỉ mục cho bảng `role`
--
ALTER TABLE `role`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `room`
--
ALTER TABLE `room`
  ADD PRIMARY KEY (`id`),
  ADD KEY `hotelid` (`hotelid`);

--
-- Chỉ mục cho bảng `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD KEY `roleid` (`roleid`);

--
-- Chỉ mục cho bảng `utility`
--
ALTER TABLE `utility`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `bookinghotel`
--
ALTER TABLE `bookinghotel`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `customer`
--
ALTER TABLE `customer`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `hotel`
--
ALTER TABLE `hotel`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=43;

--
-- AUTO_INCREMENT cho bảng `hoteltountility`
--
ALTER TABLE `hoteltountility`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT cho bảng `hoteluntility`
--
ALTER TABLE `hoteluntility`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `imagehotel`
--
ALTER TABLE `imagehotel`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `point`
--
ALTER TABLE `point`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `rate`
--
ALTER TABLE `rate`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `role`
--
ALTER TABLE `role`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `room`
--
ALTER TABLE `room`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=84;

--
-- AUTO_INCREMENT cho bảng `user`
--
ALTER TABLE `user`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `utility`
--
ALTER TABLE `utility`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `bookinghotel`
--
ALTER TABLE `bookinghotel`
  ADD CONSTRAINT `bookinghotel_ibfk_1` FOREIGN KEY (`userid`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `bookinghotel_ibfk_2` FOREIGN KEY (`roomid`) REFERENCES `room` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `customer`
--
ALTER TABLE `customer`
  ADD CONSTRAINT `customer_ibfk_1` FOREIGN KEY (`userid`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `hotel`
--
ALTER TABLE `hotel`
  ADD CONSTRAINT `hotel_ibfk_1` FOREIGN KEY (`userid`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `hotel_ibfk_2` FOREIGN KEY (`rateid`) REFERENCES `rate` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `hoteltountility`
--
ALTER TABLE `hoteltountility`
  ADD CONSTRAINT `hoteltountility_ibfk_1` FOREIGN KEY (`hotelid`) REFERENCES `hotel` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `hoteltountility_ibfk_2` FOREIGN KEY (`utilityid`) REFERENCES `utility` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `hoteluntility`
--
ALTER TABLE `hoteluntility`
  ADD CONSTRAINT `hoteluntility_ibfk_1` FOREIGN KEY (`hotelid`) REFERENCES `hotel` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `imagehotel`
--
ALTER TABLE `imagehotel`
  ADD CONSTRAINT `imagehotel_ibfk_1` FOREIGN KEY (`hotelid`) REFERENCES `hotel` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `point`
--
ALTER TABLE `point`
  ADD CONSTRAINT `point_ibfk_1` FOREIGN KEY (`userid`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `rate`
--
ALTER TABLE `rate`
  ADD CONSTRAINT `rate_ibfk_1` FOREIGN KEY (`hotelid`) REFERENCES `hotel` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `rate_ibfk_2` FOREIGN KEY (`userid`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `room`
--
ALTER TABLE `room`
  ADD CONSTRAINT `room_ibfk_1` FOREIGN KEY (`hotelid`) REFERENCES `hotel` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `user`
--
ALTER TABLE `user`
  ADD CONSTRAINT `user_ibfk_1` FOREIGN KEY (`roleid`) REFERENCES `role` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
