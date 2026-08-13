<?php
session_start();

$host = "localhost";
$dbname = "vehicle_service_center";
$username = "root";
$password = "";

function json_response($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

function clean($value) {
    return trim($value ?? '');
}

try {
    // First connect to MySQL server without selecting a database, so we can show a clear error if DB is missing.
    $server = new PDO("mysql:host=$host;charset=utf8mb4", $username, $password);
    $server->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $check = $server->prepare("SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = ?");
    $check->execute([$dbname]);

    if (!$check->fetch()) {
        json_response([
            "success" => false,
            "message" => "Database not found. First open backend/setup.php in your browser or import schema.sql in phpMyAdmin."
        ], 500);
    }

    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    json_response([
        "success" => false,
        "message" => "Cannot connect to MySQL. Start MySQL in XAMPP and check backend/config.php."
    ], 500);
}

function require_login() {
    if (!isset($_SESSION['user_id'])) {
        json_response(["success" => false, "message" => "not_logged_in"], 401);
    }
}
?>
