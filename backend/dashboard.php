<?php
require_once 'config.php';
require_login();

$customers = $pdo->query("SELECT COUNT(*) AS count FROM customers")->fetch()['count'];
$vehicles = $pdo->query("SELECT COUNT(*) AS count FROM vehicles")->fetch()['count'];
$pending = $pdo->query("SELECT COUNT(*) AS count FROM services WHERE status != 'Delivered'")->fetch()['count'];
$revenue = $pdo->query("SELECT COALESCE(SUM(total_amount),0) AS total FROM bills")->fetch()['total'];

$stmt = $pdo->query("SELECT s.service_id, v.reg_no, v.model, c.name AS customer_name, s.status, s.service_date
                     FROM services s
                     JOIN vehicles v ON s.vehicle_id = v.vehicle_id
                     JOIN customers c ON v.customer_id = c.customer_id
                     ORDER BY s.service_id DESC LIMIT 5");

json_response(["success" => true, "stats" => [
    "customers" => $customers,
    "vehicles" => $vehicles,
    "pending" => $pending,
    "revenue" => $revenue
], "recent" => $stmt->fetchAll()]);
?>
