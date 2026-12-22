(() => {
  const { t: tr } = globalThis.aegisPaper;
  function paperStyle(host) {
    host.dir = globalThis.aegisPaper.dir;
    host.lang = globalThis.aegisPaper.lang;
    const dark = globalThis.aegisPaper.theme === 'dark';
    return dark
      ? ':host{--paper:#19191a;--ink:#f5f5f4;--muted:#bababa;--line:#39393a;--hover:#282828}'
      : ':host{--paper:#fff;--ink:#171717;--muted:#5f5f60;--line:#dededb;--hover:#efefed}';
  }
  const BANNER_HOST_ID = 'aegis-vault-save-host';
  const AUTOFILL_HOST_ID = 'aegis-vault-autofill-host';

  const KNOWN_SUB_BRANDS = [
    'netflix', 'spotify', 'amazon', 'youtube', 'apple', 'disney', 'openai', 'chatgpt',
    'claude', 'anthropic', 'adobe', 'figma', 'notion', 'github', 'xbox', 'playstation',
    'steam', 'hbo', 'max', 'blutv', 'exxen', 'gain', 'mubi', 'dropbox', 'proton', 'canva', 'icloud',
  ];

  let cachedMatches = [];
  let cachedCards = [];
  let isSavePromptMuted = false;
  let autofillDismissedForPage = false;
  let cardAutofillDismissedForPage = false;

  function getHost() {
    return window.location.hostname.replace(/^www\./, '');
  }

  function getNiceSiteName() {
    const host = getHost();
    const parts = host.split('.');
    const stem = parts.length >= 2 ? parts[parts.length - 2] : host;
    return stem ? stem.charAt(0).toUpperCase() + stem.slice(1) : host;
  }

  function setNativeValue(input, value) {
    const prototype = Object.getPrototypeOf(input);
    const descriptor =
      Object.getOwnPropertyDescriptor(prototype, 'value') ||
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    if (descriptor && typeof descriptor.set === 'function') {
      descriptor.set.call(input, value);
    } else {
      input.value = value;
    }
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function isVisible(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
  }

  function isIgnoredPasswordField(input) {
    if (!input) return true;
    if (input.dataset.aegisIgnore === 'true' || input.closest('[data-aegis-ignore="true"]')) {
      return true;
    }
    const hint = `${input.name} ${input.id} ${input.placeholder} ${input.autocomplete}`.toLowerCase();
    return /\b(otp|2fa|totp|cvv|cvc|verification|captcha)\b/.test(hint);
  }

  function findCredentialInputs(root = document) {
    const passwordInputs = Array.from(root.querySelectorAll('input[type="password"]')).filter(
      (el) => isVisible(el) && !isIgnoredPasswordField(el)
    );
    const passwordInput = passwordInputs[0] || null;

    let usernameInput = null;
    if (passwordInput) {
      const form = passwordInput.closest('form') || document;
      const candidates = Array.from(
        form.querySelectorAll(
          'input[type="email"], input[type="text"], input[type="tel"], input:not([type])'
        )
      ).filter((el) => isVisible(el) && !el.readOnly && !el.disabled);

      const scored = candidates.map((el) => {
        const hint = `${el.name} ${el.id} ${el.autocomplete} ${el.placeholder}`.toLowerCase();
        let score = 0;
        if (el.type === 'email' || hint.includes('email') || hint.includes('user') || hint.includes('login')) {
          score += 5;
        }
        if (el.compareDocumentPosition(passwordInput) & Node.DOCUMENT_POSITION_FOLLOWING) {
          score += 3;
        }
        return { el, score };
      });
      scored.sort((a, b) => b.score - a.score);
      usernameInput = scored[0]?.el || null;
    }

    return { usernameInput, passwordInput };
  }

  function findCardInputs(root = document) {
    const inputs = Array.from(
      root.querySelectorAll('input[type="text"], input[type="tel"], input[type="number"], input[type="password"], input:not([type])')
    ).filter((el) => isVisible(el) && !el.readOnly && !el.disabled);

    let numberInput = null;
    let expiryInput = null;
    let cvvInput = null;

    for (const el of inputs) {
      const hint = `${el.autocomplete} ${el.name} ${el.id} ${el.placeholder}`.toLowerCase();
      if (!numberInput && /(cc-number|card[-_\s]?num|cardnumber|kart\s*no|credit[-_\s]?card)/.test(hint)) {
        numberInput = el;
      } else if (!expiryInput && /(cc-exp|expir|exp[-_\s]?date|mm\s*\/\s*yy|son\s*kullan)/.test(hint)) {
        expiryInput = el;
      } else if (!cvvInput && /\b(cc-csc|cvv|cvc|csc|security[-_\s]?code)\b/.test(hint)) {
        cvvInput = el;
      }
    }

    return { numberInput, expiryInput, cvvInput };
  }

  function detectSubscriptionPrice() {
    const host = getHost().toLowerCase();
    const urlLower = window.location.href.toLowerCase();
    const isKnownBrand = KNOWN_SUB_BRANDS.some((b) => host.includes(b));
    const isCheckoutUrl = /(subscri|billing|checkout|plan|upgrade|membership|payment|abonelik|odeme)/.test(urlLower);
    if (!isKnownBrand && !isCheckoutUrl) return null;

    const text = (document.body?.innerText || '').slice(0, 8000);
    const patterns = [
      { re: /\$\s*(\d+(?:[.,]\d{1,2})?)/, currency: 'USD' },
      { re: /€\s*(\d+(?:[.,]\d{1,2})?)/, currency: 'EUR' },
      { re: /£\s*(\d+(?:[.,]\d{1,2})?)/, currency: 'GBP' },
      { re: /₺\s*(\d+(?:[.,]\d{1,2})?)/, currency: 'TRY' },
      { re: /(\d+(?:[.,]\d{1,2})?)\s*(?:TL|TRY|₺)/i, currency: 'TRY' },
      { re: /(\d+(?:[.,]\d{1,2})?)\s*USD/i, currency: 'USD' },
      { re: /(\d+(?:[.,]\d{1,2})?)\s*EUR/i, currency: 'EUR' },
    ];

    for (const p of patterns) {
      const m = text.match(p.re);
      if (m && m[1]) {
        const normalized = m[1].replace(',', '.');
        const num = parseFloat(normalized);
        if (!isNaN(num) && num > 0 && num < 50000) {
          return { cost: normalized, currency: p.currency };
        }
      }
    }
    return isKnownBrand && isCheckoutUrl ? { cost: '', currency: 'USD' } : null;
  }

  function nextMonthIsoDate() {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().split('T')[0];
  }

  function fillCredentials(username, password) {
    const { usernameInput, passwordInput } = findCredentialInputs();
    let filled = false;
    if (usernameInput && username) {
      setNativeValue(usernameInput, username);
      filled = true;
    }
    if (passwordInput && password) {
      setNativeValue(passwordInput, password);
      filled = true;
    }
    hideAutofillMenu();
    return filled;
  }

  function fillCard(card) {
    const { numberInput, expiryInput, cvvInput } = findCardInputs();
    let filled = false;
    if (numberInput && card.number) {
      setNativeValue(numberInput, card.number);
      filled = true;
    }
    if (expiryInput && card.expiry) {
      setNativeValue(expiryInput, card.expiry);
      filled = true;
    }
    if (cvvInput && card.cvv) {
      setNativeValue(cvvInput, card.cvv);
      filled = true;
    }
    hideAutofillMenu();
    return filled;
  }

  async function fetchMatchesForCurrentHost() {
    cachedMatches = [];
    const host = getHost();
    if (!host) return [];
    try {
      const res = await chrome.runtime.sendMessage({ type: 'BRIDGE_MATCH', host });
      if (res?.ok && Array.isArray(res.data?.entries)) {
        cachedMatches = res.data.entries.map(e => ({ ...e, accountId: res.data.accountId }));
        return cachedMatches;
      }
    } catch {
      // Bridge offline
    }
    return [];
  }

  async function fetchCards() {
    cachedCards = [];
    try {
      const res = await chrome.runtime.sendMessage({ type: 'BRIDGE_CARDS' });
      if (res?.ok && Array.isArray(res.data?.cards)) {
        cachedCards = res.data.cards.map(c => ({ ...c, accountId: res.data.accountId }));
        return cachedCards;
      }
    } catch {
      // Bridge offline
    }
    return [];
  }

  function hideAutofillMenu() {
    const existing = document.getElementById(AUTOFILL_HOST_ID);
    if (existing) existing.remove();
  }

  function showAutofillMenu(anchorInput, items, mode = 'password') {
    if (!anchorInput || !items || items.length === 0) return;
    hideAutofillMenu();

    const rect = anchorInput.getBoundingClientRect();
    const host = document.createElement('div');
    host.id = AUTOFILL_HOST_ID;
    host.style.cssText = `
      position: fixed;
      top: ${Math.min(rect.bottom + 6, window.innerHeight - 220)}px;
      left: ${Math.max(8, Math.min(rect.left, window.innerWidth - 310))}px;
      width: ${Math.max(260, Math.min(rect.width, 340))}px;
      z-index: 2147483647;
    `;

    const shadow = host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = paperStyle(host) + `
      .menu {
        background: var(--paper); color: var(--ink); border: 1px solid var(--line);
        border-radius: 10px; overflow: hidden;
        font-family: system-ui, -apple-system, sans-serif;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
      }
      .header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 8px 12px; font-size: 11px; font-weight: 600;
        letter-spacing: 0.03em; text-transform: uppercase;
        color: var(--muted); background: var(--hover); border-bottom: 1px solid var(--line);
      }
      .header-left { display: flex; align-items: center; gap: 6px; }
      .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--ink); }
      .close { background: none; border: none; color: var(--muted); cursor: pointer; font-size: 15px; padding: 0 2px; }
      .list { max-height: 180px; overflow-y: auto; }
      .item {
        width: 100%; text-align: start; background: transparent; border: none;
        border-bottom: 1px solid var(--line); padding: 9px 12px; color: var(--ink);
        cursor: pointer; display: flex; flex-direction: column; gap: 2px;
      }
      .item:last-child { border-bottom: none; }
      .item:hover { background: var(--hover); }
      .title { font-size: 12.5px; font-weight: 600; }
      .sub { font-size: 11.5px; color: var(--muted); }
    `;

    const menu = document.createElement('div');
    menu.className = 'menu';

    const header = document.createElement('div');
    header.className = 'header';
    const headerLeft = document.createElement('span');
    headerLeft.className = 'header-left';
    const dot = document.createElement('span');
    dot.className = 'dot';
    headerLeft.appendChild(dot);
    headerLeft.append(mode === 'card' ? tr('credit_cards') : 'Aegis');

    const closeBtn = document.createElement('button');
    closeBtn.className = 'close';
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', tr('cancel'));
    closeBtn.textContent = '×';
    closeBtn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (mode === 'card') {
        cardAutofillDismissedForPage = true;
      } else {
        autofillDismissedForPage = true;
      }
      hideAutofillMenu();
    });

    header.appendChild(headerLeft);
    header.appendChild(closeBtn);

    const list = document.createElement('div');
    list.className = 'list';
    for (const item of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'item';

      const titleEl = document.createElement('span');
      titleEl.className = 'title';
      titleEl.textContent = item.title;

      const subEl = document.createElement('span');
      subEl.className = 'sub';
      if (mode === 'card') {
        const last4 = (item.number || '').replace(/\D/g, '').slice(-4);
        subEl.textContent = `•••• ${last4}${item.expiry ? `  •  ${item.expiry}` : ''}`;
      } else {
        subEl.textContent = item.username || tr('fill');
      }

      btn.appendChild(titleEl);
      btn.appendChild(subEl);
      btn.addEventListener('mousedown', async (e) => {
        if (!e.isTrusted) return;
        e.preventDefault();
        const latest = mode === 'card' ? await fetchCards() : await fetchMatchesForCurrentHost();
        const current = latest.find(record => record.id === item.id && record.accountId === item.accountId);
        if (!current || !btn.isConnected) return hideAutofillMenu();
        if (mode === 'card') fillCard(current);
        else fillCredentials(current.username || '', current.password || '');
      });
      list.appendChild(btn);
    }

    menu.appendChild(header);
    menu.appendChild(list);
    shadow.appendChild(style);
    shadow.appendChild(menu);
    document.documentElement.appendChild(host);
  }

  function showSaveBanner(kind, payload) {
    const existing = document.getElementById(BANNER_HOST_ID);
    if (existing) existing.remove();

    const host = document.createElement('div');
    host.id = BANNER_HOST_ID;
    host.style.cssText = 'position:fixed;top:16px;right:16px;z-index:2147483647;';
    const shadow = host.attachShadow({ mode: 'closed' });

    const style = document.createElement('style');
    style.textContent = paperStyle(host) + `
      .card {
        width: min(325px, 80vw); overflow-wrap:anywhere; background: var(--paper); color: var(--ink);
        border: 1px solid var(--line); border-radius: 12px; padding: 14px 16px;
        font-family: system-ui, -apple-system, sans-serif;
        box-shadow: 0 12px 32px rgba(0,0,0,0.45);
      }
      .head { display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; }
      .brand { font: 21px Georgia, serif; display:flex; align-items:center; gap:6px; }
      .dot { width:8px; height:8px; border-radius:50%; background:var(--ink); }
      .close { background:none; border:none; color:var(--muted); cursor:pointer; font-size:16px; padding:0 4px; }
      .desc { font-size:12.5px; color:var(--muted); margin:0 0 12px 0; line-height:1.45; }
      .desc strong { color:var(--ink); }
      .sub-row { display:flex; gap:6px; margin-bottom:10px; }
      .sub-row input {
        flex:1; padding:6px 8px; border-radius:7px; border:1px solid var(--line);
        background:var(--hover); color:var(--ink); font-size:12px;
      }
      .actions { display:flex; justify-content:flex-end; gap:8px; flex-wrap:wrap; }
      button.btn {
        padding:7px 11px; border-radius:8px; font-size:12px; font-weight:500;
        cursor:pointer; border:1px solid var(--line); background:var(--hover); color:var(--ink);
      }
      button.btn.primary { background:var(--ink); border-color:var(--ink); color:var(--paper); font-weight:600; }
    `;

    const card = document.createElement('div');
    card.className = 'card';

    const head = document.createElement('div');
    head.className = 'head';
    const brand = document.createElement('span');
    brand.className = 'brand';
    const dot = document.createElement('span');
    dot.className = 'dot';
    brand.appendChild(dot);
    brand.append('Aegis');

    const closeBtn = document.createElement('button');
    closeBtn.className = 'close';
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', tr('cancel'));
    closeBtn.textContent = '×';

    head.appendChild(brand);
    head.appendChild(closeBtn);

    const descEl = document.createElement('p');
    descEl.className = 'desc';

    const extraEl = document.createElement('div');
    extraEl.className = 'extra';

    const actionsEl = document.createElement('div');
    actionsEl.className = 'actions';

    const dismissBtn = document.createElement('button');
    dismissBtn.className = 'btn dismiss';
    dismissBtn.type = 'button';
    dismissBtn.textContent = tr('mute');

    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn primary save';
    saveBtn.type = 'button';
    saveBtn.textContent = tr('save');

    actionsEl.appendChild(dismissBtn);
    actionsEl.appendChild(saveBtn);

    card.appendChild(head);
    card.appendChild(descEl);
    card.appendChild(extraEl);
    card.appendChild(actionsEl);

    const remove = () => host.remove();
    const dismissOnce = async () => {
      remove();
      try {
        await chrome.runtime.sendMessage({ type: 'PENDING_SAVE_CLEAR' });
      } catch {
        // Ignore
      }
    };
    const muteSiteAndDismiss = async () => {
      isSavePromptMuted = true;
      remove();
      try {
        await chrome.runtime.sendMessage({ type: 'SAVE_PROMPT_MUTE_HOST', host: getHost() });
      } catch {
        // Ignore
      }
    };

    closeBtn.addEventListener('click', dismissOnce);
    dismissBtn.addEventListener('click', muteSiteAndDismiss);

    const cancel = document.createElement('button');
    cancel.className = 'btn';
    cancel.textContent = tr('cancel');
    cancel.addEventListener('click', dismissOnce);
    actionsEl.insertBefore(cancel, saveBtn);

    if (kind === 'password') {
      const siteStrong = document.createElement('strong');
      siteStrong.textContent = payload.title;
      if (payload.isUpdate) saveBtn.textContent = tr('update');
      descEl.append(siteStrong, payload.username ? ' · ' + payload.username : '', ' — ', tr('password'));
      saveBtn.addEventListener('click', async () => {
        saveBtn.textContent = '…';
        saveBtn.disabled = true;
        const res = await chrome.runtime.sendMessage({
          type: 'BRIDGE_SAVE',
          title: payload.title,
          username: payload.username,
          password: payload.password,
        });
        if (res?.ok) {
          saveBtn.textContent = res.queued ? tr('pending') : tr('saved');
          setTimeout(remove, 900);
        } else {
          console.warn('[Aegis Vault] Save failed:', res);
          saveBtn.textContent = res?.status === 423 ? tr('login_unlock') : tr('error');
          saveBtn.disabled = false;
        }
      });
    } else if (kind === 'card') {
      const last4 = (payload.number || '').replace(/\D/g, '').slice(-4);
      const cardStrong = document.createElement('strong');
      cardStrong.textContent = `•••• ${last4}`;
      descEl.append(tr('credit_cards'), ' · ', cardStrong);

      saveBtn.textContent = tr('save');
      saveBtn.addEventListener('click', async () => {
        saveBtn.textContent = '…';
        saveBtn.disabled = true;
        const res = await chrome.runtime.sendMessage({
          type: 'BRIDGE_SAVE_CARD',
          title: payload.title || `${tr('credit_cards')} •••• ${last4}`,
          number: payload.number,
          expiry: payload.expiry || '',
          cvv: payload.cvv || '',
        });
        if (res?.ok) {
          saveBtn.textContent = res.queued ? tr('pending') : tr('saved');
          if (!payload.detectedSub) setTimeout(remove, 900);
        } else {
          saveBtn.textContent = res?.status === 423 ? tr('login_unlock') : tr('error');
          saveBtn.disabled = false;
        }
      });

      if (payload.detectedSub) {
        const subRow = document.createElement('div');
        subRow.className = 'sub-row';
        const costInput = document.createElement('input');
        costInput.type = 'text';
        costInput.placeholder = tr('monthly_cost');
        costInput.value = payload.detectedSub.cost || '';
        const curInput = document.createElement('input');
        curInput.type = 'text';
        curInput.style.maxWidth = '64px';
        curInput.value = payload.detectedSub.currency || 'USD';
        subRow.appendChild(costInput);
        subRow.appendChild(curInput);
        extraEl.appendChild(subRow);

        const subBtn = document.createElement('button');
        subBtn.type = 'button';
        subBtn.className = 'btn';
        subBtn.textContent = `+ ${tr('subscriptions')} · ${payload.siteName}`;
        subBtn.addEventListener('click', async () => {
          const costVal = costInput.value.trim();
          if (!costVal) {
            costInput.focus();
            return;
          }
          subBtn.textContent = '…';
          subBtn.disabled = true;
          const res = await chrome.runtime.sendMessage({
            type: 'BRIDGE_SAVE_SUBSCRIPTION',
            title: payload.siteName,
            cost: costVal,
            currency: curInput.value.trim().toUpperCase() || 'USD',
            renewalDate: nextMonthIsoDate(),
            paymentMethod: last4 ? `${tr('credit_cards')} •••• ${last4}` : '',
          });
          subBtn.textContent = res?.queued ? tr('pending') : res?.ok ? tr('saved') : tr('error');
        });
        actionsEl.insertBefore(subBtn, saveBtn);
      }
    }

    shadow.appendChild(style);
    shadow.appendChild(card);
    document.documentElement.appendChild(host);
  }

  // On load: check per-site mute state, restore pending save prompt after redirects/2FA + check autofill
  (async () => {
    try {
      const muteRes = await chrome.runtime.sendMessage({
        type: 'SAVE_PROMPT_IS_MUTED',
        host: getHost(),
      });
      isSavePromptMuted = Boolean(muteRes?.muted);

      if (!isSavePromptMuted) {
        const res = await chrome.runtime.sendMessage({ type: 'PENDING_SAVE_GET' });
        const pending = res?.pendingSave;
        if (pending && pending.payload) {
          showSaveBanner(pending.kind || 'password', pending.payload);
        }
      }
    } catch {
      // Ignore
    }

    const { usernameInput, passwordInput } = findCredentialInputs();
    if (passwordInput) {
      const matches = await fetchMatchesForCurrentHost();
      if (matches.length > 0) {
        const anchor =
          document.activeElement === usernameInput || document.activeElement === passwordInput
            ? document.activeElement
            : usernameInput || passwordInput;
        if (anchor) {
          showAutofillMenu(anchor, matches, 'password');
        }
      }
    }
  })();

  async function handleInputActivate(event) {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;

    const { numberInput, expiryInput, cvvInput } = findCardInputs();
    if (target === numberInput || target === expiryInput || target === cvvInput) {
      if (cardAutofillDismissedForPage) return;
      const cards = await fetchCards();
      if (cards.length > 0 && !cardAutofillDismissedForPage) {
        showAutofillMenu(target, cards, 'card');
      }
      return;
    }

    const { usernameInput, passwordInput } = findCredentialInputs();
    if (target === usernameInput || target === passwordInput) {
      if (autofillDismissedForPage) return;
      const matches = await fetchMatchesForCurrentHost();
      if (matches.length > 0 && !autofillDismissedForPage) {
        showAutofillMenu(target, matches, 'password');
      }
      return;
    }

    hideAutofillMenu();
  }

  document.addEventListener('focusin', handleInputActivate, true);
  document.addEventListener('click', handleInputActivate, true);

  document.addEventListener(
    'mousedown',
    (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.id === AUTOFILL_HOST_ID) return;
      const { usernameInput, passwordInput } = findCredentialInputs();
      const { numberInput, expiryInput, cvvInput } = findCardInputs();
      if (
        target === usernameInput ||
        target === passwordInput ||
        target === numberInput ||
        target === expiryInput ||
        target === cvvInput
      ) {
        return;
      }
      hideAutofillMenu();
    },
    true
  );

  document.addEventListener(
    'submit',
    (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (isSavePromptMuted) return;

      const host = getHost();

      // 1. Check credit card / subscription checkout submission
      const { numberInput, expiryInput, cvvInput } = findCardInputs(form);
      const rawCardNum = numberInput ? numberInput.value.replace(/\D/g, '') : '';
      if (rawCardNum.length >= 13 && rawCardNum.length <= 19) {
        const cardPayload = {
          title: `${tr('credit_cards')} •••• ${rawCardNum.slice(-4)}`,
          number: numberInput.value.trim(),
          expiry: expiryInput ? expiryInput.value.trim() : '',
          cvv: cvvInput ? cvvInput.value.trim() : '',
          siteName: getNiceSiteName(),
          detectedSub: detectSubscriptionPrice(),
        };
        chrome.runtime
          .sendMessage({ type: 'PENDING_SAVE_SET', host, kind: 'card', payload: cardPayload })
          .catch(() => {});
        setTimeout(() => showSaveBanner('card', cardPayload), 250);
        return;
      }

      // 2. Check password login / signup submission
      const { usernameInput, passwordInput } = findCredentialInputs(form);
      if (!passwordInput || !passwordInput.value || passwordInput.value.length < 3) return;

      const username = usernameInput ? usernameInput.value.trim() : '';
      const password = passwordInput.value;

      const alreadySaved = cachedMatches.some(
        (m) =>
          (m.username || '').trim().toLowerCase() === username.toLowerCase() &&
          m.password === password
      );
      if (alreadySaved) return;

      const isUpdate = cachedMatches.some(
        (m) =>
          (m.username || '').trim().toLowerCase() === username.toLowerCase() &&
          m.password !== password
      );

      const credPayload = { title: host, username, password, isUpdate };
      chrome.runtime
        .sendMessage({ type: 'PENDING_SAVE_SET', host, kind: 'password', payload: credPayload })
        .catch(() => {});

      setTimeout(() => showSaveBanner('password', credPayload), 250);
    },
    true
  );

  document.addEventListener('keydown', async (event) => {
    if (event.key === 'Escape') {
      if (document.getElementById(AUTOFILL_HOST_ID)) {
        autofillDismissedForPage = true;
        cardAutofillDismissedForPage = true;
        hideAutofillMenu();
      }
      return;
    }

    if (event.isTrusted && (event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'l') {
      const matches = await fetchMatchesForCurrentHost();
      if (matches.length > 0) {
        event.preventDefault();
        fillCredentials(matches[0].username || '', matches[0].password || '');
      }
    }
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'AEGIS_SET_SAVE_MUTED') {
      isSavePromptMuted = Boolean(message.muted);
      sendResponse({ ok: true });
      return false;
    }
    if (message.type === 'AEGIS_FILL') {
      sendResponse({ ok: fillCredentials(message.username || '', message.password || '') });
      return false;
    }
    if (message.type === 'AEGIS_FILL_CARD') {
      sendResponse({ ok: fillCard(message.card || {}) });
      return false;
    }
    if (message.type === 'AEGIS_FILL_PASSWORD') {
      const { passwordInput } = findCredentialInputs();
      if (passwordInput && message.password) {
        setNativeValue(passwordInput, message.password);
        sendResponse({ ok: true });
      } else {
        sendResponse({ ok: false });
      }
      return false;
    }
    if (message.type === 'AEGIS_DETECT_SUB') {
      sendResponse({
        ok: true,
        siteName: getNiceSiteName(),
        detected: detectSubscriptionPrice(),
      });
      return false;
    }
    return false;
  });
})();
