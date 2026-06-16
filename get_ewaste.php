<?php
header('Content-Type: application/json');
require 'db_connect.php';

try {
    $stmt = $pdo->query("
        SELECT
            e.id,
            e.user_id,
            e.email,
            e.phone,
            e.device_list,
            e.disposal_method,
            e.pickup_address,
            e.preferred_date,
            u.username
        FROM ewaste_requests e
        LEFT JOIN users u ON e.user_id = u.id
        ORDER BY e.id DESC
    ");
    $requests = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'data'    => $requests,
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error'   => $e->getMessage(),
    ]);
}
?>
