<?php
require_once __DIR__ . '/../config.php';
header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);
$name = trim($input['name'] ?? '');
$email = trim($input['email'] ?? '');
$order_number = trim($input['order_number'] ?? '');
$message = trim($input['message'] ?? '');

if (!$name || !$email || !$message) {
    http_response_code(400);
    echo json_encode(['error' => 'Name, email, and message are required']);
    exit;
}

// Save ticket
$pdo = db();
$stmt = $pdo->prepare('INSERT INTO support_tickets (name, email, order_number, message) VALUES (?, ?, ?, ?)');
$stmt->execute([$name, $email, $order_number ?: null, $message]);

// Attempt to email admin (per brief this was problematic; keep minimal mail() attempt)
$admin_email = getenv('ADMIN_EMAIL') ?: 'admin@example.com';
$subject = "Support ticket from $name" . ($order_number ? " (Order: $order_number)" : "");
$headers = "From: no-reply@baweed.local\r\nReply-To: $email\r\nContent-Type: text/plain; charset=UTF-8";
$mail_ok = @mail($admin_email, $subject, $message, $headers);

echo json_encode(['ok' => true, 'emailed' => $mail_ok ? true : false]);
?>