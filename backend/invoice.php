<?php
require_once 'config.php';
require_login();

$bill_id = (int)($_GET['id'] ?? 0);
$stmt = $pdo->prepare("SELECT b.*, s.service_id, s.complaint, s.mechanic, s.service_date, s.status, v.reg_no, v.manufacturer, v.model, v.year, c.name AS customer_name, c.phone, c.email, c.address
                       FROM bills b
                       JOIN services s ON b.service_id = s.service_id
                       JOIN vehicles v ON s.vehicle_id = v.vehicle_id
                       JOIN customers c ON v.customer_id = c.customer_id
                       WHERE b.bill_id = ?");
$stmt->execute([$bill_id]);
$invoice = $stmt->fetch();
if (!$invoice) {
    json_response(["success" => false, "message" => "Invoice not found"], 404);
}
json_response(["success" => true, "invoice" => $invoice]);
?>
