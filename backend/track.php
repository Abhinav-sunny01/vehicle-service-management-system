<?php
require_once 'config.php';

$query = strtoupper(clean($_GET['q'] ?? ''));
if ($query === '') {
    json_response(["success" => false, "message" => "Enter Job ID or vehicle number"], 400);
}

if (is_numeric($query)) {
    $stmt = $pdo->prepare("SELECT s.*, v.reg_no, v.manufacturer, v.model, c.name AS customer_name
                           FROM services s
                           JOIN vehicles v ON s.vehicle_id = v.vehicle_id
                           JOIN customers c ON v.customer_id = c.customer_id
                           WHERE s.service_id = ?
                           ORDER BY s.service_id DESC LIMIT 1");
    $stmt->execute([(int)$query]);
} else {
    $stmt = $pdo->prepare("SELECT s.*, v.reg_no, v.manufacturer, v.model, c.name AS customer_name
                           FROM services s
                           JOIN vehicles v ON s.vehicle_id = v.vehicle_id
                           JOIN customers c ON v.customer_id = c.customer_id
                           WHERE v.reg_no LIKE ?
                           ORDER BY s.service_id DESC LIMIT 1");
    $stmt->execute(["%$query%"]);
}

$service = $stmt->fetch();
if (!$service) {
    json_response(["success" => false, "message" => "No service record found"], 404);
}
json_response(["success" => true, "service" => $service]);
?>
