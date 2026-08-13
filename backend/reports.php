<?php
require_once 'config.php';
require_login();

$revenue = $pdo->query("SELECT COALESCE(SUM(total_amount),0) AS total FROM bills")->fetch()['total'];
$completed = $pdo->query("SELECT COUNT(*) AS count FROM services WHERE status='Delivered'")->fetch()['count'];
$active = $pdo->query("SELECT COUNT(*) AS count FROM services WHERE status!='Delivered'")->fetch()['count'];

$statusRows = $pdo->query("SELECT status, COUNT(*) AS count FROM services GROUP BY status ORDER BY count DESC")->fetchAll();
$dailyRevenue = $pdo->query("SELECT bill_date, SUM(total_amount) AS total FROM bills GROUP BY bill_date ORDER BY bill_date DESC LIMIT 7")->fetchAll();

json_response(["success" => true, "summary" => [
    "revenue" => $revenue,
    "completed" => $completed,
    "active" => $active
], "status" => $statusRows, "daily_revenue" => $dailyRevenue]);
?>
