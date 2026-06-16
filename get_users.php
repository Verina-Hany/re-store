<?php
header("Content-Type: application/json");
require "db_connect.php";

try {
    $stmt = $pdo->prepare("
    SELECT id, username, email, role, created_at
    FROM users
    WHERE role = 'user'
    ORDER BY id DESC
");
    $stmt->execute();

    $users = $stmt->fetchAll();

    echo json_encode([
        "success" => true,
        "data" => $users
    ]);

} catch (Exception $e) {
    echo json_encode([
        "success" => false,
        "error" => $e->getMessage()
    ]);
}
?>