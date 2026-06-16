<?php
session_start();
require 'db_connect.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode([]);
    exit;
}

$user_id = $_SESSION['user_id'];

$stmt = $pdo->prepare("
    SELECT 
        p.id AS auction_id,
        p.name AS part_name,
        b.bid_amount AS winning_bid,
        b.created_at AS date_won
    FROM bids b
    JOIN parts p ON p.id = b.part_id
    WHERE b.id IN (
        SELECT MAX(id)
        FROM bids
        GROUP BY part_id
    )
    AND b.user_id = ?
    ORDER BY b.created_at DESC
");

$stmt->execute([$user_id]);

echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));