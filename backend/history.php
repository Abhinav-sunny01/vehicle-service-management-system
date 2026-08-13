<?php
require_once 'config.php';
require_login();

$reg_no = strtoupper(clean($_GET['reg_no'] ?? ''));
if ($reg_no === '') {
    json_response(["success" => false, "message" => "Enter registration number"], 400);
}

$stmt = $pdo->prepare("SELECT s.*, v.reg_no, v.manufacturer, v.model, c.name AS customer_name, b.total_amount, b.bill_date
                       FROM services s
                       JOIN vehicles v ON s.vehicle_id = v.vehicle_id
                       JOIN customers c ON v.customer_id = c.customer_id
                       LEFT JOIN bills b ON s.service_id = b.service_id
                       WHERE v.reg_no LIKE ?
                       ORDER BY s.service_date DESC");
$stmt->execute(["%$reg_no%"]);
json_response(["success" => true, "history" => $stmt->fetchAll()]);
?>
