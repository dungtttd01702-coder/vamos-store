// ══════════════════════════════════════════════════════════
// VAMOS STORE - Modern Kinetic UI Micro-Interactions (Stitch)
// Real-time Live Validation & Real-time Live Search Engine
// ══════════════════════════════════════════════════════════

// ── GLOBAL CURRENCY FORMATTER UTILITY ──
function formatVND(amount) {
  try {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(amount) || 0);
  } catch (err) {
    return (Number(amount) || 0).toLocaleString('vi-VN') + ' ₫';
  }
}
window.formatVND = formatVND;

document.addEventListener('DOMContentLoaded', () => {
  // ── 1. MOBILE NAVIGATION TOGGLE ──
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }

  // ── 2. STICKY NAVBAR SCROLL SHADOW ──
  const headerNav = document.querySelector('header nav');
  if (headerNav) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) {
        headerNav.classList.add('shadow-md', 'bg-white/95');
      } else {
        headerNav.classList.remove('shadow-md');
      }
    }, { passive: true });
  }

  // ── 3. AUTO-DISMISS NOTIFICATION ALERTS ──
  const alerts = document.querySelectorAll('.alert-dismissible');
  alerts.forEach(alert => {
    setTimeout(() => {
      alert.style.opacity = '0';
      alert.style.transform = 'translateY(-8px)';
      alert.style.transition = 'all 0.4s ease';
      setTimeout(() => alert.remove(), 400);
    }, 4500);
  });

  // ── 4. GLOBAL TOAST NOTIFICATION ──
  window.showToast = function(message, type = 'success', action = null) {
    let container = document.getElementById('vamos-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'vamos-toast-container';
      container.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    let bgClass = 'bg-slate-900 border border-slate-700 text-white';
    let icon = '🎉';
    if (type === 'error') {
      bgClass = 'bg-red-600 text-white shadow-red-500/30';
      icon = '⚠️';
    } else if (type === 'heart') {
      bgClass = 'bg-slate-900 text-white border border-red-500/50 shadow-lg shadow-red-500/20';
      icon = '❤️';
    } else if (type === 'info') {
      bgClass = 'bg-slate-800 text-white border border-slate-700';
      icon = 'ℹ️';
    }

    toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl text-xs font-bold transition-all duration-300 transform translate-y-4 opacity-0 ${bgClass}`;
    const iconSpan = document.createElement('span');
    iconSpan.className = 'text-sm shrink-0';
    iconSpan.textContent = icon;
    const textSpan = document.createElement('span');
    textSpan.textContent = message;
    toast.appendChild(iconSpan);
    toast.appendChild(textSpan);

    if (action && action.url && action.text) {
      const actionLink = document.createElement('a');
      actionLink.href = action.url;
      actionLink.textContent = action.text;
      actionLink.className = 'ml-1.5 px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-2xs rounded-lg font-black transition-colors shrink-0 shadow-sm';
      toast.appendChild(actionLink);
    }

    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-4', 'opacity-0');
    });

    setTimeout(() => {
      toast.classList.add('translate-y-4', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, 4500);
  };

  // ── 5. ONE-CLICK VOUCHER COPY ──
  window.copyVoucher = function(code, buttonElement) {
    if (!navigator.clipboard) {
      prompt('Mã voucher của bạn:', code);
      return;
    }
    navigator.clipboard.writeText(code).then(() => {
      showToast(`Đã sao chép mã voucher ${code}!`);
      if (buttonElement) {
        const originalText = buttonElement.innerHTML;
        buttonElement.innerHTML = 'ĐÃ SAO CHÉP ✓';
        buttonElement.classList.add('bg-green-600', 'hover:bg-green-700');
        setTimeout(() => {
          buttonElement.innerHTML = originalText;
          buttonElement.classList.remove('bg-green-600', 'hover:bg-green-700');
        }, 2000);
      }
    }).catch(() => {
      prompt('Mã voucher của bạn:', code);
    });
  };

  // ── 6. CURRENCY FORMATTER UTILITY ──
  const formatVND = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(amount) || 0);
  };

  // ── 7. PRODUCT DETAIL: REAL-TIME QUANTITY & STOCK LIVE VALIDATION ──
  initProductDetailQuantityAndStock();

  // ── 8. REAL-TIME LIVE SEARCH ENGINE (DESKTOP & MOBILE) ──
  initRealtimeLiveSearch('desktop-search-input', 'desktop-search-dropdown', 'desktop-search-clear', 'desktop-search-form');
  initRealtimeLiveSearch('mobile-search-input', 'mobile-search-dropdown', 'mobile-search-clear', 'mobile-search-form');

  // ── 9. GLOBAL REAL-TIME FORM FIELD VALIDATORS ──
  initGlobalRealtimeValidators();

  // ── 10. PRODUCT DETAIL: SAFE GALLERY THUMBNAIL SWITCHER ──
  const thumbBtns = document.querySelectorAll('.gallery-thumb-btn');
  const mainImage = document.getElementById('main-image');
  if (thumbBtns.length > 0 && mainImage) {
    thumbBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const url = btn.getAttribute('data-image-url');
        if (url) {
          mainImage.src = url;
          thumbBtns.forEach(b => {
            b.classList.remove('border-vamos-red');
            b.classList.add('border-gray-200');
          });
          btn.classList.remove('border-gray-200');
          btn.classList.add('border-vamos-red');
        }
      });
    });
  }

  // ── 11. PREVENT DOUBLE SUBMISSIONS ON CHECKOUT ──
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      const submitBtn = checkoutForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        if (submitBtn.dataset.submitted === 'true') {
          e.preventDefault();
          return false;
        }
        submitBtn.dataset.submitted = 'true';
        submitBtn.disabled = true;
        submitBtn.textContent = 'Đang xử lý đặt hàng COD...';
        submitBtn.classList.add('opacity-75', 'cursor-not-allowed');
      }
    });
  }

  // ── 12. AUTOMATIC CATALOG INSTANT FILTERING (STITCH SPEC) ──
  initAutomaticCatalogFiltering();

  // ── 13. WISHLIST ENGINE & GUEST AUTHENTICATION (STITCH SPEC) ──
  initWishlistEngine();

  // ── 14. DARK MODE / LIGHT MODE THEME ENGINE ──
  initThemeEngine();

  // ── 15. DEV/TEST LOGIN FILLER HELPER ──
  initTestLoginFiller();
  initTestAdminLoginFiller();
});

// ══════════════════════════════════════════════════════════
// SECTION A: PRODUCT DETAIL QUANTITY & STOCK REAL-TIME ENGINE
// ══════════════════════════════════════════════════════════
function initProductDetailQuantityAndStock() {
  const qtyInput = document.getElementById('qty-input');
  if (!qtyInput) return;

  const minusBtn = document.getElementById('qty-minus-btn');
  const plusBtn = document.getElementById('qty-plus-btn');
  const stepperBox = document.getElementById('qty-stepper-box');
  const stockBadge = document.getElementById('stock-status-badge');
  const validationMsg = document.getElementById('qty-validation-msg');
  const addToCartBtn = document.getElementById('btn-add-to-cart');
  const buyNowBtn = document.getElementById('btn-buy-now');
  const skuDisplay = document.getElementById('product-sku-display');
  const colorRadios = document.querySelectorAll('input[name="color"]');
  const sizeRadios = document.querySelectorAll('input[name="size"]');
  const selectedColorLabel = document.getElementById('selected-color-label');
  const selectedSizeLabel = document.getElementById('selected-size-label');

  const variants = window.PRODUCT_DATA?.variants || [];
  const MAX_RETAIL_LIMIT = 10;

  // Helper: Find current active variant
  function getActiveVariant() {
    const selectedColor = document.querySelector('input[name="color"]:checked')?.value;
    const selectedSize = document.querySelector('input[name="size"]:checked')?.value;

    if (!selectedColor || !selectedSize || variants.length === 0) {
      return null;
    }

    return variants.find(v => v.color_name === selectedColor && v.size_name === selectedSize) || null;
  }

  // Helper: Update variant info (SKU, Stock Badge, Stock Limits)
  function updateVariantInfo() {
    const variant = getActiveVariant();
    const selectedColor = document.querySelector('input[name="color"]:checked')?.value;
    const selectedSize = document.querySelector('input[name="size"]:checked')?.value;

    if (selectedColorLabel) {
      selectedColorLabel.textContent = selectedColor ? `: ${selectedColor}` : ': Chưa chọn';
    }
    if (selectedSizeLabel) {
      selectedSizeLabel.textContent = selectedSize ? `: ${selectedSize}` : ': Chưa chọn';
    }

    if (variant) {
      if (skuDisplay) {
        skuDisplay.textContent = `Mã SKU: ${variant.sku}`;
      }

      const stock = variant.stock_quantity;
      if (stockBadge) {
        stockBadge.textContent = '';
        const badgeSpan = document.createElement('span');
        if (stock <= 0) {
          badgeSpan.className = 'px-2 py-0.5 rounded text-xs font-bold text-red-600 bg-red-50 border border-red-200';
          badgeSpan.textContent = '❌ Tạm hết hàng';
        } else if (stock <= 5) {
          badgeSpan.className = 'px-2 py-0.5 rounded text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200';
          badgeSpan.textContent = `⚡ Sắp hết: Còn ${stock} đôi`;
        } else {
          badgeSpan.className = 'text-xs font-semibold text-green-600';
          badgeSpan.textContent = `✓ Còn hàng (${stock} đôi trong kho)`;
        }
        stockBadge.appendChild(badgeSpan);
      }
    } else {
      if (skuDisplay) {
        skuDisplay.textContent = 'Mã SKU: Chưa chọn biến thể';
      }
      if (stockBadge) {
        stockBadge.textContent = '';
        const badgeSpan = document.createElement('span');
        badgeSpan.className = 'text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded';
        badgeSpan.textContent = '⚠️ Vui lòng chọn Màu và Kích cỡ phù hợp';
        stockBadge.appendChild(badgeSpan);
      }
    }

    validateQuantity();
  }

  // Core Real-Time Validator function (Triggered on EVERY keystroke)
  function validateQuantity() {
    const variant = getActiveVariant();
    const rawVal = qtyInput.value;

    // Case 0: No valid variant matched
    if (!variant) {
      setInvalidState('⚠️ Quý khách vui lòng chọn đầy đủ Màu sắc và Kích cỡ phù hợp trước khi tiếp tục.', 'warning');
      if (minusBtn) minusBtn.disabled = true;
      if (plusBtn) plusBtn.disabled = true;
      qtyInput.disabled = true;
      return false;
    }

    // Case 1: Variant is out of stock in DB
    if (variant && variant.stock_quantity <= 0) {
      setInvalidState(
        `⚠️ Rất tiếc, biến thể Màu ${variant.color_name} - Size ${variant.size_name} hiện đã hết hàng. Quý khách vui lòng chọn màu hoặc kích cỡ khác!`,
        'error'
      );
      if (minusBtn) minusBtn.disabled = true;
      if (plusBtn) plusBtn.disabled = true;
      qtyInput.disabled = true;
      return false;
    }

    // Re-enable input if previously disabled
    qtyInput.disabled = false;
    if (minusBtn) minusBtn.disabled = false;
    if (plusBtn) plusBtn.disabled = false;

    // Case 2: Strict format check - rejects empty, non-integers, decimals (1.5), scientific notation (1e1), negatives
    const trimmedVal = typeof rawVal === 'string' ? rawVal.trim() : String(rawVal ?? '').trim();
    if (!/^[1-9]\d*$/.test(trimmedVal)) {
      setInvalidState('⚠️ Vui lòng nhập số lượng hợp lệ (phải là số nguyên dương từ 1 đến 10, không nhập số âm, số thập phân hay ký tự).', 'error');
      return false;
    }

    const num = Number(trimmedVal);
    if (!Number.isSafeInteger(num) || num < 1) {
      setInvalidState('⚠️ Số lượng đặt mua tối thiểu là 1 đôi.', 'error');
      return false;
    }

    // Case 4: Retail Wholesale Limit (User enters 99, 999, or > 10)
    if (num > MAX_RETAIL_LIMIT) {
      setInvalidState(
        `⚠️ Bạn đang nhập ${num} đôi. Có ai đặt ${num} đôi cho một đơn hàng bán lẻ không? Đơn hàng bán lẻ trên website tối đa 10 đôi/lần đặt để đảm bảo công bằng cho mọi khách hàng. Nếu quý khách có nhu cầu mua sỉ số lượng lớn (${num} đôi), vui lòng liên hệ Hotline 1900 2126 để nhận báo giá sỉ ưu đãi!`,
        'warning',
        '⚠️ Quá giới hạn lẻ (tối đa 10 đôi)'
      );
      return false;
    }

    // Case 5: Exceeds variant's available stock
    if (variant && num > variant.stock_quantity) {
      setInvalidState(
        `⚠️ Biến thể này hiện chỉ còn ${variant.stock_quantity} đôi trong kho. Quý khách không thể đặt vượt quá số lượng tồn khả dụng!`,
        'error',
        `❌ Vượt quá tồn kho (${variant.stock_quantity} đôi)`
      );
      return false;
    }

    // Valid state! Update stepper button disabled states accurately
    if (minusBtn) minusBtn.disabled = num <= 1;
    if (plusBtn) {
      const maxAllowed = Math.min(variant.stock_quantity, MAX_RETAIL_LIMIT);
      plusBtn.disabled = num >= maxAllowed;
    }

    setValidState(variant);
    return true;
  }

  function setInvalidState(message, level = 'error', badgeText = null) {
    if (validationMsg) {
      validationMsg.classList.remove('hidden');
      if (level === 'warning') {
        validationMsg.className = 'mt-2 p-3 bg-amber-50 border border-amber-300 rounded-lg text-xs font-bold text-amber-900 block leading-relaxed animate-pulse';
      } else {
        validationMsg.className = 'mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-xs font-bold text-red-700 block leading-relaxed';
      }
      validationMsg.textContent = message;
    }

    if (stockBadge && badgeText) {
      stockBadge.textContent = '';
      const badgeSpan = document.createElement('span');
      if (level === 'warning') {
        badgeSpan.className = 'px-2 py-0.5 rounded text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200';
      } else {
        badgeSpan.className = 'px-2 py-0.5 rounded text-xs font-bold text-red-600 bg-red-50 border border-red-200';
      }
      badgeSpan.textContent = badgeText;
      stockBadge.appendChild(badgeSpan);
    }

    if (stepperBox) {
      stepperBox.classList.remove('border-gray-200');
      if (level === 'warning') {
        stepperBox.classList.add('border-amber-400', 'ring-2', 'ring-amber-200', 'bg-amber-50/20');
        stepperBox.classList.remove('border-red-500', 'ring-red-200', 'bg-red-50/20');
      } else {
        stepperBox.classList.add('border-red-500', 'ring-2', 'ring-red-200', 'bg-red-50/20');
        stepperBox.classList.remove('border-amber-400', 'ring-amber-200', 'bg-amber-50/20');
      }
    }

    // Disable purchase buttons
    if (addToCartBtn) {
      addToCartBtn.disabled = true;
      addToCartBtn.classList.add('opacity-50', 'cursor-not-allowed');
    }
    if (buyNowBtn) {
      buyNowBtn.disabled = true;
      buyNowBtn.classList.add('opacity-50', 'cursor-not-allowed');
    }
  }

  function setValidState(variant) {
    if (validationMsg) {
      validationMsg.classList.add('hidden');
      validationMsg.textContent = '';
    }

    if (stockBadge && variant) {
      stockBadge.textContent = '';
      const badgeSpan = document.createElement('span');
      const stock = variant.stock_quantity;
      if (stock <= 0) {
        badgeSpan.className = 'px-2 py-0.5 rounded text-xs font-bold text-red-600 bg-red-50 border border-red-200';
        badgeSpan.textContent = '❌ Tạm hết hàng';
      } else if (stock <= 5) {
        badgeSpan.className = 'px-2 py-0.5 rounded text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200';
        badgeSpan.textContent = `⚡ Sắp hết: Còn ${stock} đôi`;
      } else {
        badgeSpan.className = 'text-xs font-semibold text-green-600';
        badgeSpan.textContent = `✓ Còn hàng (${stock} đôi trong kho)`;
      }
      stockBadge.appendChild(badgeSpan);
    }

    if (stepperBox) {
      stepperBox.classList.remove('border-red-500', 'border-amber-400', 'ring-2', 'ring-red-200', 'ring-amber-200', 'bg-red-50/20', 'bg-amber-50/20');
      stepperBox.classList.add('border-gray-200');
    }

    // Re-enable purchase buttons
    if (addToCartBtn) {
      addToCartBtn.disabled = false;
      addToCartBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }
    if (buyNowBtn) {
      buyNowBtn.disabled = false;
      buyNowBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }
  }

  // ── ATTACH REAL-TIME LISTENERS (Triggers immediately on typing) ──
  // Block non-digit keys: exponential 'e', minus '-', plus '+', decimal '.', ','
  qtyInput.addEventListener('keydown', (e) => {
    if (['e', 'E', '+', '-', '.', ','].includes(e.key)) {
      e.preventDefault();
    }
  });

  qtyInput.addEventListener('input', validateQuantity);
  qtyInput.addEventListener('keyup', validateQuantity);
  qtyInput.addEventListener('paste', () => setTimeout(validateQuantity, 10));
  qtyInput.addEventListener('change', validateQuantity);
  window.handleDetailQtyChange = validateQuantity;

  // Stepper Buttons
  if (minusBtn) {
    minusBtn.addEventListener('click', () => {
      const current = Number.parseInt(qtyInput.value, 10) || 1;
      if (current > 1) {
        qtyInput.value = current - 1;
        validateQuantity();
      }
    });
  }

  if (plusBtn) {
    plusBtn.addEventListener('click', () => {
      const current = Number.parseInt(qtyInput.value, 10) || 1;
      const variant = getActiveVariant();
      const maxAllowed = Math.min(variant ? variant.stock_quantity : MAX_RETAIL_LIMIT, MAX_RETAIL_LIMIT);

      if (current < maxAllowed) {
        qtyInput.value = current + 1;
        validateQuantity();
      } else if (current >= MAX_RETAIL_LIMIT) {
        setInvalidState(
          `⚠️ Đơn hàng bán lẻ tối đa 10 đôi/lần đặt. Quý khách có nhu cầu mua sỉ số lượng lớn vui lòng liên hệ Hotline 1900 2126 để nhận báo giá sỉ!`,
          'warning'
        );
      } else if (variant && current >= variant.stock_quantity) {
        setInvalidState(
          `⚠️ Đã đạt số lượng tồn kho tối đa của biến thể này (${variant.stock_quantity} đôi). Không thể tăng thêm!`,
          'error'
        );
      }
    });
  }

  // Color & Size Radio listeners
  colorRadios.forEach(r => r.addEventListener('change', updateVariantInfo));
  sizeRadios.forEach(r => r.addEventListener('change', updateVariantInfo));

  // Form Submit Interception Guard
  const form = qtyInput.closest('form');
  if (form) {
    form.addEventListener('submit', (e) => {
      if (!validateQuantity()) {
        e.preventDefault();
        window.showToast('Vui lòng kiểm tra lại số lượng sản phẩm trước khi tiếp tục!', 'error');
        qtyInput.focus();
        return false;
      }
    });
  }

  // Initial validation check on page load
  updateVariantInfo();
}

// ══════════════════════════════════════════════════════════
// SECTION B: REAL-TIME LIVE SEARCH AUTOCOMPLETE ENGINE
// ══════════════════════════════════════════════════════════
function initRealtimeLiveSearch(inputId, dropdownId, clearBtnId, formId) {
  const input = document.getElementById(inputId);
  const dropdown = document.getElementById(dropdownId);
  const clearBtn = document.getElementById(clearBtnId);
  const form = document.getElementById(formId);

  if (!input || !dropdown) return;

  let debounceTimer = null;
  let activeIndex = -1;
  let currentResults = [];
  let abortController = null;
  let activeRequestId = 0;

  // Helper: Safely append highlighted text nodes without dangerous innerHTML injection (XSS Immune)
  function safeAppendHighlightedText(targetElement, fullText, query) {
    const textStr = String(fullText || '');
    const queryStr = String(query || '').trim();

    if (!queryStr) {
      targetElement.textContent = textStr;
      return;
    }

    const lowerText = textStr.toLowerCase();
    const lowerQuery = queryStr.toLowerCase();

    let currentIndex = 0;
    let matchIndex = lowerText.indexOf(lowerQuery, currentIndex);

    if (matchIndex === -1) {
      targetElement.textContent = textStr;
      return;
    }

    while (matchIndex !== -1) {
      if (matchIndex > currentIndex) {
        targetElement.appendChild(document.createTextNode(textStr.substring(currentIndex, matchIndex)));
      }

      const highlightSpan = document.createElement('span');
      highlightSpan.className = 'text-vamos-red font-black underline decoration-red-300';
      highlightSpan.textContent = textStr.substring(matchIndex, matchIndex + queryStr.length);
      targetElement.appendChild(highlightSpan);

      currentIndex = matchIndex + queryStr.length;
      matchIndex = lowerText.indexOf(lowerQuery, currentIndex);
    }

    if (currentIndex < textStr.length) {
      targetElement.appendChild(document.createTextNode(textStr.substring(currentIndex)));
    }
  }

  // Safe Image URL validator (restricts to safe paths: http, https, /images)
  function getSafeImageUrl(url) {
    if (!url || typeof url !== 'string') return '/images/placeholder-shoe.png';
    const trimmed = url.trim();
    if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
      return trimmed;
    }
    return '/images/placeholder-shoe.png';
  }

  // Perform Fetch to Live Search API with AbortController to prevent race condition
  async function performSearch(query) {
    if (abortController) {
      try {
        abortController.abort();
      } catch (e) {}
    }
    abortController = new AbortController();
    const requestId = ++activeRequestId;

    let data = null;
    try {
      let res;
      try {
        res = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`, {
          signal: abortController.signal,
          headers: { 'Accept': 'application/json' }
        });
      } catch (err1) {
        if (err1.name === 'AbortError' || err1.code === 20 || (err1.message && err1.message.toLowerCase().includes('abort'))) {
          return;
        }
      }

      if (!res || !res.ok) {
        // Fallback to /products/live-search alias
        res = await fetch(`/products/live-search?q=${encodeURIComponent(query)}`, {
          signal: abortController.signal,
          headers: { 'Accept': 'application/json' }
        });
      }

      if (!res.ok) throw new Error('Search request failed with status ' + res.status);
      data = await res.json();
    } catch (err) {
      if (err.name === 'AbortError' || err.code === 20 || (err.message && err.message.toLowerCase().includes('abort'))) {
        return;
      }
      if (requestId !== activeRequestId) return;
      console.warn('Live search network error:', err);

      dropdown.replaceChildren();
      const errBox = document.createElement('div');
      errBox.className = 'p-4 text-center text-xs text-gray-500';
      const errP = document.createElement('p');
      errP.textContent = '⚠️ Không tìm thấy kết quả hoặc kết nối gián đoạn. Thử gõ lại từ khóa khác.';
      errBox.appendChild(errP);
      dropdown.appendChild(errBox);
      dropdown.classList.remove('hidden');
      return;
    }

    // Guard: Discard stale response if input or requestId changed
    if (requestId !== activeRequestId || input.value.trim() !== query) {
      return;
    }

    try {
      renderResults(data && data.results ? data.results : [], query);
    } catch (renderErr) {
      console.error('Live search render error:', renderErr);
    }
  }

  // Render Search Results Dropdown Safely using 100% DOM APIs
  function renderResults(results, query) {
    currentResults = results;
    activeIndex = -1;
    dropdown.replaceChildren();

    if (results.length === 0) {
      const emptyContainer = document.createElement('div');
      emptyContainer.className = 'p-5 text-center text-xs';

      const iconDiv = document.createElement('div');
      iconDiv.className = 'text-2xl mb-1.5';
      iconDiv.textContent = '👟';

      const titleP = document.createElement('p');
      titleP.className = 'font-bold text-vamos-dark mb-1';
      titleP.textContent = `Không tìm thấy sản phẩm khớp với "${query}"`;

      const tipP = document.createElement('p');
      tipP.className = 'text-gray-400 text-[11px] leading-relaxed';
      tipP.textContent = 'Gợi ý: Thử tìm theo danh mục như "Sneaker", "Sandal", "Active" hoặc mã "VM-"';

      emptyContainer.appendChild(iconDiv);
      emptyContainer.appendChild(titleP);
      emptyContainer.appendChild(tipP);
      dropdown.appendChild(emptyContainer);
      dropdown.classList.remove('hidden');
      return;
    }

    // Header bar
    const headerBar = document.createElement('div');
    headerBar.className = 'px-4 py-2 bg-gray-50 border-b border-gray-100 flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase tracking-wider';
    const headerTitle = document.createElement('span');
    headerTitle.textContent = `Gợi ý sản phẩm (${results.length})`;
    const headerBadge = document.createElement('span');
    headerBadge.className = 'text-vamos-red';
    headerBadge.textContent = '⚡ Live Search';
    headerBar.appendChild(headerTitle);
    headerBar.appendChild(headerBadge);
    dropdown.appendChild(headerBar);

    // Items list container
    const listContainer = document.createElement('div');
    listContainer.className = 'max-h-80 overflow-y-auto divide-y divide-gray-50';

    const formatSafePrice = (price) => {
      try {
        if (typeof formatVND === 'function') return formatVND(price);
        return (Number(price) || 0).toLocaleString('vi-VN') + ' ₫';
      } catch (e) {
        return (Number(price) || 0) + ' ₫';
      }
    };

    results.forEach((item, idx) => {
      const a = document.createElement('a');
      a.href = `/products/${encodeURIComponent(item.slug)}`;
      a.dataset.index = String(idx);
      a.className = 'live-search-item flex items-center gap-3 px-4 py-2.5 hover:bg-red-50/60 transition-colors border-b border-gray-100 last:border-none group';

      // Thumbnail
      const thumbBox = document.createElement('div');
      thumbBox.className = 'w-12 h-12 rounded-lg bg-slate-50 p-1 border border-slate-100 flex-shrink-0 flex items-center justify-center overflow-hidden';
      const img = document.createElement('img');
      img.className = 'w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform';
      img.src = getSafeImageUrl(item.image_url);
      img.alt = String(item.name || 'Sản phẩm');
      img.loading = 'lazy';
      img.onerror = () => {
        img.onerror = null;
        img.src = '/images/placeholder-shoe.png';
      };
      thumbBox.appendChild(img);
      a.appendChild(thumbBox);

      // Info Box
      const infoBox = document.createElement('div');
      infoBox.className = 'flex-grow min-w-0';

      const nameDiv = document.createElement('div');
      nameDiv.className = 'text-xs font-bold text-vamos-dark truncate group-hover:text-vamos-red';
      safeAppendHighlightedText(nameDiv, item.name, query);
      infoBox.appendChild(nameDiv);

      const metaDiv = document.createElement('div');
      metaDiv.className = 'text-[11px] text-gray-400 flex items-center gap-1.5 mt-0.5';
      const catSpan = document.createElement('span');
      catSpan.className = 'font-medium text-gray-600';
      catSpan.textContent = item.category_name || 'VAMOS';
      const dotSpan = document.createElement('span');
      dotSpan.textContent = '•';
      const skuSpan = document.createElement('span');
      skuSpan.textContent = item.product_code || '';
      metaDiv.appendChild(catSpan);
      metaDiv.appendChild(dotSpan);
      metaDiv.appendChild(skuSpan);
      infoBox.appendChild(metaDiv);

      const priceDiv = document.createElement('div');
      priceDiv.className = 'flex items-center gap-2 mt-1';
      const priceVal = Number(item.sale_price || item.base_price) || 0;
      const priceSpan = document.createElement('span');
      priceSpan.className = 'text-xs font-black text-vamos-red font-mono';
      priceSpan.textContent = formatSafePrice(priceVal);
      priceDiv.appendChild(priceSpan);

      if (item.sale_price) {
        const oldPriceSpan = document.createElement('span');
        oldPriceSpan.className = 'text-[10px] text-gray-400 line-through';
        oldPriceSpan.textContent = formatSafePrice(item.base_price);
        priceDiv.appendChild(oldPriceSpan);
      }
      infoBox.appendChild(priceDiv);
      a.appendChild(infoBox);

      // Stock status badge
      const badgeBox = document.createElement('div');
      badgeBox.className = 'flex-shrink-0';
      const stockBadge = document.createElement('span');
      if (item.in_stock) {
        stockBadge.className = 'text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded';
        stockBadge.textContent = 'Còn hàng';
      } else {
        stockBadge.className = 'text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded';
        stockBadge.textContent = 'Hết hàng';
      }
      badgeBox.appendChild(stockBadge);
      a.appendChild(badgeBox);

      listContainer.appendChild(a);
    });

    dropdown.appendChild(listContainer);

    // "Xem tất cả kết quả" Footer
    const footerLink = document.createElement('a');
    footerLink.href = `/products?q=${encodeURIComponent(query)}`;
    footerLink.className = 'block text-center py-2.5 px-4 text-xs font-bold text-vamos-red bg-red-50 hover:bg-red-100 transition-colors border-t border-red-100';
    footerLink.textContent = `Xem tất cả kết quả cho "${query}" ➔`;
    dropdown.appendChild(footerLink);

    dropdown.classList.remove('hidden');
  }

  // Keyboard navigation through suggestions
  function updateActiveItem() {
    const items = dropdown.querySelectorAll('.live-search-item');
    items.forEach((item, idx) => {
      if (idx === activeIndex) {
        item.classList.add('bg-red-50', 'ring-1', 'ring-vamos-red');
        item.scrollIntoView({ block: 'nearest' });
      } else {
        item.classList.remove('bg-red-50', 'ring-1', 'ring-vamos-red');
      }
    });
  }

  // ── ATTACH REAL-TIME INPUT EVENT LISTENERS ──
  input.addEventListener('input', () => {
    const query = input.value.trim();

    if (clearBtn) {
      if (query.length > 0) {
        clearBtn.classList.remove('hidden');
      } else {
        clearBtn.classList.add('hidden');
      }
    }

    clearTimeout(debounceTimer);

    if (query.length === 0) {
      dropdown.classList.add('hidden');
      dropdown.replaceChildren();
      currentResults = [];
      return;
    }

    if (query.length < 2) {
      dropdown.replaceChildren();
      const tipDiv = document.createElement('div');
      tipDiv.className = 'p-3 text-center text-xs text-gray-400';
      tipDiv.textContent = 'Nhập từ 2 ký tự trở lên để xem gợi ý...';
      dropdown.appendChild(tipDiv);
      dropdown.classList.remove('hidden');
      return;
    }

    // Show loading state safely with DOM API
    dropdown.replaceChildren();
    const loadBox = document.createElement('div');
    loadBox.className = 'p-4 flex items-center justify-center gap-2 text-xs text-gray-500';
    const spinner = document.createElement('div');
    spinner.className = 'w-4 h-4 border-2 border-vamos-red border-t-transparent rounded-full animate-spin';
    const loadText = document.createElement('span');
    loadText.textContent = `Đang tìm kiếm "${query}"...`;
    loadBox.appendChild(spinner);
    loadBox.appendChild(loadText);
    dropdown.appendChild(loadBox);
    dropdown.classList.remove('hidden');

    // Debounce API call by 250ms
    debounceTimer = setTimeout(() => {
      performSearch(query).catch(console.error);
    }, 250);
  });

  // Clear button click
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      clearBtn.classList.add('hidden');
      dropdown.classList.add('hidden');
      dropdown.replaceChildren();
      currentResults = [];
      input.focus();
    });
  }

  // Keyboard Navigation: ArrowDown, ArrowUp, Enter, Escape
  input.addEventListener('keydown', (e) => {
    const items = dropdown.querySelectorAll('.live-search-item');
    if (items.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      updateActiveItem();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
      updateActiveItem();
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0 && activeIndex < items.length) {
        e.preventDefault();
        items[activeIndex].click();
      }
    } else if (e.key === 'Escape') {
      dropdown.classList.add('hidden');
    }
  });

  // Close dropdown on click outside
  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !dropdown.contains(e.target) && (!clearBtn || !clearBtn.contains(e.target))) {
      dropdown.classList.add('hidden');
    }
  });

  // Re-open if user clicks back into input with existing text
  input.addEventListener('focus', () => {
    if (input.value.trim().length >= 2 && currentResults.length > 0) {
      dropdown.classList.remove('hidden');
    }
  });
}

// ══════════════════════════════════════════════════════════
// SECTION C: GLOBAL REAL-TIME FORM FIELD VALIDATION ENGINE
// ══════════════════════════════════════════════════════════
function initGlobalRealtimeValidators() {
  // ── 1. REAL-TIME EMAIL VALIDATION ON EVERY KEYSTROKE ──
  const emailInputs = document.querySelectorAll('input[type="email"]');
  emailInputs.forEach(input => {
    // Container for inline real-time feedback
    let helper = input.parentElement.querySelector('.email-live-helper');
    if (!helper) {
      helper = document.createElement('div');
      helper.className = 'email-live-helper text-[11px] font-bold mt-1 transition-all duration-200 hidden';
      input.parentElement.appendChild(helper);
    }

    const validateEmailField = () => {
      const val = (input.value || '').trim();
      if (!val) {
        helper.classList.add('hidden');
        input.classList.remove('border-red-500', 'border-amber-400', 'ring-2', 'ring-red-100');
        return;
      }

      // Check standard RFC email format
      const fullEmailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      const hasAt = val.includes('@');

      if (!hasAt) {
        if (val.length >= 3) {
          helper.textContent = "⚠️ Địa chỉ email phải chứa ký tự '@' (ví dụ: user@gmail.com)";
          helper.className = 'email-live-helper text-[11px] font-bold mt-1 text-amber-700 block';
          input.classList.add('border-amber-400');
          input.classList.remove('border-red-500');
        } else {
          helper.classList.add('hidden');
        }
      } else {
        const parts = val.split('@');
        const domain = parts[1] || '';

        // Case: User is still typing domain after @
        if (!domain.includes('.')) {
          if (domain.length < 3) {
            helper.textContent = 'Đang nhập tên miền (ví dụ: gmail.com, vamos.vn)...';
            helper.className = 'email-live-helper text-[11px] font-medium mt-1 text-gray-500 block';
            input.classList.remove('border-red-500');
          } else {
            helper.textContent = '⚠️ Email cần có phần mở rộng tên miền (ví dụ: .com, .vn, .net, .org)';
            helper.className = 'email-live-helper text-[11px] font-bold mt-1 text-amber-600 block';
            input.classList.add('border-amber-400');
            input.classList.remove('border-red-500');
          }
        } else if (domain.split('.')[1]?.length < 2) {
          helper.textContent = '⚠️ Phần mở rộng tên miền phải có ít nhất 2 ký tự (ví dụ: .vn, .com)';
          helper.className = 'email-live-helper text-[11px] font-bold mt-1 text-red-600 block';
          input.classList.add('border-red-500', 'ring-2', 'ring-red-100');
        } else if (fullEmailRegex.test(val)) {
          helper.textContent = '✓ Định dạng email hợp lệ';
          helper.className = 'email-live-helper text-[11px] font-bold mt-1 text-emerald-600 block';
          input.classList.remove('border-red-500', 'border-amber-400', 'ring-2', 'ring-red-100');
        } else {
          helper.textContent = '⚠️ Địa chỉ email không đúng định dạng';
          helper.className = 'email-live-helper text-[11px] font-bold mt-1 text-red-600 block';
          input.classList.add('border-red-500');
        }
      }
    };

    input.addEventListener('input', validateEmailField);
    input.addEventListener('keyup', validateEmailField);
    input.addEventListener('blur', () => {
      input.value = (input.value || '').trim();
      validateEmailField();
    });
  });

  // ── 2. REAL-TIME PHONE NUMBER VALIDATION ON KEYSTROKE ──
  const phoneInputs = document.querySelectorAll('input[type="tel"], input[name="phone"], input[name="recipient_phone"]');
  phoneInputs.forEach(input => {
    let helper = input.parentElement.querySelector('.phone-live-helper');
    if (!helper) {
      helper = document.createElement('div');
      helper.className = 'phone-live-helper text-[11px] font-bold mt-1 transition-all duration-200 hidden';
      input.parentElement.appendChild(helper);
    }

    const validatePhoneField = () => {
      const val = (input.value || '').trim();
      if (!val) {
        helper.classList.add('hidden');
        input.classList.remove('border-red-500', 'border-emerald-500', 'ring-2', 'ring-red-100');
        return;
      }

      const vnPhoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;

      if (vnPhoneRegex.test(val)) {
        helper.textContent = '✓ Số điện thoại hợp lệ (10 chữ số)';
        helper.className = 'phone-live-helper text-[11px] font-bold mt-1 text-emerald-600 block';
        input.classList.remove('border-red-500');
      } else if (val.length === 10) {
        helper.textContent = '⚠️ Đầu số không đúng (chỉ hỗ trợ đầu 03, 05, 07, 08, 09)';
        helper.className = 'phone-live-helper text-[11px] font-bold mt-1 text-red-600 block';
        input.classList.add('border-red-500');
      } else if (val.length < 10) {
        helper.textContent = `Đang nhập... (${val.length}/10 số)`;
        helper.className = 'phone-live-helper text-[11px] font-medium mt-1 text-gray-400 block';
        input.classList.remove('border-red-500');
      } else {
        helper.textContent = '⚠️ Số điện thoại không được vượt quá 10 chữ số';
        helper.className = 'phone-live-helper text-[11px] font-bold mt-1 text-red-600 block';
        input.classList.add('border-red-500');
      }
    };

    input.addEventListener('input', validatePhoneField);
    input.addEventListener('keyup', validatePhoneField);
  });

  // ── 3. REAL-TIME PASSWORD & CONFIRM PASSWORD MATCHING ──
  const pwdInput = document.getElementById('password');
  const confirmPwdInput = document.getElementById('confirm_password');

  if (pwdInput && confirmPwdInput) {
    let helper = confirmPwdInput.parentElement.querySelector('.confirm-pwd-live-helper');
    if (!helper) {
      helper = document.createElement('div');
      helper.className = 'confirm-pwd-live-helper text-[11px] font-bold mt-1 transition-all duration-200 hidden';
      confirmPwdInput.parentElement.appendChild(helper);
    }

    const checkMatch = () => {
      const p = pwdInput.value;
      const c = confirmPwdInput.value;

      if (!c) {
        helper.classList.add('hidden');
        confirmPwdInput.classList.remove('border-red-500', 'border-emerald-500');
        return;
      }

      if (p === c) {
        helper.textContent = '✓ Mật khẩu xác nhận hoàn toàn trùng khớp';
        helper.className = 'confirm-pwd-live-helper text-[11px] font-bold mt-1 text-emerald-600 block';
        confirmPwdInput.classList.remove('border-red-500');
        confirmPwdInput.classList.add('border-emerald-500');
      } else {
        helper.textContent = '⚠️ Mật khẩu xác nhận chưa khớp với mật khẩu trên';
        helper.className = 'confirm-pwd-live-helper text-[11px] font-bold mt-1 text-red-600 block';
        confirmPwdInput.classList.add('border-red-500');
        confirmPwdInput.classList.remove('border-emerald-500');
      }
    };

    pwdInput.addEventListener('input', checkMatch);
    confirmPwdInput.addEventListener('input', checkMatch);
  }

  // ── 4. AUTO-UPPERCASE VOUCHER CODE ON TYPING ──
  const voucherInputs = document.querySelectorAll('input[name="voucher_code"], #voucher_code');
  voucherInputs.forEach(input => {
    input.addEventListener('input', () => {
      if (typeof input.value === 'string') {
        const start = input.selectionStart;
        const end = input.selectionEnd;
        input.value = input.value.toUpperCase();
        input.setSelectionRange(start, end);
      }
    });
  });
}

// ══════════════════════════════════════════════════════════
// SECTION E: AUTOMATIC CATALOG INSTANT FILTERING (STITCH SPEC)
// ══════════════════════════════════════════════════════════
function initAutomaticCatalogFiltering() {
  const container = document.getElementById('catalog-pjax-container');
  const filterForm = document.getElementById('filterForm');
  if (!container && !filterForm) return;

  let activeFetchAbort = null;

  async function loadCatalogUrl(url, pushState = true) {
    if (activeFetchAbort) {
      activeFetchAbort.abort();
    }
    activeFetchAbort = new AbortController();

    const currentContainer = document.getElementById('catalog-pjax-container');
    if (currentContainer) {
      currentContainer.classList.add('opacity-50', 'pointer-events-none', 'transition-opacity', 'duration-200');
    }

    try {
      const res = await fetch(url, {
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        signal: activeFetchAbort.signal
      });
      if (!res.ok) throw new Error('Catalog fetch error: ' + res.status);
      const htmlText = await res.text();

      const parser = new DOMParser();
      const newDoc = parser.parseFromString(htmlText, 'text/html');
      const newContainer = newDoc.getElementById('catalog-pjax-container');

      if (newContainer && currentContainer) {
        currentContainer.innerHTML = newContainer.innerHTML;
        if (pushState) {
          window.history.pushState(null, '', url);
        }
        // Re-bind listeners on the new container and sync wishlist state
        initAutomaticCatalogFiltering();
        if (typeof window.syncWishlistUI === 'function') {
          window.syncWishlistUI();
        }
      } else {
        window.location.href = url;
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      console.warn('PJAX catalog failed, navigating naturally...', err);
      window.location.href = url;
    } finally {
      const activeEl = document.getElementById('catalog-pjax-container');
      if (activeEl) {
        activeEl.classList.remove('opacity-50', 'pointer-events-none');
      }
    }
  }

  function submitFiltersViaPjax() {
    const activeForm = document.getElementById('filterForm');
    if (!activeForm) return;

    const formData = new FormData(activeForm);
    const params = new URLSearchParams();

    // Check sort
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect && sortSelect.value) {
      params.set('sort', sortSelect.value);
    }

    for (const [key, val] of formData.entries()) {
      const trimmed = String(val || '').trim();
      if (trimmed && key !== 'sort') {
        params.set(key, trimmed);
      }
    }

    const newUrl = `/products?${params.toString()}`;
    loadCatalogUrl(newUrl, true).catch(console.error);
  }

  window.submitFiltersViaPjax = submitFiltersViaPjax;

  window.selectPricePreset = function(min, max, isActive) {
    const minInp = document.getElementById('minPriceInput');
    const maxInp = document.getElementById('maxPriceInput');
    if (isActive) {
      if (minInp) minInp.value = '';
      if (maxInp) maxInp.value = '';
    } else {
      if (minInp) minInp.value = min || '';
      if (maxInp) maxInp.value = max || '';
    }
    submitFiltersViaPjax();
  };

  // Radio button click handling (Gender, Size)
  const radios = (container || document).querySelectorAll('input[type="radio"]');
  radios.forEach(radio => {
    if (radio.checked && radio.value !== '') {
      radio.dataset.waschecked = 'true';
    }
    radio.addEventListener('click', function() {
      if (this.dataset.waschecked === 'true') {
        this.checked = false;
        this.dataset.waschecked = 'false';
        if (this.name === 'gender') {
          const allRadio = (container || document).querySelector('input[name="gender"][value=""]');
          if (allRadio) allRadio.checked = true;
        }
      } else {
        (container || document).querySelectorAll(`input[name="${this.name}"]`).forEach(r => r.dataset.waschecked = 'false');
        this.dataset.waschecked = 'true';
      }
      submitFiltersViaPjax();
    });
  });

  // Preset Price Buttons (Click để chọn nhanh, click lại để bỏ chọn)
  const presetBtns = (container || document).querySelectorAll('.preset-price-btn');
  presetBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const minInp = document.getElementById('minPriceInput');
      const maxInp = document.getElementById('maxPriceInput');
      const isActive = btn.dataset.active === 'true';
      if (isActive) {
        if (minInp) minInp.value = '';
        if (maxInp) maxInp.value = '';
      } else {
        if (minInp) minInp.value = btn.dataset.min || '';
        if (maxInp) maxInp.value = btn.dataset.max || '';
      }
      submitFiltersViaPjax();
    });
  });

  // Price range manual apply button & Enter key (Chuẩn UX E-commerce không phá hủy focus khi đang gõ)
  const applyPriceBtn = (container || document).querySelector('#btnApplyPrice');
  if (applyPriceBtn) {
    applyPriceBtn.addEventListener('click', (e) => {
      e.preventDefault();
      submitFiltersViaPjax();
    });
  }

  const minPriceInput = document.getElementById('minPriceInput');
  const maxPriceInput = document.getElementById('maxPriceInput');
  [minPriceInput, maxPriceInput].forEach(inp => {
    if (!inp) return;
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitFiltersViaPjax();
      }
    });
  });

  // Category links, Active Filter tags and Pagination links PJAX
  const filterLinks = (container || document).querySelectorAll('.catalog-filter-link, .catalog-pagination-link, .flex-wrap a[href^="/products"], a[href*="page="]');
  filterLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('/products')) {
        e.preventDefault();
        loadCatalogUrl(href, true).catch(console.error);
      }
    });
  });

  // Sort dropdown
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      submitFiltersViaPjax();
    });
  }

  // Handle browser Back / Forward
  if (!window._pjaxPopstateBound) {
    window._pjaxPopstateBound = true;
    window.addEventListener('popstate', () => {
      if (window.location.pathname === '/products') {
        loadCatalogUrl(window.location.href, false).catch(console.error);
      }
    });
  }
}

// ══════════════════════════════════════════════════════════
// SECTION F: SERVER-SIDE WISHLIST ENGINE (SQL SERVER INTEGRATION)
// ══════════════════════════════════════════════════════════
function initWishlistEngine() {
  if (window.IS_ADMIN) {
    return; // Admin layout strictly bypasses wishlist engine
  }

  // In-memory cache of Customer wishlist items from SQL Server
  let wishlistCache = [];
  let isWishlistLoaded = false;
  let isRequestInFlight = false;

  function getCsrfToken() {
    return window.CSRF_TOKEN || '';
  }

  function updateBadge(count) {
    const badge = document.getElementById('header-wishlist-badge');
    if (!badge) return;
    const num = typeof count === 'number' ? count : wishlistCache.length;
    if (num > 0) {
      badge.textContent = num > 99 ? '99+' : num;
      badge.classList.remove('hidden');
      badge.classList.add('flex');
    } else {
      badge.classList.add('hidden');
      badge.classList.remove('flex');
    }
  }

  // Synchronize heart icons on all product cards with server-side wishlist state
  window.syncWishlistUI = function() {
    if (!window.IS_AUTHENTICATED || !window.IS_CUSTOMER) {
      // Guest: All heart buttons remain in unselected state
      document.querySelectorAll('.btn-wishlist').forEach(btn => {
        const svg = btn.querySelector('svg');
        btn.classList.remove('text-red-600');
        btn.classList.add('text-slate-400');
        if (svg) svg.setAttribute('fill', 'none');
        btn.setAttribute('title', 'Thêm vào yêu thích (Yêu cầu đăng nhập)');
      });
      updateBadge(0);
      return;
    }

    const idSet = new Set(wishlistCache.map(i => String(i.id)));
    document.querySelectorAll('.btn-wishlist').forEach(btn => {
      const pid = String(btn.dataset.productId || '');
      const svg = btn.querySelector('svg');
      if (!svg) return;

      if (idSet.has(pid)) {
        btn.classList.add('text-red-600');
        btn.classList.remove('text-slate-400');
        svg.setAttribute('fill', 'currentColor');
        btn.setAttribute('title', 'Đã lưu trong yêu thích (Nhấn để bỏ lưu)');
      } else {
        btn.classList.remove('text-red-600');
        btn.classList.add('text-slate-400');
        svg.setAttribute('fill', 'none');
        btn.setAttribute('title', 'Thêm vào yêu thích');
      }
    });

    updateBadge(wishlistCache.length);
  };

  // Fetch wishlist from SQL Server
  async function fetchServerWishlist() {
    if (!window.IS_AUTHENTICATED || !window.IS_CUSTOMER) {
      wishlistCache = [];
      window.syncWishlistUI();
      return;
    }

    try {
      const res = await fetch('/api/wishlist', {
        headers: {
          'Accept': 'application/json'
        }
      });
      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        wishlistCache = data.data;
        isWishlistLoaded = true;
        window.syncWishlistUI();
      }
    } catch (err) {
      console.warn('[Wishlist] Failed to fetch server wishlist:', err);
    }
  }

  // Safe migration of legacy localStorage customer items
  async function checkAndMigrateLegacyCustomerItems() {
    if (!window.IS_AUTHENTICATED || !window.IS_CUSTOMER || !window.CURRENT_USER_ID) return;
    const legacyKey = `vamos_user_wishlist_${window.CURRENT_USER_ID}`;
    try {
      const raw = localStorage.getItem(legacyKey);
      if (!raw) return;
      const legacyItems = JSON.parse(raw);
      if (Array.isArray(legacyItems) && legacyItems.length > 0) {
        const productIds = legacyItems
          .map((item) => {
            const rawId = item && item.id;
            if (typeof rawId !== 'number' && (typeof rawId !== 'string' || rawId.trim() === '')) {
              return -1;
            }
            return Number(rawId);
          })
          .filter((id) => Number.isSafeInteger(id) && id > 0);
        if (productIds.length > 0) {
          const res = await fetch('/api/wishlist/migrate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'X-CSRF-Token': getCsrfToken()
            },
            body: JSON.stringify({ productIds, _csrf: getCsrfToken() })
          });
          const data = await res.json();
          if (data.success) {
            // Remove legacy localStorage key only after verified successful migration
            localStorage.removeItem(legacyKey);
            if (data.migratedCount > 0 && typeof window.showToast === 'function') {
              window.showToast(`✨ Đã đồng bộ ${data.migratedCount} sản phẩm yêu thích vào tài khoản!`, 'heart');
            }
          }
        }
      }
    } catch (e) {
      console.warn('[Wishlist] Legacy migration skipped/failed:', e);
    }
  }

  // Render modal content
  function renderWishlistModalContent() {
    const guestBanner = document.getElementById('wishlist-guest-banner');
    const itemsContainer = document.getElementById('wishlist-items-container');
    const emptyState = document.getElementById('wishlist-empty-state');
    const countBadge = document.getElementById('wishlist-modal-count');

    // Guest banner visibility
    if (guestBanner) {
      if (!window.IS_AUTHENTICATED || !window.IS_CUSTOMER) {
        guestBanner.classList.remove('hidden');
      } else {
        guestBanner.classList.add('hidden');
      }
    }

    if (!window.IS_AUTHENTICATED || !window.IS_CUSTOMER) {
      if (countBadge) countBadge.textContent = '0 món';
      if (itemsContainer) itemsContainer.replaceChildren();
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    }

    if (countBadge) {
      countBadge.textContent = `${wishlistCache.length} món`;
    }

    if (itemsContainer && emptyState) {
      itemsContainer.replaceChildren();

      if (wishlistCache.length === 0) {
        emptyState.classList.remove('hidden');
      } else {
        emptyState.classList.add('hidden');

        wishlistCache.forEach(item => {
          const itemEl = document.createElement('div');
          itemEl.className = 'flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 bg-white transition-all';

          // Link & thumbnail
          const thumbLink = document.createElement('a');
          thumbLink.href = `/products/${encodeURIComponent(item.slug || '')}`;
          thumbLink.className = 'w-14 h-14 rounded-lg bg-slate-50 p-1 flex-shrink-0 flex items-center justify-center overflow-hidden border border-slate-100';
          const img = document.createElement('img');
          img.src = item.img || '/images/placeholder-shoe.png';
          img.alt = item.name || '';
          img.className = 'w-full h-full object-contain mix-blend-multiply';
          img.onerror = () => {
            img.onerror = null;
            img.src = '/images/placeholder-shoe.png';
          };
          thumbLink.appendChild(img);

          // Details
          const infoBox = document.createElement('div');
          infoBox.className = 'flex-1 min-w-0';

          const titleLink = document.createElement('a');
          titleLink.href = `/products/${encodeURIComponent(item.slug || '')}`;
          titleLink.className = 'text-xs font-bold text-slate-800 hover:text-red-600 truncate block';
          titleLink.textContent = item.name || 'Sản phẩm VAMOS';

          const priceP = document.createElement('p');
          priceP.className = 'text-xs font-black text-red-600 mt-0.5';
          priceP.textContent = formatVND(item.price);

          const ctaLink = document.createElement('a');
          ctaLink.href = `/products/${encodeURIComponent(item.slug || '')}`;
          ctaLink.className = 'text-2xs text-slate-400 hover:text-slate-700 font-semibold inline-flex items-center gap-0.5 mt-0.5';
          ctaLink.textContent = 'Xem chi tiết →';

          infoBox.appendChild(titleLink);
          infoBox.appendChild(priceP);
          infoBox.appendChild(ctaLink);

          // Remove Button
          const removeBtn = document.createElement('button');
          removeBtn.type = 'button';
          removeBtn.className = 'btn-remove-wishlist-item p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors';
          removeBtn.dataset.id = String(item.id);
          removeBtn.title = 'Xóa khỏi danh sách yêu thích';
          removeBtn.innerHTML = '<svg class="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>';

          itemEl.appendChild(thumbLink);
          itemEl.appendChild(infoBox);
          itemEl.appendChild(removeBtn);

          itemsContainer.appendChild(itemEl);
        });
      }
    }
  }

  // Open Full Wishlist Modal
  window.openWishlistModal = async function() {
    const modal = document.getElementById('vamos-wishlist-modal');
    const card = document.getElementById('vamos-wishlist-card');
    if (!modal) return;

    if (window.IS_AUTHENTICATED && window.IS_CUSTOMER && !isWishlistLoaded) {
      await fetchServerWishlist();
    }

    renderWishlistModalContent();

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.classList.add('overflow-hidden');

    requestAnimationFrame(() => {
      if (card) {
        card.classList.remove('scale-95', 'opacity-0');
        card.classList.add('scale-100', 'opacity-100');
      }
    });
  };

  // Close Wishlist Modal
  window.closeWishlistModal = function() {
    const modal = document.getElementById('vamos-wishlist-modal');
    const card = document.getElementById('vamos-wishlist-card');
    if (!modal) return;

    if (card) {
      card.classList.remove('scale-100', 'opacity-100');
      card.classList.add('scale-95', 'opacity-0');
    }

    setTimeout(() => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
    }, 200);
  };

  // Toggle Wishlist for a Product
  window.toggleWishlist = async function(productData, buttonEl) {
    if (window.IS_ADMIN) {
      if (typeof window.showToast === 'function') {
        window.showToast('Tài khoản Quản trị viên không sử dụng danh sách yêu thích.', 'info');
      }
      return;
    }

    // 1. Guest Authentication Guard
    if (!window.IS_AUTHENTICATED || !window.IS_CUSTOMER) {
      const currentPath = window.location.pathname + window.location.search;
      const safeReturnUrl = encodeURIComponent(currentPath.startsWith('/') ? currentPath : '/');
      if (typeof window.showToast === 'function') {
        window.showToast(
          'Vui lòng đăng nhập để thêm sản phẩm vào danh sách yêu thích.',
          'info',
          { text: 'Đăng nhập ngay', url: `/auth/login?returnUrl=${safeReturnUrl}` }
        );
      }
      return;
    }

    if (!productData || !productData.id || productData.id === 'undefined') {
      console.warn('Invalid productData for wishlist action');
      return;
    }

    if (isRequestInFlight) return;
    isRequestInFlight = true;

    const pid = Number.parseInt(productData.id, 10);
    const csrfToken = getCsrfToken();

    try {
      const res = await fetch('/api/wishlist/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({ productId: pid, _csrf: csrfToken })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Không thể cập nhật danh sách yêu thích.');
      }

      // Update cache
      if (data.inWishlist) {
        wishlistCache.unshift({
          id: pid,
          name: productData.name,
          slug: productData.slug,
          price: productData.price,
          img: productData.img,
          added_at: new Date().toISOString()
        });
      } else {
        wishlistCache = wishlistCache.filter(i => String(i.id) !== String(pid));
      }

      // Kinetic bounce animation on button
      if (buttonEl) {
        buttonEl.classList.add('animate-bounce');
        setTimeout(() => buttonEl.classList.remove('animate-bounce'), 600);
      }

      window.syncWishlistUI();

      if (typeof window.showToast === 'function') {
        if (data.inWishlist) {
          window.showToast(`❤️ Đã lưu "${productData.name}" vào danh sách yêu thích!`, 'heart');
        } else {
          window.showToast(`Đã bỏ lưu "${productData.name}" khỏi danh sách yêu thích.`, 'info');
        }
      }

      // If modal is currently open, refresh its contents
      const modal = document.getElementById('vamos-wishlist-modal');
      if (modal && !modal.classList.contains('hidden')) {
        renderWishlistModalContent();
      }
    } catch (err) {
      console.error('[Wishlist Toggle Error]:', err);
      if (typeof window.showToast === 'function') {
        window.showToast(err.message || 'Lỗi khi cập nhật danh sách yêu thích.', 'error');
      }
      window.syncWishlistUI(); // restore UI
    } finally {
      isRequestInFlight = false;
    }
  };

  // Remove single item via API
  async function removeWishlistItem(productId) {
    if (!window.IS_AUTHENTICATED || !window.IS_CUSTOMER) return;
    const pid = Number.parseInt(productId, 10);
    const csrfToken = getCsrfToken();

    try {
      const res = await fetch(`/api/wishlist/items/${pid}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'X-CSRF-Token': csrfToken
        }
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Không thể xóa sản phẩm khỏi danh sách.');
      }

      wishlistCache = wishlistCache.filter(i => String(i.id) !== String(pid));
      window.syncWishlistUI();
      renderWishlistModalContent();

      if (typeof window.showToast === 'function') {
        window.showToast('Đã xóa sản phẩm khỏi danh sách yêu thích.', 'info');
      }
    } catch (err) {
      console.error('[Wishlist Remove Error]:', err);
      if (typeof window.showToast === 'function') {
        window.showToast(err.message || 'Lỗi khi xóa sản phẩm.', 'error');
      }
    }
  }

  // Clear all items via API
  async function clearAllWishlist() {
    if (!window.IS_AUTHENTICATED || !window.IS_CUSTOMER) return;
    const csrfToken = getCsrfToken();

    try {
      const res = await fetch('/api/wishlist', {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'X-CSRF-Token': csrfToken
        }
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Không thể xóa danh sách yêu thích.');
      }

      wishlistCache = [];
      window.syncWishlistUI();
      renderWishlistModalContent();

      if (typeof window.showToast === 'function') {
        window.showToast('Đã xóa tất cả sản phẩm khỏi danh sách yêu thích.', 'info');
      }
    } catch (err) {
      console.error('[Wishlist Clear Error]:', err);
      if (typeof window.showToast === 'function') {
        window.showToast(err.message || 'Lỗi khi xóa toàn bộ danh sách.', 'error');
      }
    }
  }

  // Global Event Delegation for Wishlist
  if (!window._wishlistEventsBound) {
    window._wishlistEventsBound = true;

    document.addEventListener('click', (e) => {
      // 1. Product card heart button click
      const btn = e.target.closest('.btn-wishlist');
      if (btn) {
        e.preventDefault();
        e.stopPropagation();
        const productData = {
          id: btn.dataset.productId,
          name: btn.dataset.productName,
          slug: btn.dataset.productSlug,
          price: btn.dataset.productPrice,
          img: btn.dataset.productImg
        };
        window.toggleWishlist(productData, btn);
        return;
      }

      // 2. Header Wishlist Icon Click -> Open Modal
      const headerBtn = e.target.closest('#header-wishlist-btn');
      if (headerBtn) {
        e.preventDefault();
        window.openWishlistModal();
        return;
      }

      // 3. Remove single item inside Wishlist Modal
      const removeBtn = e.target.closest('.btn-remove-wishlist-item');
      if (removeBtn) {
        e.preventDefault();
        const pid = removeBtn.dataset.id;
        removeWishlistItem(pid).catch((err) => {
          console.error('[Wishlist Remove Fallback Error]:', err);
        });
        return;
      }

      // 4. Clear all button inside Wishlist Modal
      if (e.target.closest('#btn-clear-all-wishlist')) {
        e.preventDefault();
        clearAllWishlist().catch((err) => {
          console.error('[Wishlist Clear Fallback Error]:', err);
        });
        return;
      }

      // 5. Modal Close Triggers
      if (e.target.closest('#btn-close-wishlist-modal') || e.target.closest('#btn-dismiss-wishlist-modal') || e.target.classList.contains('modal-backdrop')) {
        window.closeWishlistModal();
        return;
      }
    });

    // ESC key to close modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        window.closeWishlistModal();
      }
    });
  }

  // Double-Click Submission Protection & Image Fallbacks
  initFormAndImageHardening();

  // Initial Data Load & UI Sync
  if (window.IS_AUTHENTICATED && window.IS_CUSTOMER) {
    checkAndMigrateLegacyCustomerItems()
      .then(() => fetchServerWishlist())
      .catch((err) => {
        console.warn('[Wishlist] Initial sync failed:', err);
      });
  } else {
    window.syncWishlistUI();
  }
}

// ══════════════════════════════════════════════════════════
// SECTION G: FORM HARDENING & DOUBLE-CLICK PREVENTION
// ══════════════════════════════════════════════════════════
function initFormAndImageHardening() {
  if (window._formHardeningBound) return;
  window._formHardeningBound = true;

  // Checkout Form Double-Click Protection
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      if (checkoutForm.dataset.submitting === 'true') {
        e.preventDefault();
        return;
      }
      checkoutForm.dataset.submitting = 'true';
      const submitBtn = checkoutForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('opacity-75', 'cursor-not-allowed');
        const origText = submitBtn.textContent;
        const selectedMethod = checkoutForm.querySelector('input[name="payment_method"]:checked')?.value || 'COD';
        const loadingLabel = selectedMethod === 'BANK_TRANSFER'
          ? 'Đang tạo đơn & chuyển tới trang thanh toán QR (SePay)...'
          : 'Đang xác nhận đơn hàng COD...';
        submitBtn.innerHTML = `<span class="inline-block animate-spin mr-2">⏳</span> ${loadingLabel}`;
        // Reset after 10s if response hung
        setTimeout(() => {
          checkoutForm.dataset.submitting = 'false';
          submitBtn.disabled = false;
          submitBtn.classList.remove('opacity-75', 'cursor-not-allowed');
          submitBtn.textContent = origText;
        }, 10000);
      }
    });
  }

  // Detail Add To Cart Debounce Protection
  const addToCartBtn = document.getElementById('btn-add-to-cart');
  if (addToCartBtn) {
    let lastClick = 0;
    addToCartBtn.addEventListener('click', (e) => {
      const now = Date.now();
      if (now - lastClick < 600) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      lastClick = now;
    }, true);
  }

  // Global Image Error Fallback Handler
  document.querySelectorAll('img').forEach(img => {
    if (img.dataset.fallbackApplied === '1' || img.dataset.customFallback) return;
    const applyFallback = function() {
      if (img.dataset.fallbackApplied === '1') return;
      img.dataset.fallbackApplied = '1';
      img.onerror = null;
      img.src = '/images/placeholder-shoe.png';
    };
    if (img.complete && img.naturalWidth === 0) {
      applyFallback();
    } else if (!img.onerror) {
      img.onerror = applyFallback;
    }
  });
}

// ══════════════════════════════════════════════════════════
// SECTION H: DARK MODE / LIGHT MODE THEME ENGINE
// ══════════════════════════════════════════════════════════
function initThemeEngine() {
  const THEME_KEY = 'vamos_theme';

  function getStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (e) {
      return null;
    }
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  function toggleTheme() {
    const isCurrentlyDark = document.documentElement.classList.contains('dark');
    const newTheme = isCurrentlyDark ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_KEY, newTheme);
    } catch (e) {}
    applyTheme(newTheme);

    if (typeof window.showToast === 'function') {
      window.showToast(newTheme === 'dark' ? '🌙 Đã chuyển sang giao diện Tối' : '☀️ Đã chuyển sang giao diện Sáng', 'info');
    }
  }

  window.toggleTheme = toggleTheme;

  // Bind click on all theme toggle buttons on the page
  const toggleSelectors = ['#storefront-theme-toggle', '#theme-toggle-btn', '.btn-theme-toggle'];
  toggleSelectors.forEach(sel => {
    document.querySelectorAll(sel).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleTheme();
      });
    });
  });

  // Listen to OS theme changes if user hasn't set an explicit preference
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!getStoredTheme()) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  } catch (e) {}
}

// ══════════════════════════════════════════════════════════
// SECTION I: DEVELOPMENT / TEST LOGIN ACCOUNT FILLER
// ══════════════════════════════════════════════════════════
function initTestLoginFiller() {
  const fillBtn = document.getElementById('btn-fill-test-account');
  if (!fillBtn) return;

  fillBtn.addEventListener('click', () => {
    const email = fillBtn.dataset.testEmail || '';
    const password = fillBtn.dataset.testPassword || '';
    if (!email || !password) return;

    const form = fillBtn.closest('form') || document;
    const emailInput = form.querySelector('#email, input[name="email"]');
    const passwordInput = form.querySelector('#password, input[name="password"]');
    const statusEl = document.getElementById('test-login-filler-status');

    if (emailInput) {
      emailInput.value = email;
      emailInput.dispatchEvent(new Event('input', { bubbles: true }));
      emailInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (passwordInput) {
      if (passwordInput.type !== 'password') {
        passwordInput.type = 'password';
      }
      passwordInput.value = password;
      passwordInput.dispatchEvent(new Event('input', { bubbles: true }));
      passwordInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (statusEl) {
      statusEl.textContent = 'Đã điền tài khoản test';
      statusEl.classList.remove('hidden');
    }
  });
}

function initTestAdminLoginFiller() {
  const fillBtn = document.getElementById('btn-fill-test-admin-account');
  if (!fillBtn) return;

  fillBtn.addEventListener('click', () => {
    const email = fillBtn.dataset.testAdminEmail || '';
    const password = fillBtn.dataset.testAdminPassword || '';
    if (!email || !password) return;

    const form = fillBtn.closest('form') || document;
    const emailInput = form.querySelector('#email, input[name="email"]');
    const passwordInput = form.querySelector('#password, input[name="password"]');
    const statusEl = document.getElementById('test-admin-login-filler-status');

    if (emailInput) {
      emailInput.value = email;
      emailInput.dispatchEvent(new Event('input', { bubbles: true }));
      emailInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (passwordInput) {
      if (passwordInput.type !== 'password') {
        passwordInput.type = 'password';
      }
      passwordInput.value = password;
      passwordInput.dispatchEvent(new Event('input', { bubbles: true }));
      passwordInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (statusEl) {
      statusEl.textContent = 'Đã điền tài khoản Admin';
      statusEl.classList.remove('hidden');
    }
  });
}
