(() => {
  const state = {
    phones: [],
    category: 'All',
    search: '',
    sort: 'featured',
    compareIds: [],
    wishlistIds: JSON.parse(localStorage.getItem('meridian_php_wishlist') || '[]'),
    bag: JSON.parse(localStorage.getItem('meridian_php_bag') || '[]'),
  };

  const els = {
    grid: document.getElementById('phone-grid'),
    bagCount: document.getElementById('bag-count'),
    bagDrawer: document.getElementById('bag-drawer'),
    bagItems: document.getElementById('bag-items'),
    bagTotals: document.getElementById('bag-totals'),
    compareWrap: document.getElementById('compare-table-wrap'),
  };

  const escapeHtml = (str) => {
    const div = document.createElement('div');
    div.textContent = String(str ?? '');
    return div.innerHTML;
  };

  async function fetchPhones() {
    const params = new URLSearchParams({
      category: state.category,
      q: state.search,
      sort: state.sort,
    });
    const res = await fetch(`api/phones.php?${params.toString()}`);
    const data = await res.json();
    state.phones = data.phones || [];
    renderPhones();
    renderCompare();
  }

  function renderPhones() {
    if (!state.phones.length) {
      els.grid.innerHTML = '<p class="muted">No phones match your current filter.</p>';
      return;
    }

    els.grid.innerHTML = state.phones.map((p) => {
      const finish = p.finishes?.[0]?.name || 'Standard';
      const storage = p.storage_options?.[0]?.label || '128 GB';
      const inCompare = state.compareIds.includes(p.id);
      const inWishlist = state.wishlistIds.includes(p.id);
      return `
        <article class="card">
          <div class="card-media">
            <span>${escapeHtml(p.brand)} · ${escapeHtml(p.category)}</span>
            <button class="wishlist-btn ${inWishlist ? 'active' : ''}" type="button" data-wishlist="${p.id}" aria-pressed="${inWishlist}" aria-label="Toggle wishlist for ${escapeHtml(p.name)}">
              ${inWishlist ? '♥' : '♡'}
            </button>
          </div>
          <div class="card-body">
            <div class="meta">${escapeHtml(p.category)} · ${escapeHtml(p.condition_type)} · ${p.stock > 0 ? p.stock + ' in stock' : 'Sold out'}</div>
            <h3>${escapeHtml(p.brand)} ${escapeHtml(p.name)}</h3>
            <p class="muted">${escapeHtml(p.display_spec)} · ${escapeHtml(p.processor_spec)}</p>
            <div class="price">$${Number(p.base_price).toLocaleString()}</div>
            <div class="card-actions">
              <button class="btn-primary" type="button" ${p.stock <= 0 ? 'disabled' : ''} data-add="${p.id}" data-finish="${escapeHtml(finish)}" data-storage="${escapeHtml(storage)}">
                Quick Add
              </button>
              <button class="btn-secondary" type="button" data-compare="${p.id}">
                ${inCompare ? 'Comparing' : 'Compare'}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderBag() {
    localStorage.setItem('meridian_php_bag', JSON.stringify(state.bag));
    const totalCount = state.bag.reduce((sum, item) => sum + item.quantity, 0);
    els.bagCount.textContent = String(totalCount);

    if (!state.bag.length) {
      els.bagItems.innerHTML = '<p class="muted">Your shopping bag is empty.</p>';
      els.bagTotals.innerHTML = '';
      return;
    }

    let subtotal = 0;
    els.bagItems.innerHTML = state.bag.map((item, idx) => {
      subtotal += item.unit_price * item.quantity;
      return `
        <div class="admin-row">
          <div>
            <strong>${escapeHtml(item.name)}</strong>
            <div class="meta">${escapeHtml(item.selected_finish)} · ${escapeHtml(item.selected_storage)}</div>
            <div class="meta">$${Number(item.unit_price).toLocaleString()} × ${item.quantity}</div>
          </div>
          <div>
            <button type="button" class="btn-secondary" data-step="${idx}" data-delta="-1">-</button>
            <button type="button" class="btn-secondary" data-step="${idx}" data-delta="1">+</button>
          </div>
        </div>
      `;
    }).join('');

    const shipping = subtotal >= 500 ? 0 : 19;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;
    els.bagTotals.innerHTML = `
      <div class="meta">Subtotal: $${subtotal.toFixed(2)} · Shipping: ${shipping === 0 ? 'Free' : '$' + shipping.toFixed(2)} · Tax: $${tax.toFixed(2)}</div>
      <strong>Total: $${total.toFixed(2)}</strong>
    `;
  }

  function renderCompare() {
    const selected = state.phones.filter((p) => state.compareIds.includes(p.id));
    if (!selected.length) {
      els.compareWrap.innerHTML = '<p class="muted">Click "Compare" on any device above to inspect side-by-side specs.</p>';
      return;
    }
    els.compareWrap.innerHTML = `
      <div class="phone-grid">
        ${selected.map((p) => `
          <div class="card">
            <div class="card-body">
              <strong>${escapeHtml(p.brand)} ${escapeHtml(p.name)}</strong>
              <div class="meta">Display: ${escapeHtml(p.display_spec)}</div>
              <div class="meta">Chip: ${escapeHtml(p.processor_spec)}</div>
              <div class="meta">Camera: ${escapeHtml(p.camera_spec)}</div>
              <div class="meta">Battery: ${escapeHtml(p.battery_spec)}</div>
              <div class="meta">Durability: ${escapeHtml(p.durability_spec)}</div>
              <div class="price">$${Number(p.base_price).toLocaleString()}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  document.getElementById('category-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-category]');
    if (!btn) return;
    document.querySelectorAll('#category-tabs .tab').forEach((t) => t.classList.remove('active'));
    btn.classList.add('active');
    state.category = btn.dataset.category;
    fetchPhones();
  });

  document.getElementById('search-input').addEventListener('input', (e) => {
    state.search = e.target.value;
    fetchPhones();
  });

  document.getElementById('sort-select').addEventListener('change', (e) => {
    state.sort = e.target.value;
    fetchPhones();
  });

  els.grid.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      const id = Number(addBtn.dataset.add);
      const phone = state.phones.find((p) => p.id === id);
      if (!phone) return;
      const existing = state.bag.find((i) => i.phone_id === id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.bag.push({
          phone_id: phone.id,
          name: `${phone.brand} ${phone.name}`,
          unit_price: Number(phone.base_price),
          selected_finish: addBtn.dataset.finish,
          selected_storage: addBtn.dataset.storage,
          quantity: 1,
        });
      }
      renderBag();
      addBtn.textContent = 'Added';
      setTimeout(() => {
        addBtn.textContent = 'Quick Add';
      }, 1200);
      return;
    }

    const cmpBtn = e.target.closest('[data-compare]');
    if (cmpBtn) {
      const id = Number(cmpBtn.dataset.compare);
      if (state.compareIds.includes(id)) {
        state.compareIds = state.compareIds.filter((x) => x !== id);
      } else if (state.compareIds.length < 3) {
        state.compareIds.push(id);
      }
      renderPhones();
      renderCompare();
      return;
    }

    const wishBtn = e.target.closest('[data-wishlist]');
    if (wishBtn) {
      const id = Number(wishBtn.dataset.wishlist);
      if (state.wishlistIds.includes(id)) {
        state.wishlistIds = state.wishlistIds.filter((x) => x !== id);
      } else {
        state.wishlistIds.push(id);
      }
      localStorage.setItem('meridian_php_wishlist', JSON.stringify(state.wishlistIds));
      renderPhones();
    }
  });

  els.bagItems.addEventListener('click', (e) => {
    const stepBtn = e.target.closest('[data-step]');
    if (!stepBtn) return;
    const idx = Number(stepBtn.dataset.step);
    const delta = Number(stepBtn.dataset.delta);
    state.bag[idx].quantity += delta;
    if (state.bag[idx].quantity <= 0) {
      state.bag.splice(idx, 1);
    }
    renderBag();
  });

  document.getElementById('open-bag-btn').addEventListener('click', () => els.bagDrawer.classList.remove('hidden'));
  document.getElementById('close-bag-btn').addEventListener('click', () => els.bagDrawer.classList.add('hidden'));

  document.getElementById('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.bag.length) return;
    const payload = {
      ...Object.fromEntries(new FormData(e.target).entries()),
      items: state.bag,
    };
    const res = await fetch('api/orders.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok && data.order) {
      state.bag = [];
      renderBag();
      e.target.reset();
      els.bagItems.innerHTML = `<p><strong>Order ${escapeHtml(data.order.order_number)} Confirmed</strong> — Total $${Number(data.order.total_amount).toFixed(2)}</p>`;
      fetchPhones();
    } else {
      els.bagItems.insertAdjacentHTML('afterbegin', `<p class="muted">${escapeHtml(data.error || 'Checkout failed')}</p>`);
    }
  });

  document.getElementById('track-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const num = document.getElementById('track-input').value.trim();
    const res = await fetch(`api/orders.php?order_number=${encodeURIComponent(num)}`);
    const data = await res.json();
    const target = document.getElementById('track-result');
    if (res.ok && data.order) {
      target.innerHTML = `<p><strong>${escapeHtml(data.order.order_number)}</strong> · Status: ${escapeHtml(data.order.status)} · Total: $${Number(data.order.total_amount).toFixed(2)}</p>`;
    } else {
      target.innerHTML = `<p class="muted">${escapeHtml(data.error || 'Order not found')}</p>`;
    }
  });

  renderBag();
  fetchPhones();
})();
