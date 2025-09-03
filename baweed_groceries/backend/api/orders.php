<?php
require_once __DIR__ . '/../config.php';
header('Content-Type: application/json');
require_login();

$input = json_decode(file_get_contents('php://input'), true);
$cart = $input['cart'] ?? [];
$shipping = $input['shipping'] ?? [];

// Enforce NO guest checkout (already ensured by require_login)
if (!$cart || !$shipping) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing cart or shipping information']);
    exit;
}

$required = ['full_name','email','address_line1','city','postcode','country'];
foreach ($required as $r) {
    if (empty($shipping[$r])) {
        http_response_code(400);
        echo json_encode(['error' => "Missing required field: $r"]);
        exit;
    }
}

$pdo = db();
$pdo->beginTransaction();

try {
    // Create order
    $stmt = $pdo->prepare('INSERT INTO orders (user_id, full_name, email, address_line1, address_line2, city, postcode, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([
        $_SESSION['user_id'],
        $shipping['full_name'], $shipping['email'], $shipping['address_line1'],
        $shipping['address_line2'] ?? null, $shipping['city'], $shipping['postcode'], $shipping['country']
    ]);
    $order_id = $pdo->lastInsertId();

    // Validate products, update inventory, create order_items
    $getP = $pdo->prepare('SELECT id, price FROM products WHERE id = ?');
    $getInv = $pdo->prepare('SELECT quantity FROM inventory WHERE product_id = ? FOR UPDATE');
    $updInv = $pdo->prepare('UPDATE inventory SET quantity = quantity - ? WHERE product_id = ?');
    $addItem = $pdo->prepare('INSERT INTO order_items (order_id, product_id, quantity, price_each) VALUES (?, ?, ?, ?)');

    foreach ($cart as $item) {
        $pid = (int)($item['product_id'] ?? 0);
        $qty = (int)($item['quantity'] ?? 0);
        if ($pid <= 0 || $qty <= 0) throw new Exception('Invalid cart item');

        $getP->execute([$pid]);
        $p = $getP->fetch();
        if (!$p) throw new Exception('Product not found');

        $getInv->execute([$pid]);
        $inv = $getInv->fetch();
        $available = $inv ? (int)$inv['quantity'] : 0;
        if ($available < $qty) throw new Exception('Insufficient stock for product ID ' . $pid);

        $updInv->execute([$qty, $pid]);
        $addItem->execute([$order_id, $pid, $qty, $p['price']]);
    }

    $pdo->commit();
    echo json_encode(['ok' => true, 'order_id' => $order_id]);
} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(400);
    echo json_encode(['error' => $e->getMessage()]);
}
?>