<?php
require_once 'config.php';
require_login();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->query("SELECT s.*, v.reg_no, v.manufacturer, v.model, c.name AS customer_name
                         FROM services s
                         JOIN vehicles v ON s.vehicle_id = v.vehicle_id
                         JOIN customers c ON v.customer_id = c.customer_id
                         ORDER BY s.service_id DESC");
    json_response(["success" => true, "services" => $stmt->fetchAll()]);
}

$action = $_POST['action'] ?? 'create';

if ($action === 'create') {
    $stmt = $pdo->prepare("INSERT INTO services (vehicle_id, complaint, mechanic, service_date, expected_delivery, status, remarks) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([(int)$_POST['vehicle_id'], clean($_POST['complaint']), clean($_POST['mechanic']), clean($_POST['service_date']), clean($_POST['expected_delivery']), clean($_POST['status']), clean($_POST['remarks'])]);
    json_response(["success" => true, "message" => "Service job card created"]);
}

if ($action === 'update') {
    $stmt = $pdo->prepare("UPDATE services SET vehicle_id=?, complaint=?, mechanic=?, service_date=?, expected_delivery=?, status=?, remarks=? WHERE service_id=?");
    $stmt->execute([(int)$_POST['vehicle_id'], clean($_POST['complaint']), clean($_POST['mechanic']), clean($_POST['service_date']), clean($_POST['expected_delivery']), clean($_POST['status']), clean($_POST['remarks']), (int)$_POST['service_id']]);
    json_response(["success" => true, "message" => "Service updated"]);
}

if ($action === 'delete') {
    $stmt = $pdo->prepare("DELETE FROM services WHERE service_id=?");
    $stmt->execute([(int)$_POST['service_id']]);
    json_response(["success" => true, "message" => "Service deleted"]);
}

json_response(["success" => false, "message" => "Invalid action"], 400);
?>
