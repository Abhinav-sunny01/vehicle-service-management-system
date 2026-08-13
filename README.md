# Vehicle Service Center Management System

This project uses a separated full-stack structure:

- Frontend: HTML5, CSS3, JavaScript
- Backend: PHP
- Database: MySQL

## Default Login

Email: `admin@vsc.com`
Password: `admin123`

## Folder Structure

```text
vehicle_service_center_separate_html_css_fixed/
├── frontend/          # HTML5 pages, CSS and JavaScript
├── backend/           # PHP API files
├── schema.sql         # Manual database import file
├── index.html         # Redirects to login page
└── README.md
```

## How to Run in XAMPP

1. Extract the ZIP file.
2. Copy the full folder to:

```text
C:\xampp\htdocs\
```

3. Start **Apache** and **MySQL** from XAMPP Control Panel.
4. Open this URL in browser:

```text
http://localhost/vehicle_service_center_separate_html_css_fixed/backend/setup.php
```

5. After setup is completed, click **Go to Login**.

Or open directly:

```text
http://localhost/vehicle_service_center_separate_html_css_fixed/frontend/login.html
```

## Important

Do not open `login.html` by double-clicking it from the folder. It must be opened through `localhost`, otherwise PHP and MySQL will not work.

## If Login Does Not Work

Check these:

1. Apache is running in XAMPP.
2. MySQL is running in XAMPP.
3. You opened the project using `http://localhost/...`, not from file explorer.
4. You ran `backend/setup.php` once.
5. The folder name in `htdocs` matches the URL.

## Main Modules

- Login and Registration
- Dashboard
- Customer Management
- Vehicle Management
- Service Job Card Management
- Billing
- Invoice
- Service History
- Customer Service Tracking
- Reports
