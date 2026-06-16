<?php
session_start();
require 'db_connect.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    // 1. Get data from login form
    $email = trim($_POST['email']);
    $password = $_POST['password'];

    // 2. Validate inputs
   if (empty($email) || empty($password)) {
    header("Location: login.html?error=empty_fields");
    exit();
   }

  // 3. Get user from database
  $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
  $stmt->execute([$email]);
  $user = $stmt->fetch();

  // 4. Check credentials
  if (!$user || !password_verify($password, $user['password'])) {
    header("Location: login.html?error=invalid_credentials");
    exit();
  }

    // 5. Create session (LOGIN SUCCESS)
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['username'];
    $_SESSION['role'] = $user['role'];

    // 6. Redirect to market page with navbar
    echo "<script>
    localStorage.setItem('isLoggedIn','true');
    localStorage.setItem('userRole','{$user['role']}');
    window.location.href='index.php';
    </script>";

    exit();
}
?>