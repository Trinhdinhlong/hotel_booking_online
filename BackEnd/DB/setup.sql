-- Bảng Role
CREATE TABLE IF NOT EXISTS role (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL
);

-- Bảng User
CREATE TABLE IF NOT EXISTS user (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  roleid INT NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  create_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (roleid) REFERENCES role(id)
);

-- Bảng Customer
CREATE TABLE IF NOT EXISTS customer (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userid INT NOT NULL,
  fullname VARCHAR(100) NOT NULL,
  dateofbirth DATE,
  image VARCHAR(255),
  phonenumber VARCHAR(20),
  address TEXT,
  update_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userid) REFERENCES user(id)
);

-- Bảng Point
CREATE TABLE IF NOT EXISTS point (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userid INT NOT NULL,
  point INT DEFAULT 0,
  start_date DATE,
  history_point TEXT,
  FOREIGN KEY (userid) REFERENCES user(id)
);

-- Bảng Hotel
CREATE TABLE IF NOT EXISTS hotel (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  address TEXT NOT NULL,
  description TEXT,
  start_checkin TIME,
  end_checkin TIME,
  start_checkout TIME,
  end_checkout TIME,
  link VARCHAR(255),
  userid INT NOT NULL,
  rateid INT,
  active BOOLEAN DEFAULT TRUE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  create_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userid) REFERENCES user(id)
);

-- Bảng Room
CREATE TABLE IF NOT EXISTS room (
  id INT PRIMARY KEY AUTO_INCREMENT,
  hotelid INT NOT NULL,
  name VARCHAR(50) NOT NULL,
  qualitypeople INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  create_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (hotelid) REFERENCES hotel(id)
);

-- Bảng ImageHotel
CREATE TABLE IF NOT EXISTS imagehotel (
  id INT PRIMARY KEY AUTO_INCREMENT,
  hotelid INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  FOREIGN KEY (hotelid) REFERENCES hotel(id)
);

-- Bảng Utility
CREATE TABLE IF NOT EXISTS utility (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50),
  description TEXT,
  icon VARCHAR(255)
);

-- Bảng HotelToUtility (Many-to-Many)
CREATE TABLE IF NOT EXISTS hoteltountility (
  id INT PRIMARY KEY AUTO_INCREMENT,
  hotelid INT NOT NULL,
  utilityid INT NOT NULL,
  UNIQUE KEY unique_hotel_utility (hotelid, utilityid),
  FOREIGN KEY (hotelid) REFERENCES hotel(id),
  FOREIGN KEY (utilityid) REFERENCES utility(id)
);

-- Bảng Rate
CREATE TABLE IF NOT EXISTS rate (
  id INT PRIMARY KEY AUTO_INCREMENT,
  hotelid INT NOT NULL,
  userid INT NOT NULL,
  rating INT NOT NULL DEFAULT 1,
  status VARCHAR(50),
  comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hotelid) REFERENCES hotel(id),
  FOREIGN KEY (userid) REFERENCES user(id)
);

-- Bảng BookingHotel
CREATE TABLE IF NOT EXISTS bookinghotel (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userid INT NOT NULL,
  roomid INT NOT NULL,
  roomquanlity INT NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status ENUM('pending','confirmed','cancelled','completed') DEFAULT 'pending',
  create_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userid) REFERENCES user(id),
  FOREIGN KEY (roomid) REFERENCES room(id)
);

-- Bảng HotelUtility (nếu dùng, không bắt buộc)
CREATE TABLE IF NOT EXISTS hoteluntility (
  id INT PRIMARY KEY AUTO_INCREMENT,
  hotelid INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50),
  FOREIGN KEY (hotelid) REFERENCES hotel(id)
);