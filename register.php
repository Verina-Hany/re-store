<?php
require 'db_connect.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    // 1. Get form data (MATCHES YOUR INPUT NAMES)
    $name     = trim($_POST['name']);
    $email    = trim($_POST['email']);
    $password = $_POST['password'];

// 2. Basic validation
    if (empty($name) || empty($email) || empty($password)) {
        die("All fields are required");
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        die("Invalid email format");
    }

    if (strlen($password) < 6) {
        die("Password must be at least 6 characters");
    }

    // 3. Check if email already exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);

    if ($stmt->fetch()) {
        die("Email already registered");
    }

    // 4. Hash password
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    // 5. Insert user into database
    $stmt = $pdo->prepare("
        INSERT INTO users (username, email, password)
        VALUES (?, ?, ?)
    ");

    $stmt->execute([$name, $email, $hashedPassword]);

    // 6. Redirect to login page
    header("Location: login.html");
    exit();
}
?>