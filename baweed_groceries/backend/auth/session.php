<?php
require_once __DIR__ . '/../config.php';
header('Content-Type: application/json');

echo json_encode([
  'user' => isset($_SESSION['user_id']) ? [
      'id' => $_SESSION['user_id'],
      'name' => $_SESSION['user_name'] ?? '',
      'email' => $_SESSION['user_email'] ?? ''
  ] : null,
  'admin' => isset($_SESSION['admin_id']) ? [
      'id' => $_SESSION['admin_id'],
      'username' => $_SESSION['admin_username'] ?? ''
  ] : null
]);
?>