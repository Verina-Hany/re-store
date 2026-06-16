<?php
header('Content-Type: application/json');
require 'db_connect.php';

try {
    $stmt = $pdo->query("SELECT * FROM parts ORDER BY id DESC");
    $parts = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $bidStmt = $pdo->prepare("
        SELECT b.bid_amount, b.created_at, u.username
        FROM bids b
        JOIN users u ON u.id = b.user_id
        WHERE b.part_id = ?
        ORDER BY b.created_at ASC
    ");

    $auctions = [];

    foreach ($parts as $part) {
        $bidStmt->execute([$part['id']]);
        $bidRows = $bidStmt->fetchAll(PDO::FETCH_ASSOC);

        $bids = array_map(function ($bid) {
            return [
                'user'   => $bid['username'],
                'amount' => (float) $bid['bid_amount'],
                'time'   => $bid['created_at'],
            ];
        }, $bidRows);

        $endTime   = $part['end_time'];
        $isExpired = strtotime($endTime) <= time();
        $status    = ($part['status'] === 'ended' || $isExpired) ? 'ended' : 'active';

        $winner = null;
        if ($status === 'ended' && count($bids) > 0) {
            usort($bids, fn($a, $b) => $b['amount'] <=> $a['amount']);
            $winner = $bids[0]['user'];
        }

        $auctions[] = [
            'id'          => (int) $part['id'],
            'name'        => $part['name'],
            'description' => $part['description'],
            'image'       => $part['image'],
            'condition'   => $part['condition'],
            'startingBid' => (float) $part['starting_bid'],
            'currentBid'  => (float) $part['current_bid'],
            'bidsCount'   => (int) $part['bids_count'],
            'endsAt'      => $endTime,
            'status'      => $status,
            'bids'        => $bids,
            'winner'      => $winner,
        ];
    }

    echo json_encode([
        'success' => true,
        'data'    => $auctions,
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error'   => $e->getMessage(),
    ]);
}
?>
