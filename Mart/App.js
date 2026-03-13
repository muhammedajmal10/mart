let allProducts   = [];
let cart          = [];
let activeCategory = 'all';
let searchQuery   = '';
let sortMode      = 'default';
let currentPage   = 1;
let modalProduct  = null;

const PER_PAGE = 8;


const grid        = document.getElementById('productsGrid');
const loading     = document.getElementById('loadingState');
const empty       = document.getElementById('emptyState');
const paginationEl = document.getElementById('pagination');
const countDisp   = document.getElementById('countDisplay');
const pageDisp    = document.getElementById('pageDisplay');
const sortDisp    = document.getElementById('sortDisplay');


const html      = document.documentElement;
const themeBtn  = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

const SUN_ICON = `
  <circle cx="12" cy="12" r="5"/>
  <line x1="12" y1="1" x2="12" y2="3"/>
  <line x1="12" y1="21" x2="12" y2="23"/>
  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
  <line x1="1" y1="12" x2="3" y2="12"/>
  <line x1="21" y1="12" x2="23" y2="12"/>
  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
`;

const MOON_ICON = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;

function setTheme(t) {
  html.setAttribute('data-theme', t);
  themeIcon.innerHTML = t === 'dark' ? MOON_ICON : SUN_ICON;
  localStorage.setItem('market-theme', t);
}

themeBtn.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  setTheme(current === 'dark' ? 'light' : 'dark');
});


const savedTheme = localStorage.getItem('market-theme');
if (savedTheme) setTheme(savedTheme);


function stars(rating) {
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function getFiltered() {
  let items = [...allProducts];

  if (activeCategory !== 'all') {
    items = items.filter(p => p.category === activeCategory);
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    items = items.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }

  if (sortMode === 'price-asc')  items.sort((a, b) => a.price - b.price);
  if (sortMode === 'price-desc') items.sort((a, b) => b.price - a.price);
  if (sortMode === 'rating')     items.sort((a, b) => b.rating.rate - a.rating.rate);
  if (sortMode === 'name')       items.sort((a, b) => a.title.localeCompare(b.title));

  return items;
}


function render() {
  const all        = getFiltered();
  const totalPages = Math.max(1, Math.ceil(all.length / PER_PAGE));

  if (currentPage > totalPages) currentPage = totalPages;

  const pageItems = all.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  grid.innerHTML    = '';
  loading.style.display = 'none';
  countDisp.textContent = all.length;
  pageDisp.textContent  = totalPages > 1 ? `${currentPage} / ${totalPages}` : currentPage;
  sortDisp.textContent  = sortMode.replace('-', ' ').toUpperCase();

  if (all.length === 0) {
    empty.style.display  = 'flex';
    paginationEl.innerHTML = '';
    return;
  }

  empty.style.display = 'none';

  pageItems.forEach((p, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.animationDelay = `${i * 0.055}s`;

    card.innerHTML = `
      <div class="card-img">
        <img src="${p.image}" alt="${p.title}" loading="lazy"/>
        ${p.rating.rate >= 4.5 ? '<span class="card-badge">Top Rated</span>' : ''}
        <div class="card-overlay">
          <button class="quick-add" data-id="${p.id}">+ Add to Cart</button>
        </div>
      </div>
      <div class="card-body">
        <div class="card-category">${p.category}</div>
        <div class="card-title">${p.title}</div>
        <div class="card-footer">
          <div class="card-price">$${p.price.toFixed(2)}</div>
          <div class="card-rating">
            <span class="stars">${stars(p.rating.rate)}</span>
            <span>${p.rating.rate}</span>
          </div>
        </div>
      </div>
    `;

    
    card.addEventListener('click', e => {
      if (!e.target.classList.contains('quick-add')) openModal(p);
    });

    
    card.querySelector('.quick-add').addEventListener('click', e => {
      e.stopPropagation();
      addToCart(p);
    });

    grid.appendChild(card);

   
    requestAnimationFrame(() => {
      requestAnimationFrame(() => card.classList.add('visible'));
    });
  });

  renderPagination(totalPages);
}


function renderPagination(total) {
  if (total <= 1) { paginationEl.innerHTML = ''; return; }

  let html = `<button class="page-btn" onclick="goPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>‹</button>`;

  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= currentPage - 1 && i <= currentPage + 1)) {
      html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goPage(${i})">${i}</button>`;
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      html += `<span class="page-ellipsis">…</span>`;
    }
  }

  html += `<button class="page-btn" onclick="goPage(${currentPage + 1})" ${currentPage === total ? 'disabled' : ''}>›</button>`;
  paginationEl.innerHTML = html;
}

window.goPage = function (p) {
  currentPage = p;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};


function openModel(p) {
  modelProduct = p;
  document.getElementById('modelImg').src                = p.image;
  document.getElementById('modelCat').textContent        = p.category;
  document.getElementById('modelTitle').textContent      = p.title;
  document.getElementById('modelPrice').textContent      = `$${p.price.toFixed(2)}`;
  document.getElementById('modelRating').innerHTML       =
    `<span class="stars">${stars(p.rating.rate)}</span> ${p.rating.rate} · ${p.rating.count} reviews`;
  document.getElementById('modelDesc').textContent       = p.description;
  document.getElementById('model').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModel() {
  document.getElementById('model').classList.remove('open');
  document.body.style.overflow = '';
  modelProduct = null;
}

document.getElementById('modelClose').addEventListener('click', closeModel);
document.getElementById('modelCloseBtn').addEventListener('click', closeModel);
document.getElementById('model').addEventListener('click', e => {
  if (e.target === document.getElementById('model')) closeModel();
});
document.getElementById('modelAddCart').addEventListener('click', () => {
  if (modelProduct) { addToCart(modelProduct); closeModal(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModel(); closeCart(); }
});


function addToCart(product) {
  const existing = cart.find(c => c.id === product.id);
  existing ? existing.qty++ : cart.push({ ...product, qty: 1 });
  updateCartUI();
  showToast(`Successfully Added`);
}

window.removeFromCart = function (id) {
  cart = cart.filter(c => c.id !== id);
  updateCartUI();
};

window.changeQty = function (id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else updateCartUI();
};

function updateCartUI() {
  const total   = cart.reduce((s, c) => s + c.qty, 0);
  const badge   = document.getElementById('cartBadge');
  const itemsEl = document.getElementById('cartItems');
  const footer  = document.getElementById('cartFooter');

  badge.textContent = total;
  badge.classList.toggle('visible', total > 0);
  document.getElementById('cartCountLabel').textContent = `${total} item${total !== 1 ? 's' : ''}`;

  if (cart.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <div class="cart-empty-text">Your cart is empty</div>
      </div>`;
    footer.style.display = 'none';
    return;
  }

  footer.style.display = 'block';
  document.getElementById('cartTotal').textContent =
    `$${cart.reduce((s, c) => s + c.price * c.qty, 0).toFixed(2)}`;

  itemsEl.innerHTML = '';
  cart.forEach(item => {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <div class="cart-item-img">
        <img src="${item.image}" alt="${item.title}"/>
      </div>
      <div class="cart-item-info">
        <div class="cart-item-title">${item.title}</div>
        <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${item.id})">✕</button>
    `;
    itemsEl.appendChild(div);
  });
}

function openCart() {
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartOverlay').classList.add('open');
}

function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('open');
}

document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('cartClose').addEventListener('click', closeCart);
document.getElementById('cartOverlay').addEventListener('click', closeCart);


let toastTimer;

window.showToast = function (msg) {
  const el = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
};


window.checkout = function () {
  showToast(' Order placed!');
  
  setTimeout(() => {
    cart = [];
    updateCartUI();
    closeCart();
  }, 2800);
};


document.getElementById('searchInput').addEventListener('input', e => {
  searchQuery  = e.target.value.trim();
  currentPage  = 1;
  render();
});

document.querySelectorAll('.pill-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCategory = btn.dataset.cat;
    currentPage    = 1;
    render();
  });
});

document.getElementById('sortSelect').addEventListener('change', e => {
  sortMode    = e.target.value;
  currentPage = 1;
  render();
});


async function fetchProducts() {
  loading.style.display = 'flex';
  try {
    const res  = await fetch('https://fakestoreapi.com/products');
    allProducts = await res.json();
  } catch (err) {
    loading.style.display = 'none';
    grid.innerHTML = `
      <p style="color:var(--muted); padding:2rem; font-family:'DM Mono',monospace; font-size:.8rem">
        ⚠ Failed to load products. Please check your connection and refresh.
      </p>`;
    return;
  }
  render();
}


fetchProducts();