<?php
session_start();
require 'db_connect.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$product_id = (int) ($data['productId'] ?? 0);
$user_id = $_SESSION['user_id'];

if ($product_id === 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid product']);
    exit;
}

$check = $pdo->prepare("SELECT id FROM cart WHERE user_id = ? AND product_id = ?");
$check->execute([$user_id, $product_id]);

if ($check->fetch()) {
    echo json_encode(['success' => false, 'message' => 'Already in cart']);
    exit;
}

$stmt = $pdo->prepare("INSERT INTO cart (user_id, product_id) VALUES (?, ?)");

if ($stmt->execute([$user_id, $product_id])) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to add']);
}
?>
