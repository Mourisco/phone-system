<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    $pdo = Database::connect();

    if ($method === 'GET') {
        $category = trim((string)($_GET['category'] ?? ''));
        $brand = trim((string)($_GET['brand'] ?? ''));
        $condition = trim((string)($_GET['condition'] ?? ''));
        $search = trim((string)($_GET['q'] ?? ''));
        $sort = trim((string)($_GET['sort'] ?? 'featured'));

        $where = [];
        $params = [];

        if ($category !== '' && $category !== 'All') {
            $where[] = 'category = :category';
            $params[':category'] = $category;
        }
        if ($brand !== '' && $brand !== 'All') {
            $where[] = 'brand = :brand';
            $params[':brand'] = $brand;
        }
        if ($condition !== '' && $condition !== 'All') {
            $where[] = 'condition_type = :condition';
            $params[':condition'] = $condition;
        }
        if ($search !== '') {
            $where[] = '(name LIKE :search OR brand LIKE :search OR summary LIKE :search OR processor_spec LIKE :search)';
            $params[':search'] = '%' . $search . '%';
        }

        $orderSql = match ($sort) {
            'price_asc' => 'base_price ASC',
            'price_desc' => 'base_price DESC',
            'stock_desc' => 'stock DESC',
            default => 'is_featured DESC, id ASC',
        };

        $sql = 'SELECT * FROM phones'
            . (count($where) > 0 ? ' WHERE ' . implode(' AND ', $where) : '')
            . ' ORDER BY ' . $orderSql;

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        foreach ($rows as &$row) {
            $row['id'] = (int)$row['id'];
            $row['base_price'] = (float)$row['base_price'];
            $row['stock'] = (int)$row['stock'];
            $row['is_featured'] = (bool)$row['is_featured'];
            $row['finishes'] = json_decode((string)$row['finishes_json'], true) ?: [];
            $row['storage_options'] = json_decode((string)$row['storage_options_json'], true) ?: [];
            unset($row['finishes_json'], $row['storage_options_json']);
        }

        Database::jsonResponse(['phones' => $rows]);
    }

    if ($method === 'POST') {
        $input = json_decode(file_get_contents('php://input') ?: '{}', true);
        if (!is_array($input)) {
            Database::jsonResponse(['error' => 'Invalid JSON payload'], 400);
        }

        $required = ['sku', 'brand', 'name', 'category', 'base_price', 'stock', 'display_spec', 'processor_spec', 'camera_spec', 'battery_spec', 'durability_spec', 'summary'];
        foreach ($required as $field) {
            if (!isset($input[$field]) || trim((string)$input[$field]) === '') {
                Database::jsonResponse(['error' => "Missing field: {$field}"], 422);
            }
        }

        $stmt = $pdo->prepare(
            'INSERT INTO phones (sku, brand, name, category, condition_type, base_price, stock, display_spec, processor_spec, camera_spec, battery_spec, durability_spec, summary, finishes_json, storage_options_json, is_featured)
             VALUES (:sku, :brand, :name, :category, :condition_type, :base_price, :stock, :display_spec, :processor_spec, :camera_spec, :battery_spec, :durability_spec, :summary, :finishes_json, :storage_options_json, :is_featured)'
        );

        $finishes = $input['finishes'] ?? [['name' => 'Graphite', 'hex' => '#27272A']];
        $storage = $input['storage_options'] ?? [['label' => '256 GB', 'delta' => 0]];

        $stmt->execute([
            ':sku' => trim((string)$input['sku']),
            ':brand' => trim((string)$input['brand']),
            ':name' => trim((string)$input['name']),
            ':category' => trim((string)$input['category']),
            ':condition_type' => trim((string)($input['condition_type'] ?? 'New')),
            ':base_price' => max(0, (float)$input['base_price']),
            ':stock' => max(0, (int)$input['stock']),
            ':display_spec' => trim((string)$input['display_spec']),
            ':processor_spec' => trim((string)$input['processor_spec']),
            ':camera_spec' => trim((string)$input['camera_spec']),
            ':battery_spec' => trim((string)$input['battery_spec']),
            ':durability_spec' => trim((string)$input['durability_spec']),
            ':summary' => trim((string)$input['summary']),
            ':finishes_json' => json_encode($finishes),
            ':storage_options_json' => json_encode($storage),
            ':is_featured' => !empty($input['is_featured']) ? 1 : 0,
        ]);

        Database::jsonResponse(['id' => (int)$pdo->lastInsertId(), 'message' => 'Phone added to catalog'], 201);
    }

    if ($method === 'PATCH' || $method === 'PUT') {
        $input = json_decode(file_get_contents('php://input') ?: '{}', true);
        $id = (int)($input['id'] ?? 0);
        if ($id <= 0) {
            Database::jsonResponse(['error' => 'Valid phone id required'], 422);
        }

        $fields = [];
        $params = [':id' => $id];
        if (isset($input['base_price'])) {
            $fields[] = 'base_price = :base_price';
            $params[':base_price'] = max(0, (float)$input['base_price']);
        }
        if (isset($input['stock'])) {
            $fields[] = 'stock = :stock';
            $params[':stock'] = max(0, (int)$input['stock']);
        }
        if (count($fields) === 0) {
            Database::jsonResponse(['error' => 'No updatable fields provided'], 422);
        }

        $stmt = $pdo->prepare('UPDATE phones SET ' . implode(', ', $fields) . ' WHERE id = :id');
        $stmt->execute($params);
        Database::jsonResponse(['message' => 'Inventory updated']);
    }

    if ($method === 'DELETE') {
        $id = (int)($_GET['id'] ?? 0);
        if ($id <= 0) {
            Database::jsonResponse(['error' => 'Valid phone id required'], 422);
        }
        $stmt = $pdo->prepare('DELETE FROM phones WHERE id = :id');
        $stmt->execute([':id' => $id]);
        Database::jsonResponse(['message' => 'Phone removed']);
    }

    Database::jsonResponse(['error' => 'Method not allowed'], 405);
} catch (Throwable $e) {
    Database::jsonResponse(['error' => 'Server error', 'detail' => $e->getMessage()], 500);
}
