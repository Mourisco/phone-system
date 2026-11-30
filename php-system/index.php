<?php
declare(strict_types=1);
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <title>Meridian Mobile — iPhones &amp; All Varieties of Phones</title>
  <link rel="stylesheet" href="assets/css/styles.css" />
</head>
<body>
  <header class="topbar">
    <a href="index.php" class="brand">Meridian Mobile</a>
    <nav class="nav-links">
      <a href="#catalog">All Phones</a>
      <a href="#compare">Compare</a>
      <a href="#track-order">Track Order</a>
      <a href="admin.php">Seller Desk</a>
    </nav>
    <button id="open-bag-btn" class="btn-primary" type="button">
      Bag (<span id="bag-count">0</span>)
    </button>
  </header>

  <main class="container">
    <section class="hero">
      <div class="hero-copy">
        <p class="kicker">Unlocked Hardware · 24-Month Warranty</p>
        <h1>Every Form Factor, Built to Last.</h1>
        <p class="lead">
          From Grade 5 titanium flagships and book-style foldables to IP69K rugged field phones, 165Hz gaming devices, and tactile 4G classics.
        </p>
        <div class="hero-actions">
          <a href="#catalog" class="btn-primary">Explore Catalog</a>
          <a href="#compare" class="btn-secondary">Compare Devices</a>
        </div>
      </div>
    </section>

    <section id="catalog" class="catalog-section">
      <div class="toolbar">
        <div class="category-tabs" id="category-tabs">
          <button class="tab active" data-category="All" type="button">All Varieties</button>
          <button class="tab" data-category="iPhone" type="button">iPhone</button>
          <button class="tab" data-category="Flagship" type="button">Flagship</button>
          <button class="tab" data-category="Foldable" type="button">Foldable</button>
          <button class="tab" data-category="Rugged" type="button">Rugged</button>
          <button class="tab" data-category="Gaming" type="button">Gaming</button>
          <button class="tab" data-category="Compact" type="button">Compact</button>
          <button class="tab" data-category="Classic" type="button">Classic</button>
        </div>
        <div class="filters">
          <input id="search-input" type="search" placeholder="Search model, chip, or brand..." />
          <select id="sort-select">
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div id="phone-grid" class="phone-grid"></div>
    </section>

    <section id="compare" class="compare-section">
      <h2>Side-by-Side Spec Comparison</h2>
      <p class="muted">Select up to 3 phones from the catalog to compare display, silicon, camera, battery, and price.</p>
      <div id="compare-table-wrap"></div>
    </section>

    <section id="track-order" class="track-section">
      <h2>Track Your Order</h2>
      <form id="track-form" class="track-form">
        <input id="track-input" type="text" placeholder="Enter Order # (e.g. MRD-1042)" required />
        <button class="btn-primary" type="submit">Lookup Order</button>
      </form>
      <div id="track-result"></div>
    </section>
  </main>

  <aside id="bag-drawer" class="drawer hidden" aria-label="Shopping Bag">
    <div class="drawer-header">
      <h2>Shopping Bag</h2>
      <button id="close-bag-btn" type="button" class="btn-text">Close</button>
    </div>
    <div id="bag-items" class="drawer-body"></div>
    <form id="checkout-form" class="checkout-form">
      <div id="bag-totals" class="totals"></div>
      <input name="customer_name" type="text" placeholder="Full Name" required />
      <input name="customer_email" type="email" placeholder="Email Address" required />
      <input name="customer_phone" type="tel" placeholder="Phone Number" required />
      <input name="shipping_address" type="text" placeholder="Street Address & City" required />
      <input name="postal_code" type="text" placeholder="Postal Code" required />
      <select name="payment_method">
        <option value="Apple Pay">Apple Pay</option>
        <option value="Card">Credit / Debit Card</option>
        <option value="Cash on Delivery">Cash on Delivery (COD)</option>
        <option value="Bank Transfer">Bank Transfer</option>
      </select>
      <button type="submit" class="btn-primary full-width">Place Order</button>
    </form>
  </aside>

  <script src="assets/js/app.js"></script>
</body>
</html>
