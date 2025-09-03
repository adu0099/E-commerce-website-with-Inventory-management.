<?php
require_once __DIR__ . '/../../config.php';
header('Content-Type: application/json');
require_admin();

$input = json_decode(file_get_contents('php://input'), true);
$name = trim($input['name'] ?? '');
$description = trim($input['description'] ?? '');
$price = (float)($input['price'] ?? 0);
$image = trim($input['image'] ?? '');
$quantity = (int)($input['quantity'] ?? 0);

if (!$name || $price <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Name and positive price are required']);
    exit;
}

$pdo = db();
$stmt = $pdo->prepare('INSERT INTO products (name, description, price, image) VALUES (?, ?, ?, ?)');
$stmt->execute([$name, $description, $price, $image ?: null]);
$pid = $pdo->lastInsertId();

$inv = $pdo->prepare('INSERT INTO inventory (product_id, quantity) VALUES (?, ?)');
$inv->execute([$pid, max(0, $quantity)]);

echo json_encode(['ok' => true, 'product_id' => $pid]);
?>