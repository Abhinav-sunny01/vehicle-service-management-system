<?php
require_once 'config.php';
$action = $_REQUEST['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'me') {
    if (isset($_SESSION['user_id'])) {
        json_response([
            "success" => true,
            "user" => [
                "id" => $_SESSION['user_id'],
                "name" => $_SESSION['name'],
                "email" => $_SESSION['email'],
                "role" => $_SESSION['role']
            ]
        ]);
    }
    json_response(["success" => false, "message" => "not_logged_in"], 401);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(["success" => false, "message" => "Invalid request"], 405);
}

if ($action === 'login') {
    $email = clean($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if ($email === '' || $password === '') {
        json_response(["success" => false, "message" => "Enter email and password"], 400);
    }

    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password'])) {
        $_SESSION['user_id'] = $user['user_id'];
        $_SESSION['name'] = $user['name'];
        $_SESSION['email'] = $user['email'];
        $_SESSION['role'] = $user['role'];
        json_response(["success" => true, "message" => "Login successful"]);
    }
    json_response(["success" => false, "message" => "Invalid email or password. If this is your first run, open backend/setup.php once."], 401);
}

if ($action === 'register') {
    $name = clean($_POST['name'] ?? '');
    $email = clean($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if ($name === '' || $email === '' || strlen($password) < 6) {
        json_response(["success" => false, "message" => "Enter name, email and password with minimum 6 characters"], 400);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    try {
        $stmt = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'staff')");
        $stmt->execute([$name, $email, $hash]);
        json_response(["success" => true, "message" => "Registration successful. Please login."]);
    } catch (PDOException $e) {
        json_response(["success" => false, "message" => "Email already exists"], 400);
    }
}

if ($action === 'logout') {
    session_destroy();
    json_response(["success" => true, "message" => "Logged out"]);
}

json_response(["success" => false, "message" => "Unknown action"], 400);
?>
