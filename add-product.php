<?php
session_start();
header('Content-Type: application/json');
require_once 'db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request.']);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$name           = trim($_POST['p-name'] ?? '');
$category       = trim($_POST['p-category'] ?? '');
$price          = trim($_POST['p-price'] ?? '');
$condition_type = trim($_POST['p-condition'] ?? '');
$description    = trim($_POST['p-desc'] ?? '');
$user_id        = $_SESSION['user_id'];

if ($name === '' || $category === '' || $price === '' || $condition_type === '' || $description === '') {
    echo json_encode(['success' => false, 'message' => 'Please fill in all fields.']);
    exit;
}

if (!is_numeric($price) || $price <= 0) {
    echo json_encode(['success' => false, 'message' => 'Please enter a valid price.']);
    exit;
}

$image_path = null;

if (isset($_FILES['p-image']) && $_FILES['p-image']['error'] === UPLOAD_ERR_OK) {
    $file      = $_FILES['p-image'];
    $file_tmp  = $file['tmp_name'];
    $file_name = $file['name'];
    $file_size = $file['size'];
    $file_type = $file['type'];

    $allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!in_array($file_type, $allowed_types, true)) {
        echo json_encode(['success' => false, 'message' => 'Only image files are allowed.']);
        exit;
    }

    if ($file_size > 5 * 1024 * 1024) {
        echo json_encode(['success' => false, 'message' => 'Image must be smaller than 5MB.']);
        exit;
    }

    $upload_dir = 'uploads/products/';
    if (!is_dir($upload_dir)) {
        mkdir($upload_dir, 0755, true);
    }

    $new_file_name = uniqid('product_') . '_' . basename($file_name);
    $destination   = $upload_dir . $new_file_name;

    if (move_uploaded_file($file_tmp, $destination)) {
        $image_path = $destination;
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to upload image.']);
        exit;
    }
}

$sql = "INSERT INTO products (user_id, name, category, price, condition_type, description, image_path)
        VALUES (:user_id, :name, :category, :price, :condition_type, :description, :image_path)";

$stmt = $pdo->prepare($sql);
$stmt->execute([
    ':user_id'        => $user_id,
    ':name'           => $name,
    ':category'       => $category,
    ':price'          => $price,
    ':condition_type' => $condition_type,
    ':description'    => $description,
    ':image_path'     => $image_path,
]);

echo json_encode([
    'success'    => true,
    'message'    => 'Product listed successfully!',
    'product_id' => $pdo->lastInsertId(),
]);
