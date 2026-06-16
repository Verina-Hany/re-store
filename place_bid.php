<?php
session_start();
require 'db_connect.php';
$user_id = $_SESSION['user_id'];
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Please login first'
    ]);
    exit;
}

$user_id = $_SESSION['user_id'];

$part_id = $_POST['part_id'] ?? null;
$bid_amount = $_POST['bid_amount'] ?? null;

if (!$part_id || !$bid_amount) {
    echo json_encode([
        'success' => false,
        'message' => 'Missing data'
    ]);
    exit;
}

$stmt = $pdo->prepare("
    SELECT current_bid, end_time, status
    FROM parts
    WHERE id = ?
");

$stmt->execute([$part_id]);
$part = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$part) {
    echo json_encode([
        'success' => false,
        'message' => 'Auction not found'
    ]);
    exit;
}

if ($part['status'] !== 'active') {
    echo json_encode([
        'success' => false,
        'message' => 'Auction ended'
    ]);
    exit;
}

if (strtotime($part['end_time']) <= time()) {
    echo json_encode([
        'success' => false,
        'message' => 'Auction expired'
    ]);
    exit;
}

$min_bid = $part['current_bid'] + 5;

if ($bid_amount < $min_bid) {
    echo json_encode([
        'success' => false,
        'message' => 'Bid must be at least $' . $min_bid
    ]);
    exit;
}

$pdo->beginTransaction();

try {

    $insertBid = $pdo->prepare("
        INSERT INTO bids (part_id, user_id, bid_amount)
        VALUES (?, ?, ?)
    ");

    $insertBid->execute([
        $part_id,
        $user_id,
        $bid_amount
    ]);

    $updatePart = $pdo->prepare("
        UPDATE parts
        SET current_bid = ?,
            bids_count = bids_count + 1
        WHERE id = ?
    ");

    $updatePart->execute([
        $bid_amount,
        $part_id
    ]);

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'newBid' => $bid_amount
    ]);

} catch (Exception $e) {

    $pdo->rollBack();

    echo json_encode([
        'success' => false,
        'message' => 'Database error'
    ]);
}