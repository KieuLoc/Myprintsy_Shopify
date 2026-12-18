/**
 * Remind_checkout_again
 * ponytail: order lines are the cart snapshot saved on checkout click (same browser).
 * Logged-in customers also use their latest order. A custom pixel cannot write
 * storefront localStorage. Upgrade path: checkout UI extension on the thank-you page.
 * Ceiling: checkout click then emptying the cart without paying can still arm the popup.
 */
(function () {
  const ARMED = 'remind-checkout-again-armed';
  const CART = 'remind-checkout-again-cart';
  const DISMISSED = 'remind-checkout-again-dismissed';
  const SHOWN = 'remind-checkout-again-shown';
  const ORDER_DONE = 'cart-reminder-order-completed';

  class RemindCheckoutAgain extends HTMLElement {
    connectedCallback() {
      this.modal = this.querySelector('.remind-checkout-again');
      this.orderBox = this.querySelector('[data-order-items]');
      this.recBox = this.querySelector('[data-recommend-items]');
      this.recTitle = this.querySelector('[data-recommend-title]');
      this.countdownEl = this.querySelector('[data-remind-countdown]');
      this._source = null;
      this.bindUi();
      if (window.Shopify && Shopify.designMode) return;

      this.persistCartSnapshot();
      this.bindArm();
      if (this.dataset.forceShow === 'true') {
        this.openPreview();
        return;
      }
      this.schedule();
    }

    disconnectedCallback() {
      document.removeEventListener('click', this._onClick, true);
      document.removeEventListener('submit', this._onSubmit, true);
      document.removeEventListener('keydown', this._onKey);
      window.removeEventListener('pageshow', this._onPageShow);
      window.clearInterval(this._timer);
      window.clearTimeout(this._wait);
    }

    bindUi() {
      this.querySelector('[data-remind-close]')?.addEventListener('click', () => this.close(true));
      this.querySelector('[data-remind-dismiss]')?.addEventListener('click', () => this.close(true));
      this.querySelector('.cart-reminder-popup__overlay')?.addEventListener('click', () => this.close(true));
      this.querySelector('[data-remind-code]')?.addEventListener('click', () => this.copyCode());
      this._onKey = (event) => {
        if (event.key === 'Escape' && this.modal?.classList.contains('is-open')) this.close(true);
      };
      document.addEventListener('keydown', this._onKey);
    }

    bindArm() {
      this._onClick = (event) => {
        if (this.isCheckoutClick(event)) this.arm();
      };
      this._onSubmit = (event) => {
        if (this.isCheckoutSubmit(event)) this.arm();
      };
      this._onPageShow = () => this.schedule();
      document.addEventListener('click', this._onClick, true);
      document.addEventListener('submit', this._onSubmit, true);
      window.addEventListener('pageshow', this._onPageShow);
      if (typeof subscribe === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
        subscribe(PUB_SUB_EVENTS.cartUpdate, () => this.refreshCartSnapshot());
      }
    }

    isCheckoutClick(event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || target.closest('remind-checkout-again')) return false;
      return Boolean(
        target.closest(
          'button[name="checkout"], input[name="checkout"], a[href*="/checkout"], .shopify-payment-button__button, .shopify-payment-button button'
        )
      );
    }

    isCheckoutSubmit(event) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.closest('remind-checkout-again')) return false;
      const action = form.getAttribute('action') || '';
      if (/\/checkout/.test(action)) return true;
      return event.submitter?.name === 'checkout';
    }

    persistCartSnapshot() {
      const embedded = this.parseEmbedded('[data-remind-cart]');
      const items = Array.isArray(embedded) ? embedded : [];
      try {
        localStorage.setItem(CART, JSON.stringify(items));
      } catch (error) {
        /* private mode */
      }
    }

    async refreshCartSnapshot() {
      try {
        const response = await fetch('/cart.js');
        if (!response.ok) return;
        const cart = await response.json();
        localStorage.setItem(CART, JSON.stringify(this.mapCart(cart.items || [])));
      } catch (error) {
        /* keep last snapshot */
      }
    }

    readCartItems() {
      try {
        const stored = JSON.parse(localStorage.getItem(CART) || 'null');
        if (Array.isArray(stored) && stored.length) return stored;
      } catch (error) {
        /* fall through */
      }
      const embedded = this.parseEmbedded('[data-remind-cart]');
      return Array.isArray(embedded) ? embedded : [];
    }

    mapCart(items) {
      return items.slice(0, 6).map((item) => ({
        product_id: item.product_id,
        title: item.product_title || item.title || '',
        url: item.url || '',
        image: typeof item.image === 'string' ? item.image : item.image?.src || null,
        price: item.final_price || item.price || 0,
        compare: item.original_price || 0,
      }));
    }

    arm() {
      const items = this.readCartItems();
      if (!items.length) return;
      this.writeArmed(items.slice(0, 6));
    }

    writeArmed(items) {
      try {
        localStorage.setItem(ARMED, JSON.stringify({ at: Date.now(), items }));
      } catch (error) {
        /* private mode */
      }
    }

    parseEmbedded(selector) {
      const node = this.querySelector(selector);
      if (!node) return null;
      try {
        return JSON.parse(node.textContent);
      } catch (error) {
        return null;
      }
    }

    eligibleSource() {
      const hours = Number(this.dataset.offerHours || 24);
      const maxAge = hours * 60 * 60 * 1000;
      const now = Date.now();
      let dismissed = null;
      try {
        dismissed = localStorage.getItem(DISMISSED);
      } catch (error) {
        dismissed = null;
      }

      const armed = this.parseStorage(ARMED);
      const server = this.parseEmbedded('[data-remind-server-order]');
      const candidates = [armed, server].filter((source) => {
        if (!source || !source.at || !Array.isArray(source.items) || !source.items.length) return false;
        const at = Number(source.at);
        return Number.isFinite(at) && now >= at && now - at < maxAge;
      });
      candidates.sort((a, b) => Number(b.at) - Number(a.at));
      const source = candidates[0];
      if (!source) return null;
      if (dismissed && String(dismissed) === String(source.at)) return null;
      return source;
    }

    parseStorage(key) {
      try {
        return JSON.parse(localStorage.getItem(key) || 'null');
      } catch (error) {
        return null;
      }
    }

    otherPopupOpen() {
      return [...document.querySelectorAll('.cart-reminder-popup.is-open')].some(
        (el) => !el.classList.contains('remind-checkout-again')
      );
    }

    schedule() {
      if (this._scheduling || this.dataset.enabled !== 'true' || this.dataset.forceShow === 'true') return;
      // Any storefront page after checkout return. Cart must be empty (checked later).
      if ((this.dataset.pageType || '') === 'cart') return;
      try {
        if (sessionStorage.getItem(SHOWN) === '1') return;
      } catch (error) {
        return;
      }
      this._scheduling = true;
      this.scheduleAttempt(0).finally(() => {
        this._scheduling = false;
      });
    }

    async scheduleAttempt(attempt) {
      if (this.modal?.classList.contains('is-open')) return;
      const source = this.eligibleSource();
      if (!source) return;
      if (this.otherPopupOpen()) {
        if (attempt < 6) {
          await new Promise((resolve) => {
            this._wait = window.setTimeout(resolve, 1200);
          });
          return this.scheduleAttempt(attempt + 1);
        }
        return;
      }

      let empty = Number(this.dataset.cartCount || 0) === 0;
      try {
        const response = await fetch('/cart.js');
        if (!response.ok) return;
        const cart = await response.json();
        empty = Number(cart.item_count || 0) === 0;
      } catch (error) {
        return;
      }
      if (!empty) return;

      this._source = source;
      this.renderOrder(source.items);
      let recs = [];
      try {
        recs = await this.loadRecommendations(source.items);
      } catch (error) {
        recs = [];
      }
      this.renderRecs(recs);
      this.open(source.at);
    }

    async loadRecommendations(orderItems) {
      const need = Number(this.dataset.recommendLimit || 3);
      const handle = (this.dataset.recommendCollection || 'best-sellers').trim() || 'best-sellers';
      const exclude = new Set(orderItems.map((item) => Number(item.product_id)).filter(Boolean));
      const picked = [];
      const limit = Math.max(need + exclude.size, need) + 6;
      let data = null;
      try {
        const response = await fetch(
          `/collections/${encodeURIComponent(handle)}/products.json?limit=${encodeURIComponent(limit)}`
        );
        if (!response.ok) return [];
        data = await response.json();
      } catch (error) {
        return [];
      }
      for (const product of data.products || []) {
        if (!product || !this.productAvailable(product)) continue;
        if (exclude.has(Number(product.id))) continue;
        picked.push(this.normalizeProduct(product));
        if (picked.length >= need) break;
      }
      return picked;
    }

    toCents(value) {
      if (value == null || value === '') return 0;
      if (typeof value === 'number') {
        if (!Number.isFinite(value)) return 0;
        return Number.isInteger(value) ? value : Math.round(value * 100);
      }
      const text = String(value).trim();
      if (!text) return 0;
      if (text.includes('.')) return Math.round(parseFloat(text) * 100) || 0;
      return parseInt(text, 10) || 0;
    }

    productAvailable(product) {
      const variants = Array.isArray(product.variants) ? product.variants : [];
      if (variants.length) return variants.some((variant) => variant && variant.available !== false);
      return product.available !== false;
    }

    pickVariant(product) {
      const variants = Array.isArray(product.variants) ? product.variants : [];
      return variants.find((variant) => variant && variant.available !== false) || variants[0] || null;
    }

    normalizeProduct(product) {
      const image = product.featured_image || product.images?.[0];
      const variant = this.pickVariant(product);
      return {
        product_id: product.id,
        title: product.title || '',
        url: product.url || (product.handle ? `/products/${product.handle}` : '#'),
        image: typeof image === 'string' ? image : image?.src || image?.url || null,
        // products.json has no product.price — money lives on variants, as dollar strings.
        price: this.toCents(variant?.price ?? product.price),
        compare: this.toCents(variant?.compare_at_price ?? product.compare_at_price),
      };
    }

    renderOrder(items) {
      const limit = Number(this.dataset.orderLimit || 3);
      if (!this.orderBox) return;
      this.orderBox.innerHTML = items.slice(0, limit).map((item) => this.itemHtml(item)).join('');
    }

    renderRecs(items) {
      const limit = Number(this.dataset.recommendLimit || 3);
      const shown = items.slice(0, limit);
      if (!this.recBox || !this.recTitle) return;
      if (!shown.length) {
        this.recTitle.hidden = true;
        this.recBox.hidden = true;
        this.recBox.innerHTML = '';
        return;
      }
      this.recTitle.hidden = false;
      this.recBox.hidden = false;
      this.recBox.innerHTML = shown.map((item) => this.itemHtml(item)).join('');
    }

    itemHtml(item) {
      const image = item.image
        ? `<img src="${this.escapeHtml(item.image)}" alt="" width="120" height="120" loading="lazy">`
        : '<div class="cart-reminder-popup__item-media-placeholder"></div>';
      const compare = Number(item.compare) > Number(item.price) ? `<s>${this.formatMoney(item.compare)}</s>` : '';
      const href = item.url || '#';
      return `<a class="cart-reminder-popup__item" href="${this.escapeHtml(href)}">
        <div class="cart-reminder-popup__item-media">${image}</div>
        <div class="cart-reminder-popup__item-details">
          <p class="cart-reminder-popup__item-title">${this.escapeHtml(item.title || '')}</p>
          <p class="cart-reminder-popup__item-price">${compare}${this.formatMoney(item.price)}</p>
        </div>
      </a>`;
    }

    formatMoney(cents) {
      const value = Number(cents);
      if (!Number.isFinite(value)) return '';
      const format = this.dataset.moneyFormat || '${{amount}}';
      const amount = (value / 100).toFixed(2);
      return format
        .replace(/\{\{\s*amount_no_decimals_with_comma_separator\s*\}\}/g, String(Math.round(value / 100)))
        .replace(/\{\{\s*amount_no_decimals\s*\}\}/g, String(Math.round(value / 100)))
        .replace(/\{\{\s*amount_with_comma_separator\s*\}\}/g, amount.replace('.', ','))
        .replace(/\{\{\s*amount\s*\}\}/g, amount);
    }

    escapeHtml(value) {
      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    openPreview() {
      const samples = [
        { product_id: 1, title: 'Sample from your order', url: '#', image: null, price: 2995, compare: 4995 },
        { product_id: 2, title: 'Second ordered item', url: '#', image: null, price: 1995, compare: 0 },
      ];
      this.renderOrder(samples);
      this.renderRecs([
        { product_id: 3, title: 'Recommended add-on', url: '#', image: null, price: 1595, compare: 0 },
      ]);
      this._source = { at: Date.now(), items: samples };
      this.open(Date.now(), true);
    }

    open(at, preview) {
      if (!this.modal || this.modal.classList.contains('is-open')) return;
      this._expiresAt = Number(at) + Number(this.dataset.offerHours || 24) * 60 * 60 * 1000;
      this.tick();
      this._timer = window.setInterval(() => this.tick(), 1000);
      this.modal.classList.add('is-open');
      this.modal.setAttribute('aria-hidden', 'false');
      if (preview) return;
      try {
        sessionStorage.setItem(SHOWN, '1');
        localStorage.setItem(ORDER_DONE, String(Date.now()));
      } catch (error) {
        /* private mode */
      }
    }

    tick() {
      if (!this.countdownEl) return;
      const remaining = this._expiresAt - Date.now();
      if (remaining <= 0) {
        this.countdownEl.textContent = '00:00:00';
        this.close(false);
        return;
      }
      const total = Math.floor(remaining / 1000);
      const hours = Math.floor(total / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      const seconds = total % 60;
      const pad = (n) => String(n).padStart(2, '0');
      this.countdownEl.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }

    close(persist) {
      if (!this.modal) return;
      this.modal.classList.remove('is-open');
      this.modal.setAttribute('aria-hidden', 'true');
      window.clearInterval(this._timer);
      if (!persist || !this._source || this.dataset.forceShow === 'true') return;
      try {
        localStorage.setItem(DISMISSED, String(this._source.at));
        sessionStorage.setItem(SHOWN, '1');
      } catch (error) {
        /* private mode */
      }
    }

    copyCode() {
      const code = (this.dataset.discountCode || '').trim();
      const button = this.querySelector('[data-remind-code]');
      if (!code || !button) return;
      const label = button.textContent;
      navigator.clipboard?.writeText(code).then(
        () => {
          button.textContent = 'Copied';
          window.setTimeout(() => {
            button.textContent = label;
          }, 1200);
        },
        () => {}
      );
    }
  }

  if (!customElements.get('remind-checkout-again')) {
    customElements.define('remind-checkout-again', RemindCheckoutAgain);
  }
})();
