(function () {
  const MODAL_ID = 'CartPreviewModal';
  const CHECKOUT_URL = '/checkout';
  let lastFocus = null;

  function ensureModal() {
    let modal = document.getElementById(MODAL_ID);
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = MODAL_ID;
    modal.className = 'cart-preview-modal';
    modal.setAttribute('hidden', '');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Product preview');
    modal.innerHTML = `
      <button type="button" class="cart-preview-modal__overlay" data-cart-preview-close aria-label="Close preview"></button>
      <div class="cart-preview-modal__dialog">
        <button type="button" class="cart-preview-modal__close" data-cart-preview-close aria-label="Close preview">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
          </svg>
        </button>
        <div class="cart-preview-modal__image-wrap">
          <img class="cart-preview-modal__image" data-cart-preview-image alt="" width="800" height="800">
        </div>
        <a class="cart-preview-modal__checkout" href="${CHECKOUT_URL}">Proceed To Checkout</a>
      </div>
    `;
    document.body.appendChild(modal);
    return modal;
  }

  function openModal(src, alt) {
    if (!src) return;
    const modal = ensureModal();
    const img = modal.querySelector('[data-cart-preview-image]');
    lastFocus = document.activeElement;

    img.src = src;
    img.alt = alt || 'Product preview';
    modal.removeAttribute('hidden');
    document.body.classList.add('cart-preview-modal-open');

    const closeBtn = modal.querySelector('.cart-preview-modal__close');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    const modal = document.getElementById(MODAL_ID);
    if (!modal || modal.hasAttribute('hidden')) return;

    modal.setAttribute('hidden', '');
    document.body.classList.remove('cart-preview-modal-open');

    const img = modal.querySelector('[data-cart-preview-image]');
    if (img) {
      img.removeAttribute('src');
      img.alt = '';
    }

    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
    }
    lastFocus = null;
  }

  document.addEventListener('click', function (event) {
    const trigger = event.target.closest('[data-cart-preview-trigger]');
    if (trigger) {
      event.preventDefault();
      event.stopPropagation();
      openModal(trigger.getAttribute('data-preview-src'), trigger.getAttribute('data-preview-alt'));
      return;
    }

    if (event.target.closest('[data-cart-preview-close]')) {
      event.preventDefault();
      closeModal();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    const modal = document.getElementById(MODAL_ID);
    if (modal && !modal.hasAttribute('hidden')) {
      closeModal();
    }
    closeRemoveModal();
  });

  /* Confirm before removing a line on the cart page (drawer untouched). */
  const REMOVE_MODAL_ID = 'CartRemoveConfirmModal';
  const TRASH_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' +
    '<path d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-3 6h12l-1 12H7L6 9Zm4 2v8h1.5v-8H10Zm2.5 0v8H14v-8h-1.5Z"/></svg>';
  let pendingRemove = null;
  let removeLastFocus = null;

  function ensureRemoveModal() {
    let modal = document.getElementById(REMOVE_MODAL_ID);
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = REMOVE_MODAL_ID;
    modal.className = 'cart-remove-modal';
    modal.setAttribute('hidden', '');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'CartRemoveConfirmTitle');
    modal.innerHTML = `
      <button type="button" class="cart-remove-modal__overlay" data-cart-remove-keep aria-label="Keep item"></button>
      <div class="cart-remove-modal__dialog">
        <button type="button" class="cart-remove-modal__close" data-cart-remove-keep aria-label="Close">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
          </svg>
        </button>
        <p class="cart-remove-modal__title" id="CartRemoveConfirmTitle">
          <span class="cart-remove-modal__title-icon">${TRASH_SVG}</span>
          Are you sure you want to remove this item?
        </p>
        <div class="cart-remove-modal__image-wrap">
          <img class="cart-remove-modal__image" data-cart-remove-image alt="" width="600" height="600">
        </div>
        <div class="cart-remove-modal__actions">
          <button type="button" class="cart-remove-modal__remove" data-cart-remove-confirm>
            <span class="cart-remove-modal__btn-icon">${TRASH_SVG}</span>Remove
          </button>
          <button type="button" class="cart-remove-modal__keep" data-cart-remove-keep>Keep</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    return modal;
  }

  function getItemImage(cartItem) {
    const trigger = cartItem && cartItem.querySelector('[data-preview-src]');
    const src = trigger && trigger.getAttribute('data-preview-src');
    if (src) return { src: src, alt: trigger.getAttribute('data-preview-alt') || '' };
    const img = cartItem && cartItem.querySelector('.cart-item__image');
    return img ? { src: img.currentSrc || img.src, alt: img.alt || '' } : null;
  }

  function openRemoveModal(removeButton) {
    const cartItems = removeButton.closest('cart-items');
    if (!cartItems) return;
    pendingRemove = { cartItems: cartItems, index: removeButton.dataset.index };

    const modal = ensureRemoveModal();
    const image = getItemImage(removeButton.closest('.cart-item'));
    const wrap = modal.querySelector('.cart-remove-modal__image-wrap');
    const img = modal.querySelector('[data-cart-remove-image]');
    if (image && image.src) {
      img.src = image.src;
      img.alt = image.alt;
      wrap.hidden = false;
    } else {
      img.removeAttribute('src');
      wrap.hidden = true;
    }

    removeLastFocus = document.activeElement;
    modal.removeAttribute('hidden');
    document.body.classList.add('cart-preview-modal-open');
    modal.querySelector('[data-cart-remove-confirm]').focus();
  }

  function closeRemoveModal() {
    const modal = document.getElementById(REMOVE_MODAL_ID);
    if (!modal || modal.hasAttribute('hidden')) return;
    modal.setAttribute('hidden', '');
    document.body.classList.remove('cart-preview-modal-open');
    pendingRemove = null;
    if (removeLastFocus && typeof removeLastFocus.focus === 'function') removeLastFocus.focus();
    removeLastFocus = null;
  }

  // Capture phase: runs before CartRemoveButton's own click handler.
  document.addEventListener(
    'click',
    function (event) {
      const removeButton = event.target.closest('cart-items cart-remove-button');
      if (removeButton) {
        event.preventDefault();
        event.stopImmediatePropagation();
        openRemoveModal(removeButton);
        return;
      }

      if (event.target.closest('[data-cart-remove-confirm]')) {
        event.preventDefault();
        const target = pendingRemove;
        closeRemoveModal();
        if (target) target.cartItems.updateQuantity(target.index, 0);
        return;
      }

      if (event.target.closest('[data-cart-remove-keep]')) {
        event.preventDefault();
        closeRemoveModal();
      }
    },
    true
  );
})();
