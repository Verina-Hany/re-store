<?php

require 'db_connect.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    // 1. Get data from form
    $email = trim($_POST['email']);
    $newPassword = $_POST['newPassword'];
    $confirmPassword = $_POST['confirmPassword'];

    // 2. Check if fields are empty
    if (empty($email) || empty($newPassword) || empty($confirmPassword)) {
        die("All fields are required");
    }

    // 3. Check if passwords match
    if ($newPassword !== $confirmPassword) {
        die("Passwords do not match");
    }

    // 4. Check password strength
    if (strlen($newPassword) < 6) {
        die("Password must be at least 6 characters long");
    }

    // 5. Check if email exists in database
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);

    $user = $stmt->fetch();

    if (!$user) {
        die("No account found with this email");
    }

    // 6. Hash the new password (VERY IMPORTANT)
    $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);

    // 7. Update password in database
    $stmt = $pdo->prepare("UPDATE users SET password = ? WHERE email = ?");
    $stmt->execute([$hashedPassword, $email]);

    // 8. Redirect to login page
    header("Location: login.html");
    exit();

}

?>