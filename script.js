document.addEventListener("DOMContentLoaded", () => {
  const shell = document.querySelector(".admin-shell");
  if (!shell) return;

  const style = document.createElement("style");
  style.textContent = `
    .admin-shell { display: none; }
    .admin-login-overlay {
      position: fixed;
      inset: 0;
      background: rgba(20, 20, 20, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      z-index: 9999;
    }
    .admin-login-card {
      width: min(100%, 360px);
      background: #fff;
      border-radius: 18px;
      box-shadow: 0 18px 45px rgba(0, 0, 0, 0.2);
      padding: 28px;
    }
    .admin-login-card h2 {
      margin: 0 0 8px;
      font-size: 1.35rem;
      color: #222;
    }
    .admin-login-card p {
      margin: 0 0 16px;
      color: #666;
      font-size: 0.95rem;
    }
    .admin-login-card input {
      width: 100%;
      padding: 12px 14px;
      border: 1px solid #ddd;
      border-radius: 10px;
      margin-bottom: 10px;
      font-size: 1rem;
      box-sizing: border-box;
    }
    .admin-login-card button {
      width: 100%;
      padding: 12px 14px;
      border: none;
      border-radius: 10px;
      background: #BE5777;
      color: #fff;
      font-size: 1rem;
      cursor: pointer;
    }
    .admin-login-error {
      min-height: 1.2rem;
      margin-top: 8px;
      color: #b33939;
      font-size: 0.9rem;
    }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement("div");
  overlay.className = "admin-login-overlay";
  overlay.innerHTML = `
    <div class="admin-login-card">
      <h2>Admin Login</h2>
      <p>Enter the password to access the dashboard.</p>
      <form id="admin-login-form">
        <input type="password" id="admin-password" name="password" placeholder="Password" autocomplete="current-password" required>
        <div style="display:flex; gap:8px; margin-top:8px;">
          <button type="button" id="admin-back-btn" style="flex:1; background:#f1f1f1; color:#222; border-radius:10px; padding:10px; border:none; cursor:pointer;">Back</button>
          <button type="submit" style="flex:1;">Enter</button>
        </div>
        <div class="admin-login-error" id="admin-login-error"></div>
      </form>
    </div>
  `;
  document.body.prepend(overlay);

  const form = document.getElementById("admin-login-form");
  const passwordInput = document.getElementById("admin-password");
  const error = document.getElementById("admin-login-error");
  const AUTH_STORAGE_KEY = "jj_admin_authenticated";

  const isAuthenticated = sessionStorage.getItem(AUTH_STORAGE_KEY) === "true";

  if (!isAuthenticated) {
    overlay.style.display = "flex";
    shell.style.display = "none";
  } else {
    overlay.remove();
    shell.style.display = "flex";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const enteredPassword = passwordInput.value.trim();

    if (enteredPassword === "1234") {
      sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
      overlay.remove();
      shell.style.display = "flex";
    } else {
      error.textContent = "Incorrect password. Please try again.";
      passwordInput.value = "";
      passwordInput.focus();
    }
  });

  // Back button handler: go back in history or to index.html
  const backBtn = document.getElementById('admin-back-btn');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      try {
        if (window.history.length > 1) window.history.back();
        else window.location.href = 'index.html';
      } catch (e) {
        window.location.href = 'index.html';
      }
    });
  }

  // --- Admin product management ---
  const PRODUCTS_KEY = 'admin_products_v1';
  const HOMEPAGE_KEY = 'homepage_content_v1';
  const addProductBtn = document.getElementById('add-product-btn');
  const productModal = document.getElementById('product-modal');
  const productForm = document.getElementById('product-form');
  const imageInput = document.getElementById('f-image');
  const imagePreview = document.getElementById('f-image-preview');
  const adminTableBody = document.getElementById('admin-table-body');
  const modalTitle = document.getElementById('modal-title');
  const modalSubtitle = document.getElementById('modal-subtitle');
  const modalCloseBtns = document.querySelectorAll('[data-modal-close]');
  const confirmModal = document.getElementById('confirm-modal');
  const confirmProductName = document.getElementById('confirm-product-name');
  const confirmDeleteBtn = document.getElementById('confirm-delete-btn');

  const productManagementEnabled = Boolean(productModal && productForm && adminTableBody);

  let products = loadProducts();
  let editingId = null;

  const homepageForm = document.getElementById('homepage-editor-form');
  const homepageSaveStatus = document.getElementById('homepage-save-status');

  function loadProducts(){
    try{ return JSON.parse(localStorage.getItem(PRODUCTS_KEY) || '[]'); }catch(e){ return []; }
  }
  function saveProducts(){ localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products)); }

  function loadHomepageContent(){
    try {
      return JSON.parse(localStorage.getItem(HOMEPAGE_KEY) || 'null');
    } catch (e) {
      return null;
    }
  }

  function saveHomepageContent(content){ localStorage.setItem(HOMEPAGE_KEY, JSON.stringify(content)); }

  function getDefaultHomepageContent(){
    return {
      navHome: 'Home',
      navProducts: 'Products',
      navAbout: 'About Us',
      navContact: 'Contact',
      navCtaText: 'Browse Products',
      heroBadge: 'Small-Batch Beauty · Est. 2025',
      heroHeading: 'Enhance Your',
      heroHighlight: 'Natural Beauty',
      heroLead: 'JJ is a small-batch beauty studio crafting clean, effective skincare, makeup, and bags — formulated with intention and finished with elegance.',
      heroPrimaryBtn: 'Browse Products',
      heroSecondaryBtn: 'Learn our story',
      featuredEyebrow: 'Our Edit',
      featuredTitle: 'Featured Products',
      featuredDescription: 'A curated edit from across our skincare, makeup, and bags lines — start your routine here.',
      featuredButton: 'View All Products',
      aboutEyebrow: 'Why JJ',
      aboutTitle: 'Why Choose Us',
      aboutDescription: 'Every formula is made in small batches and checked by hand before it reaches you — here\'s what that means in practice.',
      aboutCard1Title: 'Clean, Conscious Formulas',
      aboutCard1Text: 'Cruelty-free and dermatologist tested, with every ingredient chosen for skin comfort, not just shelf appeal.',
      aboutCard2Title: 'Small-Batch Craftsmanship',
      aboutCard2Text: 'Every product is mixed and finished in limited runs, so you\'re never reaching for something that\'s sat on a shelf for years.',
      aboutCard3Title: 'Real Answers, Real Fast',
      aboutCard3Text: 'Questions about a shade, a scent, or a skin type? Message us directly on Messenger and hear back from a real person.',
      aboutCard4Title: 'Made For Every Routine',
      aboutCard4Text: 'From skincare to bags, our range covers the everyday essentials of a complete beauty routine.',
      contactEyebrow: 'Get In Touch',
      contactTitle: 'Have a question before you order?',
      contactItem1Title: 'Message us on Messenger',
      contactItem1Text: 'Fastest way to ask about a product, shade, or order',
      contactItem2Title: 'muzaresjeewelanne@gmail.com',
      contactItem2Text: 'For wholesale and partnership enquiries',
      contactItem3Title: 'Mon – Sat, 10:00 AM – 10:00 PM',
      contactItem3Text: 'Replies usually within a few hours',
      contactCardTitle: 'Chat with JJ',
      contactCardText: 'Ask about availability, ingredients, or place an order — we\'re one message away.',
      contactButton: 'Message Us on Messenger',
      footerIntro: 'Clean, small-batch beauty for skin, lips, body and hair — crafted with intention.',
      footerExploreHeading: 'Explore',
      footerExploreHome: 'Home',
      footerExploreProducts: 'Products',
      footerExploreAbout: 'About Us',
      footerExploreContact: 'Contact',
      footerCategoriesHeading: 'Categories',
      footerCategoriesSkincare: 'Skincare',
      footerCategoriesMakeup: 'Makeup',
      footerCategoriesBags: 'Bags',
      footerContactHeading: 'Contact',
      footerContactMessenger: 'Messenger',
      footerContactEmail: 'muzaresjeewelanne@gmail.com',
      footerContactAdmin: 'Admin Login',
      footerCopyright: '© 2026 JJ Beauty Studio. All rights reserved.',
      footerTagline: 'Crafted with care for clean beauty.'
    };
  }

  function populateHomepageForm(){
    const content = loadHomepageContent() || getDefaultHomepageContent();
    document.getElementById('home-nav-home').value = content.navHome || '';
    document.getElementById('home-nav-products').value = content.navProducts || '';
    document.getElementById('home-nav-about').value = content.navAbout || '';
    document.getElementById('home-nav-contact').value = content.navContact || '';
    document.getElementById('home-nav-cta').value = content.navCtaText || '';
    document.getElementById('home-hero-badge').value = content.heroBadge || '';
    document.getElementById('home-hero-heading').value = content.heroHeading || '';
    document.getElementById('home-hero-highlight').value = content.heroHighlight || '';
    document.getElementById('home-hero-lead').value = content.heroLead || '';
    document.getElementById('home-hero-primary-btn').value = content.heroPrimaryBtn || '';
    document.getElementById('home-hero-secondary-btn').value = content.heroSecondaryBtn || '';
    document.getElementById('home-featured-eyebrow').value = content.featuredEyebrow || '';
    document.getElementById('home-featured-title').value = content.featuredTitle || '';
    document.getElementById('home-featured-description').value = content.featuredDescription || '';
    document.getElementById('home-featured-button').value = content.featuredButton || '';
    document.getElementById('home-about-eyebrow').value = content.aboutEyebrow || '';
    document.getElementById('home-about-title').value = content.aboutTitle || '';
    document.getElementById('home-about-description').value = content.aboutDescription || '';
    document.getElementById('home-about-card-1-title').value = content.aboutCard1Title || '';
    document.getElementById('home-about-card-1-text').value = content.aboutCard1Text || '';
    document.getElementById('home-about-card-2-title').value = content.aboutCard2Title || '';
    document.getElementById('home-about-card-2-text').value = content.aboutCard2Text || '';
    document.getElementById('home-about-card-3-title').value = content.aboutCard3Title || '';
    document.getElementById('home-about-card-3-text').value = content.aboutCard3Text || '';
    document.getElementById('home-about-card-4-title').value = content.aboutCard4Title || '';
    document.getElementById('home-about-card-4-text').value = content.aboutCard4Text || '';
    document.getElementById('home-contact-eyebrow').value = content.contactEyebrow || '';
    document.getElementById('home-contact-title').value = content.contactTitle || '';
    document.getElementById('home-contact-item-1-title').value = content.contactItem1Title || '';
    document.getElementById('home-contact-item-1-text').value = content.contactItem1Text || '';
    document.getElementById('home-contact-item-2-title').value = content.contactItem2Title || '';
    document.getElementById('home-contact-item-2-text').value = content.contactItem2Text || '';
    document.getElementById('home-contact-item-3-title').value = content.contactItem3Title || '';
    document.getElementById('home-contact-item-3-text').value = content.contactItem3Text || '';
    document.getElementById('home-contact-card-title').value = content.contactCardTitle || '';
    document.getElementById('home-contact-card-text').value = content.contactCardText || '';
    document.getElementById('home-contact-card-button').value = content.contactButton || '';
    document.getElementById('home-footer-intro').value = content.footerIntro || '';
    document.getElementById('home-footer-explore-heading').value = content.footerExploreHeading || '';
    document.getElementById('home-footer-categories-heading').value = content.footerCategoriesHeading || '';
    document.getElementById('home-footer-contact-heading').value = content.footerContactHeading || '';
    document.getElementById('home-footer-copyright').value = content.footerCopyright || '';
    document.getElementById('home-footer-tagline').value = content.footerTagline || '';
    document.getElementById('home-footer-explore-home').value = content.footerExploreHome || '';
    document.getElementById('home-footer-explore-products').value = content.footerExploreProducts || '';
    document.getElementById('home-footer-explore-about').value = content.footerExploreAbout || '';
    document.getElementById('home-footer-explore-contact').value = content.footerExploreContact || '';
    document.getElementById('home-footer-categories-skincare').value = content.footerCategoriesSkincare || '';
    document.getElementById('home-footer-categories-makeup').value = content.footerCategoriesMakeup || '';
    document.getElementById('home-footer-categories-bags').value = content.footerCategoriesBags || '';
    document.getElementById('home-footer-contact-messenger').value = content.footerContactMessenger || '';
    document.getElementById('home-footer-contact-email').value = content.footerContactEmail || '';
    document.getElementById('home-footer-contact-admin').value = content.footerContactAdmin || '';
  }

  homepageForm && homepageForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const payload = {
      navHome: document.getElementById('home-nav-home').value.trim(),
      navProducts: document.getElementById('home-nav-products').value.trim(),
      navAbout: document.getElementById('home-nav-about').value.trim(),
      navContact: document.getElementById('home-nav-contact').value.trim(),
      navCtaText: document.getElementById('home-nav-cta').value.trim(),
      heroBadge: document.getElementById('home-hero-badge').value.trim(),
      heroHeading: document.getElementById('home-hero-heading').value.trim(),
      heroHighlight: document.getElementById('home-hero-highlight').value.trim(),
      heroLead: document.getElementById('home-hero-lead').value.trim(),
      heroPrimaryBtn: document.getElementById('home-hero-primary-btn').value.trim(),
      heroSecondaryBtn: document.getElementById('home-hero-secondary-btn').value.trim(),
      featuredEyebrow: document.getElementById('home-featured-eyebrow').value.trim(),
      featuredTitle: document.getElementById('home-featured-title').value.trim(),
      featuredDescription: document.getElementById('home-featured-description').value.trim(),
      featuredButton: document.getElementById('home-featured-button').value.trim(),
      aboutEyebrow: document.getElementById('home-about-eyebrow').value.trim(),
      aboutTitle: document.getElementById('home-about-title').value.trim(),
      aboutDescription: document.getElementById('home-about-description').value.trim(),
      aboutCard1Title: document.getElementById('home-about-card-1-title').value.trim(),
      aboutCard1Text: document.getElementById('home-about-card-1-text').value.trim(),
      aboutCard2Title: document.getElementById('home-about-card-2-title').value.trim(),
      aboutCard2Text: document.getElementById('home-about-card-2-text').value.trim(),
      aboutCard3Title: document.getElementById('home-about-card-3-title').value.trim(),
      aboutCard3Text: document.getElementById('home-about-card-3-text').value.trim(),
      aboutCard4Title: document.getElementById('home-about-card-4-title').value.trim(),
      aboutCard4Text: document.getElementById('home-about-card-4-text').value.trim(),
      contactEyebrow: document.getElementById('home-contact-eyebrow').value.trim(),
      contactTitle: document.getElementById('home-contact-title').value.trim(),
      contactItem1Title: document.getElementById('home-contact-item-1-title').value.trim(),
      contactItem1Text: document.getElementById('home-contact-item-1-text').value.trim(),
      contactItem2Title: document.getElementById('home-contact-item-2-title').value.trim(),
      contactItem2Text: document.getElementById('home-contact-item-2-text').value.trim(),
      contactItem3Title: document.getElementById('home-contact-item-3-title').value.trim(),
      contactItem3Text: document.getElementById('home-contact-item-3-text').value.trim(),
      contactCardTitle: document.getElementById('home-contact-card-title').value.trim(),
      contactCardText: document.getElementById('home-contact-card-text').value.trim(),
      contactButton: document.getElementById('home-contact-card-button').value.trim(),
      footerIntro: document.getElementById('home-footer-intro').value.trim(),
      footerExploreHeading: document.getElementById('home-footer-explore-heading').value.trim(),
      footerCategoriesHeading: document.getElementById('home-footer-categories-heading').value.trim(),
      footerContactHeading: document.getElementById('home-footer-contact-heading').value.trim(),
      footerCopyright: document.getElementById('home-footer-copyright').value.trim(),
      footerTagline: document.getElementById('home-footer-tagline').value.trim(),
      footerExploreHome: document.getElementById('home-footer-explore-home').value.trim(),
      footerExploreProducts: document.getElementById('home-footer-explore-products').value.trim(),
      footerExploreAbout: document.getElementById('home-footer-explore-about').value.trim(),
      footerExploreContact: document.getElementById('home-footer-explore-contact').value.trim(),
      footerCategoriesSkincare: document.getElementById('home-footer-categories-skincare').value.trim(),
      footerCategoriesMakeup: document.getElementById('home-footer-categories-makeup').value.trim(),
      footerCategoriesBags: document.getElementById('home-footer-categories-bags').value.trim(),
      footerContactMessenger: document.getElementById('home-footer-contact-messenger').value.trim(),
      footerContactEmail: document.getElementById('home-footer-contact-email').value.trim(),
      footerContactAdmin: document.getElementById('home-footer-contact-admin').value.trim()
    };
    saveHomepageContent(payload);
    if (homepageSaveStatus) homepageSaveStatus.textContent = 'Homepage updated.';
    window.location.reload();
  });

  function openModal(){ productModal.classList.add('open'); }
  function closeModal(){ productModal.classList.remove('open'); productForm.reset(); imagePreview.style.display = 'none'; imagePreview.src = ''; modalTitle.textContent = 'Add Product'; modalSubtitle.textContent = 'This is a visual placeholder — nothing is saved to a server.'; editingId = null; }

  modalCloseBtns.forEach(btn => btn.addEventListener('click', closeModal));
  document.querySelectorAll('[data-confirm-close]').forEach(b => b.addEventListener('click', () => confirmModal.classList.remove('open')));

  addProductBtn && addProductBtn.addEventListener('click', () => { modalTitle.textContent = 'Add Product'; modalSubtitle.textContent = 'Add a new product to your catalogue.'; editingId = null; openModal(); });

  imageInput && imageInput.addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if(f){ const reader = new FileReader(); reader.onload = () => { imagePreview.src = reader.result; imagePreview.style.display = 'block'; }; reader.readAsDataURL(f); }
    else { imagePreview.style.display = 'none'; }
  });

  async function readFileAsDataURL(file){
    return await new Promise((res, rej) => {
      const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(); r.readAsDataURL(file);
    });
  }

  function getStockFromQuantity(quantity) {
    const value = Number(quantity);
    if (!Number.isFinite(value) || value <= 0) return 'out';
    if (value <= 10) return 'low';
    return 'in';
  }

  function getEffectiveStock(product) {
    const quantity = Number(product?.quantity ?? (product?.stock === 'out' ? 0 : product?.stock === 'low' ? 5 : 12));
    if (Number.isFinite(quantity)) return getStockFromQuantity(quantity);
    return product?.stock || 'in';
  }

  productForm && productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(productForm);
    const name = (fd.get('name') || '').toString().trim();
    const category = (fd.get('category') || '').toString();
    const price = parseFloat(fd.get('price') || 0) || 0;
    const stock = (fd.get('stock') || '').toString();
    const quantity = parseInt(fd.get('quantity') || 0, 10);
    const shortDesc = (fd.get('short') || '').toString();
    const description = (fd.get('description') || '').toString();
    let imageData = null;
    const file = imageInput.files && imageInput.files[0];
    if(file) imageData = await readFileAsDataURL(file);
    if(!name){ alert('Please provide a product name.'); return; }

    const derivedStock = getStockFromQuantity(quantity) || stock;

    if(editingId){
      const idx = products.findIndex(p => p.id === editingId);
      if(idx > -1){
        products[idx] = { ...products[idx], name, category, price, stock: derivedStock, quantity, short: shortDesc, description, image: imageData || products[idx].image };
      }
    } else {
      const id = 'p_' + Date.now();
      products.push({ id, name, category, price, stock: derivedStock, quantity, short: shortDesc, description, image: imageData, icon: 'jar', bullets: [] });
    }
    saveProducts();
    window.dispatchEvent(new Event('products-updated'));
    renderProducts();
    closeModal();
  });

  function renderProducts(){
    adminTableBody.innerHTML = '';
    let total = 0, inCount = 0, lowCount = 0, outCount = 0;
    products.forEach(p => {
      total++;
      const effectiveStock = getEffectiveStock(p);
      if(effectiveStock === 'in') inCount++; else if(effectiveStock === 'low') lowCount++; else if(effectiveStock === 'out') outCount++;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div class="row-product">
            <div class="row-thumb">${p.image ? `<img src="${p.image}" alt="${escapeHtml(p.name)}" style="width:44px;height:44px;object-fit:cover;border-radius:8px;">` : svgPlaceholder()}</div>
            <div class="row-name">${escapeHtml(p.name)}</div>
          </div>
        </td>
        <td>${escapeHtml(p.category)}</td>
        <td>₱${Number(p.price).toFixed(2)}</td>
        <td>
          <div style="display:flex; flex-direction:column; gap:6px; align-items:flex-start;">
            ${stockBadge(effectiveStock)}
            <span style="font-size:.85rem;color:var(--ink-soft);">Qty: ${Number(p.quantity ?? 0)}</span>
          </div>
        </td>
        <td class="row-actions"><button class="btn btn-outline btn-sm" data-edit-id="${p.id}">Edit</button><button class="btn btn-ghost btn-sm" data-delete-id="${p.id}">Delete</button></td>
      `;
      adminTableBody.appendChild(tr);
    });
    const totalEl = document.getElementById('stat-total');
    const inEl = document.getElementById('stat-in');
    const lowEl = document.getElementById('stat-low');
    const outEl = document.getElementById('stat-out');
    if (totalEl) totalEl.textContent = total;
    if (inEl) inEl.textContent = inCount;
    if (lowEl) lowEl.textContent = lowCount;
    if (outEl) outEl.textContent = outCount;

    // wire action buttons
    adminTableBody.querySelectorAll('[data-delete-id]').forEach(b => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-delete-id');
        const prod = products.find(x => x.id === id);
        if(!prod) return;
        confirmProductName.textContent = prod.name;
        confirmModal.classList.add('open');
        confirmDeleteBtn.onclick = () => {
          products = products.filter(x => x.id !== id);
          saveProducts();
          window.dispatchEvent(new Event('products-updated'));
          renderProducts();
          confirmModal.classList.remove('open');
        };
      });
    });

    adminTableBody.querySelectorAll('[data-edit-id]').forEach(b => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-edit-id');
        const prod = products.find(x => x.id === id);
        if(!prod) return;
        editingId = id;
        modalTitle.textContent = 'Edit Product';
        modalSubtitle.textContent = 'Update product details.';
        document.getElementById('f-name').value = prod.name;
        document.getElementById('f-category').value = prod.category;
        document.getElementById('f-price').value = prod.price;
        document.getElementById('f-stock').value = prod.stock || getEffectiveStock(prod);
        document.getElementById('f-quantity').value = prod.quantity ?? (prod.stock === 'out' ? 0 : prod.stock === 'low' ? 5 : 12);
        document.getElementById('f-short').value = prod.short || '';
        document.getElementById('f-description').value = prod.description || '';
        if(prod.image){ imagePreview.src = prod.image; imagePreview.style.display = 'block'; } else { imagePreview.style.display = 'none'; }
        openModal();
      });
    });
  }

  function svgPlaceholder(){ return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1"/></svg>`; }
  function stockBadge(s){ if(s==='in') return '<span class="badge-stock in"><span class="dot"></span>In Stock</span>'; if(s==='low') return '<span class="badge-stock low"><span class="dot"></span>Low Stock</span>'; return '<span class="badge-stock out"><span class="dot"></span>Out</span>'; }
  function escapeHtml(str){ return String(str||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c])); }

  populateHomepageForm();

  // initial render
  renderProducts();
});
