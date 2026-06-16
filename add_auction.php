<?php
session_start();
header('Content-Type: application/json');
require 'db_connect.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Please log in to create an auction.']);
    exit;
}

function saveAuctionImage(): string
{
    $default = 'imgs/hompage/repair.png';

    if (!isset($_FILES['image']) || $_FILES['image']['error'] === UPLOAD_ERR_NO_FILE) {
        return $default;
    }

    $file = $_FILES['image'];

    if ($file['error'] !== UPLOAD_ERR_OK) {
        throw new Exception('Image upload failed. Please try a smaller file or a different image.');
    }

    $allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime  = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);

    if (!in_array($mime, $allowed_types, true)) {
        throw new Exception('Only JPG, PNG, GIF, and WEBP images are allowed.');
    }

    if ($file['size'] > 5 * 1024 * 1024) {
        throw new Exception('Image must be smaller than 5MB.');
    }

    $upload_dir = 'uploads/auctions/';
    if (!is_dir($upload_dir) && !mkdir($upload_dir, 0755, true)) {
        throw new Exception('Could not create upload folder.');
    }

    $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $safe_ext  = preg_replace('/[^a-zA-Z0-9]/', '', strtolower($extension));
    if ($safe_ext === '') {
        $safe_ext = 'jpg';
    }

    $new_name    = uniqid('auction_', true) . '.' . $safe_ext;
    $destination = $upload_dir . $new_name;

    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        throw new Exception('Failed to save uploaded image.');
    }

    return $destination;
}

try {
    $name         = trim($_POST['name'] ?? '');
    $description  = trim($_POST['description'] ?? '');
    $condition    = trim($_POST['condition'] ?? '');
    $starting_bid = (float) ($_POST['starting_bid'] ?? 0);
    $endTimestamp = strtotime($_POST['end_time'] ?? '');
    if ($name === '' || $description === '' || $condition === '' || $starting_bid <= 0 || $endTimestamp === false) {
        echo json_encode(['success' => false, 'error' => 'Please fill in all required fields.']);
        exit;
    }

    $end_time = date('Y-m-d H:i:s', $endTimestamp);
    $image = saveAuctionImage();

    $stmt = $pdo->prepare("
        INSERT INTO parts
        (name, description, image, `condition`, starting_bid, current_bid, bids_count, end_time, status)
        VALUES (?, ?, ?, ?, ?, ?, 0, ?, 'active')
    ");

    $stmt->execute([
        $name,
        $description,
        $image,
        $condition,
        $starting_bid,
        $starting_bid,
        $end_time,
    ]);

    echo json_encode([
        'success' => true,
        'image'   => $image,
    ]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>
