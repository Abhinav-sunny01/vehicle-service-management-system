<?php
require_once 'config.php';
require_login();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $search = clean($_GET['search'] ?? '');
    if ($search !== '') {
        $stmt = $pdo->prepare("SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ? ORDER BY customer_id DESC");
        $stmt->execute(["%$search%", "%$search%"]);
    } else {
        $stmt = $pdo->query("SELECT * FROM customers ORDER BY customer_id DESC");
    }
    json_response(["success" => true, "customers" => $stmt->fetchAll()]);
}

$action = $_POST['action'] ?? 'create';

if ($action === 'create') {
    $stmt = $pdo->prepare("INSERT INTO customers (name, phone, email, address) VALUES (?, ?, ?, ?)");
    $stmt->execute([clean($_POST['name']), clean($_POST['phone']), clean($_POST['email']), clean($_POST['address'])]);
    json_response(["success" => true, "message" => "Customer added"]);
}

if ($action === 'update') {
    $stmt = $pdo->prepare("UPDATE customers SET name=?, phone=?, email=?, address=? WHERE customer_id=?");
    $stmt->execute([clean($_POST['name']), clean($_POST['phone']), clean($_POST['email']), clean($_POST['address']), (int)$_POST['customer_id']]);
    json_response(["success" => true, "message" => "Customer updated"]);
}

if ($action === 'delete') {
    $stmt = $pdo->prepare("DELETE FROM customers WHERE customer_id=?");
    $stmt->execute([(int)$_POST['customer_id']]);
    json_response(["success" => true, "message" => "Customer deleted"]);
}

json_response(["success" => false, "message" => "Invalid action"], 400);
?>
