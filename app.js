// 1. SUPABASE CONFIGURATION
const SUPABASE_URL = 'https://mkcmkqeuvcwpdmosevma.supabase.co';
const SUPABASE_KEY = 'sb_publishable_sbcfcTA_qs-eJ79rPfmAAQ_rMVrGDid';

const SAMPLE_PRODUCTS = [
  { title: "Samsung Galaxy A17 5G (8GB RAM, 128GB)", price: 18999, category: "Mobiles", rating: 4.5, image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400" },
  { title: "boAt Airdopes 311 PRO Wireless Earbuds", price: 1199, category: "Electronics", rating: 4.4, image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400" },
  { title: "HP Pavilion 15 Ryzen 5 Gaming Laptop", price: 54990, category: "Electronics", rating: 4.6, image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400" },
  { title: "Men's Cotton Oversized Graphic T-Shirt", price: 699, category: "Fashion", rating: 4.3, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400" },
  { title: "Prestige Electric Kettle 1.5 Litre", price: 849, category: "Home & Kitchen", rating: 4.5, image: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400" },
  { title: "Introduction to Algorithms (CLRS)", price: 1450, category: "Books", rating: 4.8, image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400" }
];

let sb = null;
let allProducts = SAMPLE_PRODUCTS;
let cart = JSON.parse(localStorage.getItem('amz_cart') || '[]');
let activeCategory = 'All';

// 2. INITIALIZE STORE & FETCH PRODUCTS FROM SUPABASE
async function initStore() {
  updateCartBadge();
  renderProducts();

  const statusEl = document.getElementById('dbStatus');
  try {
    if (!window.supabase) {
      throw new Error('Supabase SDK not loaded in index.html');
    }

    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

    const { data, error } = await sb
      .from('products')
      .select('*')
      .order('id', { ascending: true });

    if (error) throw error;

    if (data && data.length > 0) {
      allProducts = data;
      if (statusEl) {
        statusEl.textContent = `Connected (${data.length} Products)`;
        statusEl.style.background = '#15803d';
      }
      renderProducts();
    } else if (statusEl) {
      statusEl.textContent = 'Connected (Empty Table)';
      statusEl.style.background = '#0369a1';
    }
  } catch (err) {
    console.error('Supabase connection error:', err);
    if (statusEl) {
      statusEl.textContent = 'Offline / Check Key';
      statusEl.style.background = '#b91c1c';
    }
  }
}

// 3. RENDER PRODUCTS & SEARCH/CATEGORY FILTERING
function renderProducts() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  const searchInput = document.getElementById('searchInput');
  const query = searchInput ? searchInput.value.toLowerCase() : '';

  const filtered = allProducts.filter((p) => {
    const matchesCat =
      activeCategory === 'All' ||
      (p.category && p.category.toLowerCase() === activeCategory.toLowerCase());
    const matchesSearch = p.title.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; padding:40px;">No products match your search.</p>`;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (p) => `
      <div class="card">
        <div>
          <img src="${p.image || 'https://via.placeholder.com/250?text=Product'}" alt="${p.title}" />
          <div class="category-tag">${p.category || 'General'}</div>
          <h3>${p.title}</h3>
          <div class="rating">★★★★☆ (${p.rating || 4.5})</div>
        </div>
        <div>
          <div class="price"><span>₹</span>${Number(p.price).toLocaleString('en-IN')}</div>
          <button class="btn-primary" onclick='addToCart(${JSON.stringify(p).replace(/'/g, "&#39;")})'>Add to Cart</button>
        </div>
      </div>
    `
    )
    .join('');
}

function filterCategory(cat, btn) {
  activeCategory = cat;
  if (btn) {
    document.querySelectorAll('.subnav button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  }
  renderProducts();
}

// 4. CART MANAGEMENT
function addToCart(product) {
  const existing = cart.find((item) => item.title === product.title);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ title: product.title, price: Number(product.price), qty: 1 });
  }
  saveCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  renderCartModal();
}

function saveCart() {
  localStorage.setItem('amz_cart', JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const badge = document.getElementById('cartCount');
  if (!badge) return;
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = totalItems;
}

function openCartModal() {
  renderCartModal();
  const modal = document.getElementById('cartModal');
  if (modal) modal.classList.add('open');
}

function renderCartModal() {
  const container = document.getElementById('cartItemsContainer');
  const totalEl = document.getElementById('cartTotal');
  if (!container || !totalEl) return;

  if (cart.length === 0) {
    container.innerHTML = '<p>Your cart is empty.</p>';
    totalEl.textContent = 'Total: ₹0';
    return;
  }

  let total = 0;
  container.innerHTML = cart
    .map((item, i) => {
      total += item.price * item.qty;
      return `
        <div class="cart-item">
          <div>
            <strong>${item.title}</strong><br/>
            <small>₹${item.price.toLocaleString('en-IN')} × ${item.qty}</small>
          </div>
          <button onclick="removeFromCart(${i})" style="color:red; border:none; background:none; cursor:pointer;">Remove</button>
        </div>
      `;
    })
    .join('');

  totalEl.textContent = `Total: ₹${total.toLocaleString('en-IN')}`;
}

// 5. PLACE ORDER INTO SUPABASE
async function placeOrder(e) {
  e.preventDefault();
  if (!sb) return alert('Supabase client is not connected.');
  if (cart.length === 0) return alert('Add items to your cart first!');

  const btn = document.getElementById('placeOrderBtn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Saving Order to Supabase...';
  }

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const orderPayload = {
    customer_name: document.getElementById('custName').value.trim(),
    pincode: document.getElementById('custPincode').value.trim(),
    address: document.getElementById('custAddress').value.trim(),
    payment_method: document.getElementById('paymentMethod').value,
    items: cart,
    total_amount: totalAmount
  };

  const { error } = await sb.from('orders').insert([orderPayload]);

  if (btn) {
    btn.disabled = false;
    btn.textContent = 'Place Order on Supabase';
  }

  if (error) {
    alert('Error placing order: ' + error.message);
  } else {
    alert('Order placed and saved to Supabase!');
    cart = [];
    saveCart();
    const form = document.getElementById('checkoutForm');
    if (form) form.reset();
    closeModals();
  }
}

// 6. FETCH ORDERS FROM SUPABASE
async function openOrdersModal() {
  const modal = document.getElementById('ordersModal');
  const listEl = document.getElementById('ordersList');
  if (modal) modal.classList.add('open');
  if (!listEl) return;

  if (!sb) {
    listEl.innerHTML = '<p style="color:red;">Supabase client is not connected.</p>';
    return;
  }

  listEl.innerHTML = 'Fetching orders from Supabase...';
  const { data, error } = await sb
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    listEl.innerHTML = `<p style="color:red;">Error loading orders: ${error.message}</p>`;
    return;
  }

  if (!data || data.length === 0) {
    listEl.innerHTML = '<p>No orders found in Supabase yet.</p>';
    return;
  }

  listEl.innerHTML = data
    .map(
      (o) => `
      <div class="order-card">
        <strong>Order #${o.id}</strong> — ₹${Number(o.total_amount).toLocaleString('en-IN')} (${o.payment_method})<br/>
        <span>Deliver to: <b>${o.customer_name}</b> (${o.pincode})</span><br/>
        <small style="color:#555;">Items: ${Array.isArray(o.items) ? o.items.map((i) => `${i.title} (×${i.qty})`).join(', ') : ''}</small>
      </div>
    `
    )
    .join('');
}

function closeModals() {
  document.querySelectorAll('.modal').forEach((m) => m.classList.remove('open'));
}

initStore();
