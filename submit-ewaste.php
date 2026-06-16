<?php
session_start();
require 'db_connect.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$user_id         = $_SESSION['user_id'];
$email           = trim($data['email'] ?? '');
$phone           = trim($data['phone'] ?? '');
$device_list     = $data['deviceList'];
$disposal_method = $data['disposalMethod'];
$pickup_address  = $data['pickupAddress'] ?? '';
$preferred_date  = $data['preferredDate'];

if ($email === '' || $phone === '') {
    echo json_encode(['success' => false, 'message' => 'Email and phone are required.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}

try {
    $stmt = $pdo->prepare("INSERT INTO ewaste_requests 
        (user_id, email, phone, device_list, disposal_method, pickup_address, preferred_date) 
        VALUES (?, ?, ?, ?, ?, ?, ?)");

    if ($stmt->execute([$user_id, $email, $phone, $device_list, $disposal_method, $pickup_address, $preferred_date])) {
        echo json_encode(['success' => true, 'message' => 'E-waste request submitted successfully!']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to submit request']);
    }
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error. Run add_ewaste_contact_columns.sql to add email and phone columns.',
    ]);
}
?>
