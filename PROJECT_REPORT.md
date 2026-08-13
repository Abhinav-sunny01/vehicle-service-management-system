# Vehicle Service Center Management System - Mini Project Report

## 1. Introduction

The Vehicle Service Center Management System is a web-based full-stack application designed to manage the daily operations of a vehicle service center. It helps staff manage customers, vehicles, service job cards, billing, service history, and service progress tracking.

## 2. Objective

The main objective of this project is to provide a simple digital platform for vehicle service centers to record and manage service activities. The system reduces manual record keeping and helps staff quickly access customer, vehicle, and service information.

## 3. Existing System

In many small service centers, customer details, vehicle information, service complaints, and billing are maintained manually in registers or spreadsheets. This can lead to duplication, difficulty in searching old service records, and poor tracking of service progress.

## 4. Proposed System

The proposed system is a web-based application where staff can log in and manage service center operations. Customers can also check the progress of vehicle service using a Job ID or registration number.

## 5. Technologies Used

- Frontend: HTML5, CSS3, JavaScript
- Backend: PHP
- Database: MySQL
- Server: XAMPP / Apache

## 6. Modules

### 6.1 Login Module

Staff can log in using email and password. New staff accounts can also be registered.

### 6.2 Customer Management Module

This module is used to add, update, view, and delete customer details.

### 6.3 Vehicle Management Module

This module stores vehicle details such as registration number, manufacturer, model, year, fuel type, and owner.

### 6.4 Service Job Card Module

This module creates service records for vehicles. It stores customer complaint, assigned mechanic, service date, expected delivery date, and current service status.

### 6.5 Service Tracking Module

Customers can check service progress from home using Job ID or vehicle registration number. The system shows the current status such as Received, Inspection, In Progress, Quality Check, Ready for Delivery, or Delivered.

### 6.6 Billing Module

This module generates bills based on parts charge, labour charge, and discount. It also provides a printable invoice.

### 6.7 Service History Module

Staff can search previous service history using vehicle registration number.

### 6.8 Reports Module

This module displays total revenue, completed services, active services, status-wise service count, and daily revenue.

## 7. Database Tables

### users
Stores staff login details.

### customers
Stores customer information.

### vehicles
Stores vehicle information and links each vehicle to a customer.

### services
Stores service job card details and service progress.

### bills
Stores bill and invoice details.

## 8. Advantages

- Easy to use
- Reduces manual work
- Provides quick service history search
- Helps track vehicle service progress
- Generates printable bills
- Separates frontend and backend clearly

## 9. Conclusion

The Vehicle Service Center Management System is a practical and easy-to-understand mini project. It demonstrates important full-stack concepts such as HTML5 forms, CSS styling, JavaScript frontend interaction, PHP backend processing, MySQL database operations, authentication, CRUD operations, and report generation.

## Note on Frontend and Backend Separation

In this updated version, the frontend pages are created as separate `.html` files using HTML5 and CSS3. PHP files are kept separately in the backend folder and are used only for database operations. JavaScript connects the HTML pages with the PHP backend using the Fetch API.

This structure makes the project easier to explain as a full-stack application:

- HTML5 creates page structure.
- CSS3 handles design and responsive layout.
- JavaScript sends requests from the frontend.
- PHP processes requests and communicates with MySQL.
- MySQL stores users, customers, vehicles, services and bills.
