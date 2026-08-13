<?php
require_once 'config.php';
require_login();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->query("SELECT b.*, s.status, v.reg_no, v.model, c.name AS customer_name
                         FROM bills b
                         JOIN services s ON b.service_id = s.service_id
                         JOIN vehicles v ON s.vehicle_id = v.vehicle_id
                         JOIN customers c ON v.customer_id = c.customer_id
                         ORDER BY b.bill_id DESC");
    json_response(["success" => true, "bills" => $stmt->fetchAll()]);
}

$action = $_POST['action'] ?? 'create';

try {
    if ($action === 'create') {
        $parts = (float)($_POST['parts_charge'] ?? 0);
        $labour = (float)($_POST['labour_charge'] ?? 0);
        $discount = (float)($_POST['discount'] ?? 0);
        $total = $parts + $labour - $discount;
        if ($total < 0) $total = 0;
        $stmt = $pdo->prepare("INSERT INTO bills (service_id, parts_charge, labour_charge, discount, total_amount, bill_date) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([(int)$_POST['service_id'], $parts, $labour, $discount, $total, clean($_POST['bill_date'])]);
        $pdo->prepare("UPDATE services SET status='Delivered' WHERE service_id=?")->execute([(int)$_POST['service_id']]);
        json_response(["success" => true, "message" => "Bill generated"]);
    }

    if ($action === 'delete') {
        $stmt = $pdo->prepare("DELETE FROM bills WHERE bill_id=?");
        $stmt->execute([(int)$_POST['bill_id']]);
        json_response(["success" => true, "message" => "Bill deleted"]);
    }
} catch (PDOException $e) {
    json_response(["success" => false, "message" => "Bill already exists for this service"], 400);
}

json_response(["success" => false, "message" => "Invalid action"], 400);
?>
