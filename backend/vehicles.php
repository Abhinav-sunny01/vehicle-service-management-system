<?php
require_once 'config.php';
require_login();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->query("SELECT v.*, c.name AS customer_name, c.phone
                         FROM vehicles v
                         JOIN customers c ON v.customer_id = c.customer_id
                         ORDER BY v.vehicle_id DESC");
    json_response(["success" => true, "vehicles" => $stmt->fetchAll()]);
}

$action = $_POST['action'] ?? 'create';

try {
    if ($action === 'create') {
        $stmt = $pdo->prepare("INSERT INTO vehicles (customer_id, reg_no, manufacturer, model, year, fuel_type) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([(int)$_POST['customer_id'], strtoupper(clean($_POST['reg_no'])), clean($_POST['manufacturer']), clean($_POST['model']), (int)$_POST['year'], clean($_POST['fuel_type'])]);
        json_response(["success" => true, "message" => "Vehicle added"]);
    }

    if ($action === 'update') {
        $stmt = $pdo->prepare("UPDATE vehicles SET customer_id=?, reg_no=?, manufacturer=?, model=?, year=?, fuel_type=? WHERE vehicle_id=?");
        $stmt->execute([(int)$_POST['customer_id'], strtoupper(clean($_POST['reg_no'])), clean($_POST['manufacturer']), clean($_POST['model']), (int)$_POST['year'], clean($_POST['fuel_type']), (int)$_POST['vehicle_id']]);
        json_response(["success" => true, "message" => "Vehicle updated"]);
    }

    if ($action === 'delete') {
        $stmt = $pdo->prepare("DELETE FROM vehicles WHERE vehicle_id=?");
        $stmt->execute([(int)$_POST['vehicle_id']]);
        json_response(["success" => true, "message" => "Vehicle deleted"]);
    }
} catch (PDOException $e) {
    json_response(["success" => false, "message" => "Vehicle number already exists or invalid data"], 400);
}

json_response(["success" => false, "message" => "Invalid action"], 400);
?>
