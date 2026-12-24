// ========================
// MOBILE MENU & STICKY HEADER
// ========================
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');
const siteHeader = document.getElementById('siteHeader');

if (menuToggle && navMenu) {
  menuToggle.addEventListener('click', () => {
    const open = navMenu.classList.toggle('active');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
}

window.addEventListener('scroll', () => {
  if (!siteHeader) return;
  if (window.scrollY > 30) {
    siteHeader.classList.add('scrolled');
  } else {
    siteHeader.classList.remove('scrolled');
  }
});

// ========================
// HERO ROTATING AUDIENCE WORDS
// ========================
const rotatingWords = document.querySelectorAll('.rotating-word');
if (rotatingWords.length > 1) {
  let wordIdx = 0;
  setInterval(() => {
    rotatingWords[wordIdx].classList.remove('active');
    wordIdx = (wordIdx + 1) % rotatingWords.length;
    rotatingWords[wordIdx].classList.add('active');
  }, 2600);
}

// ========================
// ANIMATED NUMBER COUNTERS
// ========================
document.querySelectorAll('.counter-num').forEach(el => {
  const target = parseInt(el.dataset.target || '0', 10);
  if (!target) return;
  let current = 0;
  const step = Math.max(1, Math.ceil(target / 35));
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      el.textContent = target;
      clearInterval(timer);
    } else {
      el.textContent = current;
    }
  }, 32);
});

// ========================
// SCROLL REVEAL OBSERVER
// ========================
const revealEls = document.querySelectorAll('.reveal-on-scroll');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => observer.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('visible'));
}

// ========================
// PRODUCT CATALOG FILTERING
// ========================
let activeCategory = 'all';

const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('productSearch');
const resultsCounter = document.getElementById('resultsCounter');
const emptyState = document.getElementById('emptyState');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');

const params = new URLSearchParams(window.location.search);
if (params.get('category')) {
  activeCategory = params.get('category');
}

function updateCounts() {
  if (typeof products === 'undefined') return;
  const set = (id, n) => {
    const el = document.getElementById(id);
    if (el) el.textContent = n;
  };
  set('countAll', products.length);
  set('countBakery', products.filter(p => p.category === 'Bakery Ingredients').length);
  set('countPulses', products.filter(p => p.category === 'Pulses & Legumes').length);
  set('countNuts', products.filter(p => p.category === 'Nuts & Dry Fruits').length);
  set('countSpices', products.filter(p => p.category === 'Spices').length);
}

function createProductCard(product) {
  const label = product.category === 'Spices' ? 'Spices & Seasonings' : product.category;
  return `
    <div class="product-card">
      <div>
        <span class="product-category">${label}</span>
        <h3>${product.name}</h3>
      </div>
      <button
        type="button"
        class="btn btn-shimmer btn-sm btn-block quote-btn"
        data-product="${product.name}"
        data-category="${label}">
        Request Bulk Quote
      </button>
    </div>
  `;
}

function syncButtons() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === activeCategory);
  });
}

function renderProducts() {
  if (!productGrid || typeof products === 'undefined') return;

  const term = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const filtered = products.filter(p => {
    const catOk = activeCategory === 'all' || p.category === activeCategory;
    const textOk = p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term);
    return catOk && textOk;
  });

  productGrid.innerHTML = filtered.map(createProductCard).join('');

  if (resultsCounter) {
    resultsCounter.innerHTML = `Showing <strong>${filtered.length}</strong> product${filtered.length === 1 ? '' : 's'}`;
  }
  if (emptyState) {
    emptyState.style.display = filtered.length === 0 ? 'block' : 'none';
  }
  if (resetFiltersBtn) {
    resetFiltersBtn.style.display = (activeCategory !== 'all' || term.length > 0) ? 'inline-block' : 'none';
  }

  attachQuoteEvents();
}

if (searchInput) {
  searchInput.addEventListener('input', renderProducts);
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    activeCategory = btn.dataset.category;
    syncButtons();
    renderProducts();
  });
});

if (resetFiltersBtn) {
  resetFiltersBtn.addEventListener('click', () => {
    activeCategory = 'all';
    if (searchInput) searchInput.value = '';
    syncButtons();
    renderProducts();
  });
}

updateCounts();
syncButtons();
renderProducts();

// ========================
// QUOTE MODAL
// ========================
const modal = document.getElementById('quoteModal');
const closeModal = document.querySelector('.close-modal');
const modalProductTitle = document.getElementById('modalProductTitle');
const modalRequirement = document.getElementById('modalRequirement');
let selectedProductName = '';

function attachQuoteEvents() {
  document.querySelectorAll('.quote-btn').forEach(button => {
    button.addEventListener('click', () => {
      selectedProductName = button.dataset.product || '';
      const categoryName = button.dataset.category || '';

      if (modalProductTitle) {
        modalProductTitle.textContent = selectedProductName
          ? `Request Bulk Quote — ${selectedProductName}`
          : 'Request Bulk Quote';
      }

      if (modalRequirement && selectedProductName) {
        const prefix = categoryName
          ? `Product: ${selectedProductName} (${categoryName})\nQuantity / Packaging: `
          : `Product: ${selectedProductName}\nQuantity / Packaging: `;
        modalRequirement.value = prefix;
      }

      if (modal) modal.style.display = 'flex';
    });
  });
}

attachQuoteEvents();

if (closeModal && modal) {
  closeModal.addEventListener('click', () => {
    modal.style.display = 'none';
  });
}

window.addEventListener('click', e => {
  if (modal && e.target === modal) {
    modal.style.display = 'none';
  }
});

// ========================
// WHATSAPP FORM REDIRECT
// ========================
const WHATSAPP_NUMBER = '971502479332';

document.querySelectorAll('form').forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();

    const isQuoteModalForm = Boolean(form.closest('#quoteModal'));
    const company = (form.querySelector('[name="company"]')?.value || '').trim();
    const contactName = (form.querySelector('[name="name"]')?.value || '').trim();
    const email = (form.querySelector('[name="email"]')?.value || '').trim();
    const phone = (form.querySelector('[name="phone"]')?.value || '').trim();
    const requirements = (form.querySelector('[name="requirements"]')?.value || '').trim();

    const lines = [
      isQuoteModalForm
        ? '*New Bulk Quote Inquiry — AL SMOW Website*'
        : '*New Wholesale Inquiry — AL SMOW Website*',
      ''
    ];

    if (isQuoteModalForm && selectedProductName) {
      lines.push(`*Selected Product:* ${selectedProductName}`);
    }
    if (company) lines.push(`*Company:* ${company}`);
    if (contactName) lines.push(`*Contact Person:* ${contactName}`);
    if (email) lines.push(`*Email:* ${email}`);
    if (phone) lines.push(`*Phone:* ${phone}`);
    if (requirements) {
      lines.push(`*Requirements:*\n${requirements}`);
    }

    const messageText = encodeURIComponent(lines.join('\n'));
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${messageText}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    form.reset();
    selectedProductName = '';
    if (modal) modal.style.display = 'none';
  });
});
