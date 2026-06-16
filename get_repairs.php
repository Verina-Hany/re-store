<?php
header('Content-Type: application/json');
require 'db_connect.php';

try {
    $stmt = $pdo->query("
        SELECT id, full_name, email, phone, device_model, issue_type, appointment_date, issue_desc, status
        FROM repair_requests
        ORDER BY id DESC
    ");
    $requests = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($requests as &$request) {
        if (empty($request['status'])) {
            $request['status'] = 'Pending';
        }
    }
    unset($request);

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
