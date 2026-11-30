<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    $pdo = Database::connect();

    if ($method === 'GET') {
        $orderNumber = trim((string)($_GET['order_number'] ?? ''));

        if ($orderNumber !== '') {
            $stmt = $pdo->prepare('SELECT * FROM orders WHERE order_number = :num LIMIT 1');
            $stmt->execute([':num' => $orderNumber]);
            $order = $stmt->fetch();
            if (!$order) {
                Database::jsonResponse(['error' => 'Order not found'], 404);
            }
            $itemsStmt = $pdo->prepare('SELECT * FROM order_items WHERE order_id = :oid');
            $itemsStmt->execute([':oid' => $order['id']]);
            $order['items'] = $itemsStmt->fetchAll();
            Database::jsonResponse(['order' => $order]);
        }

        $orders = $pdo->query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 50')->fetchAll();
        $itemsStmt = $pdo->prepare('SELECT * FROM order_items WHERE order_id = :oid');
        foreach ($orders as &$order) {
            $itemsStmt->execute([':oid' => $order['id']]);
            $order['items'] = $itemsStmt->fetchAll();
        }
        Database::jsonResponse(['orders' => $orders]);
    }

    if ($method === 'POST') {
        $input = json_decode(file_get_contents('php://input') ?: '{}', true);
        $items = $input['items'] ?? [];
        if (!is_array($items) || count($items) === 0) {
            Database::jsonResponse(['error' => 'Cart cannot be empty'], 422);
        }

        $required = ['customer_name', 'customer_email', 'customer_phone', 'shipping_address', 'postal_code'];
        foreach ($required as $field) {
            if (trim((string)($input[$field] ?? '')) === '') {
                Database::jsonResponse(['error' => "Missing customer field: {$field}"], 422);
            }
        }

        $pdo->beginTransaction();

        $subtotal = 0.0;
        $verifiedItems = [];

        $lockStmt = $pdo->prepare('SELECT id, name, base_price, stock, storage_options_json FROM phones WHERE id = :id FOR UPDATE');
        $deductStmt = $pdo->prepare('UPDATE phones SET stock = stock - :qty WHERE id = :id');

        foreach ($items as $item) {
            $phoneId = (int)($item['phone_id'] ?? 0);
            $qty = max(1, (int)($item['quantity'] ?? 1));
            $storageLabel = trim((string)($item['selected_storage'] ?? ''));
            $finishName = trim((string)($item['selected_finish'] ?? 'Standard'));

            $lockStmt->execute([':id' => $phoneId]);
            $phone = $lockStmt->fetch();
            if (!$phone) {
                $pdo->rollBack();
                Database::jsonResponse(['error' => "Phone #{$phoneId} not found"], 404);
            }
            if ((int)$phone['stock'] < $qty) {
                $pdo->rollBack();
                Database::jsonResponse(['error' => "Insufficient stock for {$phone['name']}"], 409);
            }

            $storageOptions = json_decode((string)$phone['storage_options_json'], true) ?: [];
            $delta = 0.0;
            foreach ($storageOptions as $opt) {
                if (($opt['label'] ?? '') === $storageLabel) {
                    $delta = (float)($opt['delta'] ?? 0);
                    break;
                }
            }

            $unitPrice = (float)$phone['base_price'] + $delta;
            $subtotal += $unitPrice * $qty;

            $deductStmt->execute([':qty' => $qty, ':id' => $phoneId]);

            $verifiedItems[] = [
                'phone_id' => $phoneId,
                'phone_name' => $phone['name'],
                'selected_finish' => $finishName,
                'selected_storage' => $storageLabel ?: 'Standard',
                'unit_price' => $unitPrice,
                'quantity' => $qty,
            ];
        }

        $shippingFee = $subtotal >= 500 ? 0.00 : 19.00;
        $taxAmount = round($subtotal * 0.08, 2);
        $totalAmount = round($subtotal + $shippingFee + $taxAmount, 2);
        $orderNumber = 'MRD-' . random_int(1000, 9999);

        $orderStmt = $pdo->prepare(
            'INSERT INTO orders (order_number, customer_name, customer_email, customer_phone, shipping_address, postal_code, payment_method, subtotal, shipping_fee, tax_amount, total_amount, status)
             VALUES (:order_number, :name, :email, :phone, :address, :postal, :payment, :subtotal, :shipping, :tax, :total, "Confirmed")'
        );
        $orderStmt->execute([
            ':order_number' => $orderNumber,
            ':name' => trim((string)$input['customer_name']),
            ':email' => trim((string)$input['customer_email']),
            ':phone' => trim((string)$input['customer_phone']),
            ':address' => trim((string)$input['shipping_address']),
            ':postal' => trim((string)$input['postal_code']),
            ':payment' => trim((string)($input['payment_method'] ?? 'Card')),
            ':subtotal' => $subtotal,
            ':shipping' => $shippingFee,
            ':tax' => $taxAmount,
            ':total' => $totalAmount,
        ]);

        $orderId = (int)$pdo->lastInsertId();
        $itemInsert = $pdo->prepare(
            'INSERT INTO order_items (order_id, phone_id, phone_name, selected_finish, selected_storage, unit_price, quantity)
             VALUES (:order_id, :phone_id, :phone_name, :finish, :storage, :price, :qty)'
        );

        foreach ($verifiedItems as $vi) {
            $itemInsert->execute([
                ':order_id' => $orderId,
                ':phone_id' => $vi['phone_id'],
                ':phone_name' => $vi['phone_name'],
                ':finish' => $vi['selected_finish'],
                ':storage' => $vi['selected_storage'],
                ':price' => $vi['unit_price'],
                ':qty' => $vi['quantity'],
            ]);
        }

        $pdo->commit();

        Database::jsonResponse([
            'order' => [
                'order_number' => $orderNumber,
                'status' => 'Confirmed',
                'subtotal' => $subtotal,
                'shipping_fee' => $shippingFee,
                'tax_amount' => $taxAmount,
                'total_amount' => $totalAmount,
                'items' => $verifiedItems,
            ]
        ], 201);
    }

    if ($method === 'PATCH') {
        $input = json_decode(file_get_contents('php://input') ?: '{}', true);
        $orderNumber = trim((string)($input['order_number'] ?? ''));
        $status = trim((string)($input['status'] ?? ''));
        $allowed = ['Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

        if ($orderNumber === '' || !in_array($status, $allowed, true)) {
            Database::jsonResponse(['error' => 'Invalid order number or status'], 422);
        }

        $stmt = $pdo->prepare('UPDATE orders SET status = :status WHERE order_number = :num');
        $stmt->execute([':status' => $status, ':num' => $orderNumber]);
        Database::jsonResponse(['message' => 'Order status updated']);
    }

    Database::jsonResponse(['error' => 'Method not allowed'], 405);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    Database::jsonResponse(['error' => 'Order processing failed', 'detail' => $e->getMessage()], 500);
}
