CREATE DATABASE IF NOT EXISTS vehicle_service_center;
USE vehicle_service_center;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS bills;
DROP TABLE IF EXISTS services;
DROP TABLE IF EXISTS vehicles;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin','staff') DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(120),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vehicles (
    vehicle_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    reg_no VARCHAR(30) NOT NULL UNIQUE,
    manufacturer VARCHAR(60) NOT NULL,
    model VARCHAR(80) NOT NULL,
    year INT,
    fuel_type VARCHAR(30),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
);

CREATE TABLE services (
    service_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    complaint TEXT NOT NULL,
    mechanic VARCHAR(100),
    service_date DATE NOT NULL,
    expected_delivery DATE,
    status ENUM('Received','Inspection','Parts Ordered','In Progress','Quality Check','Ready for Delivery','Delivered') DEFAULT 'Received',
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE CASCADE
);

CREATE TABLE bills (
    bill_id INT AUTO_INCREMENT PRIMARY KEY,
    service_id INT NOT NULL UNIQUE,
    parts_charge DECIMAL(10,2) DEFAULT 0,
    labour_charge DECIMAL(10,2) DEFAULT 0,
    discount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) DEFAULT 0,
    bill_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(service_id) ON DELETE CASCADE
);

INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@vsc.com', '$2y$12$gWAeMR2aEgh/YpiE6yNnTuv8RQMFeM4xLMbYxKii.7Qc2BNQG6J3y', 'admin');
-- Default password: admin123

INSERT INTO customers (name, phone, email, address) VALUES
('Abhinav Sunny', '9876543210', 'abhinav@example.com', 'Kattappana, Idukki'),
('Rahul Thomas', '9847000001', 'rahul@example.com', 'Changanassery, Kottayam'),
('Meera Nair', '9847000002', 'meera@example.com', 'Kochi, Kerala');

INSERT INTO vehicles (customer_id, reg_no, manufacturer, model, year, fuel_type) VALUES
(1, 'KL-06-AB-1234', 'Honda', 'WR-V', 2018, 'Petrol'),
(2, 'KL-33-CD-5678', 'Maruti Suzuki', 'Swift', 2020, 'Petrol'),
(3, 'KL-07-EF-9012', 'Hyundai', 'i20', 2021, 'Diesel');

INSERT INTO services (vehicle_id, complaint, mechanic, service_date, expected_delivery, status, remarks) VALUES
(1, 'Regular service and engine oil change', 'Rahul', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'In Progress', 'Oil filter replacement required'),
(2, 'Brake noise while driving', 'Arjun', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'Inspection', 'Brake pads to be checked'),
(3, 'AC cooling issue', 'Vishnu', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'Ready for Delivery', 'Gas refilled and tested');

INSERT INTO bills (service_id, parts_charge, labour_charge, discount, total_amount, bill_date) VALUES
(3, 1200.00, 800.00, 100.00, 1900.00, CURDATE());
