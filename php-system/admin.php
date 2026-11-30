<?php
declare(strict_types=1);
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Seller Desk — Meridian Mobile</title>
  <link rel="stylesheet" href="assets/css/styles.css" />
</head>
<body>
  <header class="topbar">
    <a href="index.php" class="brand">Meridian Mobile</a>
    <nav class="nav-links">
      <a href="index.php">Storefront</a>
      <a href="#inventory">Inventory</a>
      <a href="#orders">Orders</a>
    </nav>
    <a href="index.php" class="btn-secondary">Back to Store</a>
  </header>

  <main class="container">
    <section id="inventory" class="admin-section">
      <h1>Add New Phone Model</h1>
      <form id="add-phone-form" class="admin-form">
        <input name="sku" placeholder="SKU (e.g. MRD-FLG-20)" required />
        <input name="brand" placeholder="Brand" required />
        <input name="name" placeholder="Model Name" required />
        <select name="category">
          <option value="iPhone">iPhone</option>
          <option value="Flagship">Flagship</option>
          <option value="Foldable">Foldable</option>
          <option value="Rugged">Rugged</option>
          <option value="Gaming">Gaming</option>
          <option value="Compact">Compact</option>
          <option value="Classic">Classic</option>
        </select>
        <input name="base_price" type="number" step="0.01" placeholder="Price (USD)" required />
        <input name="stock" type="number" placeholder="Initial Stock" required />
        <input name="display_spec" placeholder="Display (e.g. 6.7 OLED 120Hz)" required />
        <input name="processor_spec" placeholder="Processor" required />
        <input name="camera_spec" placeholder="Camera" required />
        <input name="battery_spec" placeholder="Battery" required />
        <input name="durability_spec" placeholder="Durability (e.g. IP68)" required />
        <textarea name="summary" placeholder="Short technical overview..." required></textarea>
        <button type="submit" class="btn-primary">Save Phone to Catalog</button>
      </form>

      <h2>Current Inventory</h2>
      <div id="admin-inventory-table"></div>
    </section>

    <section id="orders" class="admin-section">
      <h2>Customer Orders</h2>
      <div id="admin-orders-table"></div>
    </section>
  </main>

  <script>
    async function loadAdmin() {
      const [pRes, oRes] = await Promise.all([
        fetch('api/phones.php'),
        fetch('api/orders.php')
      ]);
      const pData = await pRes.json();
      const oData = await oRes.json();

      const invWrap = document.getElementById('admin-inventory-table');
      invWrap.innerHTML = (pData.phones || []).map(p => `
        <div class="admin-row">
          <div><strong>${p.brand} ${p.name}</strong> · ${p.category} · SKU ${p.sku}</div>
          <div>
            Price: $<input type="number" value="${p.base_price}" onchange="updatePhone(${p.id}, {base_price: this.value})" />
            Stock: <input type="number" value="${p.stock}" onchange="updatePhone(${p.id}, {stock: this.value})" />
            <button type="button" onclick="deletePhone(${p.id})">Remove</button>
          </div>
        </div>
      `).join('');

      const ordWrap = document.getElementById('admin-orders-table');
      ordWrap.innerHTML = (oData.orders || []).map(o => `
        <div class="admin-row">
          <div><strong>${o.order_number}</strong> · ${o.customer_name} · $${Number(o.total_amount).toFixed(2)} (${o.payment_method})</div>
          <select onchange="updateOrder('${o.order_number}', this.value)">
            ${['Confirmed','Packed','Shipped','Delivered','Cancelled'].map(s => `<option ${o.status===s?'selected':''}>${s}</option>`).join('')}
          </select>
        </div>
      `).join('');
    }

    async function updatePhone(id, body) {
      await fetch('api/phones.php', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ id, ...body })
      });
    }

    async function deletePhone(id) {
      await fetch('api/phones.php?id=' + id, { method: 'DELETE' });
      loadAdmin();
    }

    async function updateOrder(order_number, status) {
      await fetch('api/orders.php', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ order_number, status })
      });
    }

    document.getElementById('add-phone-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      await fetch('api/phones.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(Object.fromEntries(fd.entries()))
      });
      e.target.reset();
      loadAdmin();
    });

    loadAdmin();
  </script>
</body>
</html>
