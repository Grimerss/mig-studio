(() => {
  'use strict';

  // Mobile menu drawer toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileQuickBar = document.getElementById('mobile-quick-bar');
  if (mobileBtn && mobileDrawer) {
    const mobileBtnIcon = mobileBtn.querySelector('.material-symbols-outlined');
    const setDrawerState = (open) => {
      mobileDrawer.classList.toggle('hidden', !open);
      mobileBtn.setAttribute('aria-expanded', String(open));
      if (mobileQuickBar) {
        mobileQuickBar.classList.toggle('hidden', open);
      }
      if (mobileBtnIcon) {
        mobileBtnIcon.textContent = open ? 'close' : 'menu';
      }
    };
    mobileBtn.addEventListener('click', () => {
      const isCurrentlyHidden = mobileDrawer.classList.contains('hidden');
      setDrawerState(isCurrentlyHidden);
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });
  }

  // Mobile drawer accordion groups
  document.querySelectorAll('[data-mobile-group-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-mobile-group-btn');
      const panel = document.getElementById(targetId);
      const icon = btn.querySelector('[data-chevron]');
      if (!panel) return;
      const isHidden = panel.classList.toggle('hidden');
      btn.setAttribute('aria-expanded', String(!isHidden));
      if (icon) {
        icon.classList.toggle('rotate-180', !isHidden);
      }
    });
  });

  // Quick Order Modal
  const modal = document.getElementById('order-modal');
  const modalTitle = document.getElementById('order-modal-service');
  const modalBadge = document.getElementById('order-modal-badge');
  const modalNote = document.getElementById('order-modal-note');
  const branchSelect = document.getElementById('order-branch-select');
  const branchAddressEl = document.getElementById('order-branch-address');
  const branchHoursEl = document.getElementById('order-branch-hours');
  const branchCallLink = document.getElementById('order-call-link');
  const branchMailLink = document.getElementById('order-mail-link');
  const branchViberLink = document.getElementById('order-viber-link');
  const branchTgLink = document.getElementById('order-tg-link');
  const branchMapLink = document.getElementById('order-map-link');
  const commentInput = document.getElementById('order-comment-input');
  const copyBtn = document.getElementById('order-copy-btn');
  const copyStatus = document.getElementById('order-copy-status');

  const branchData = window.MIG_BRANCHES || [];
  let currentServiceName = 'Консультація / Замовлення';

  function updateModalBranchDetails() {
    if (!branchSelect || !branchData.length) return;
    const selectedId = branchSelect.value;
    const branch = branchData.find((b) => b.id === selectedId) || branchData[0];
    if (!branch) return;

    const primaryPhone = branch.phones[0];
    const messengerPhone =
      branch.phones.find((p) => /viber/i.test(p.note)) || primaryPhone;
    if (branchAddressEl) branchAddressEl.textContent = branch.address;
    if (branchHoursEl) branchHoursEl.textContent = branch.hours;
    if (branchCallLink && primaryPhone) {
      branchCallLink.href = `tel:${primaryPhone.tel}`;
      branchCallLink.querySelector('[data-phone-text]').textContent = primaryPhone.display;
    }
    if (branchViberLink && messengerPhone) {
      branchViberLink.href = `viber://chat?number=${messengerPhone.tel.replace('+', '%2B')}`;
    }
    if (branchTgLink && messengerPhone) {
      branchTgLink.href = `https://t.me/${messengerPhone.tel}`;
    }
    if (branchMapLink) {
      branchMapLink.href = branch.map_url;
    }
    if (branchMailLink) {
      const comment = commentInput ? commentInput.value.trim() : '';
      const subject = encodeURIComponent(`Замовлення: ${currentServiceName} (${branch.name})`);
      const bodyLines = [
        `Доброго дня! Хочу замовити: ${currentServiceName}.`,
        `Обрана студія / доставка: ${branch.name}`,
      ];
      if (comment) bodyLines.push(`Деталі замовлення: ${comment}`);
      bodyLines.push('Контактний телефон: ');
      const body = encodeURIComponent(bodyLines.join('\n'));
      branchMailLink.href = `mailto:${branch.email}?subject=${subject}&body=${body}`;
    }
  }

  function openOrderModal({ service, note }) {
    if (!modal) return;
    currentServiceName = service || 'Замовлення послуги';
    if (modalTitle) modalTitle.textContent = currentServiceName;
    if (modalBadge) {
      modalBadge.textContent = 'Швидке оформлення';
    }
    if (modalNote) {
      modalNote.textContent =
        note ||
        'Оберіть найближчу студію у Києві — можете одразу зателефонувати, написати на пошту студії або скопіювати шаблон замовлення для Viber / Telegram.';
    }
    if (copyStatus) copyStatus.classList.add('hidden');
    updateModalBranchDetails();
    modal.classList.remove('hidden');
    modal.classList.add('flex', 'is-open');
    document.body.classList.add('overflow-hidden');
  }

  function closeOrderModal() {
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex', 'is-open');
    document.body.classList.remove('overflow-hidden');
  }

  document.querySelectorAll('[data-order-trigger]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const service = el.getAttribute('data-order-service') || 'Фотопослуга';
      const note = el.getAttribute('data-order-note') || '';
      const comingSoon = el.getAttribute('data-coming-soon') === 'true';
      openOrderModal({ service, note, comingSoon });
    });
  });

  document.querySelectorAll('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', closeOrderModal);
  });

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeOrderModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeOrderModal();
      }
    });
  }

  if (branchSelect) {
    branchSelect.addEventListener('change', updateModalBranchDetails);
  }
  if (commentInput) {
    commentInput.addEventListener('input', updateModalBranchDetails);
  }

  async function copyTextToClipboard(text, statusEl, successMessage, failMessage) {
    if (!statusEl) return;
    try {
      await navigator.clipboard.writeText(text);
      statusEl.textContent = successMessage;
      statusEl.classList.remove('hidden');
    } catch {
      statusEl.textContent = failMessage;
      statusEl.classList.remove('hidden');
    }
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const selectedId = branchSelect ? branchSelect.value : '';
      const branch = branchData.find((b) => b.id === selectedId) || branchData[0];
      const comment = commentInput ? commentInput.value.trim() : '';
      const text = [
        `Замовлення у Фотоательє МІГ`,
        `Послуга: ${currentServiceName}`,
        branch ? `Студія: ${branch.name} (${branch.phones[0]?.display || ''})` : '',
        comment ? `Деталі: ${comment}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      copyTextToClipboard(
        text,
        copyStatus,
        'Текст замовлення скопійовано — вставте у Viber або Telegram!',
        'Скопіюйте деталі вручну або зателефонуйте у студію.'
      );
    });
  }

  // Interactive Canvas Price Calculator on druk-na-polotni.html
  const calcSize = document.getElementById('canvas-calc-size');
  const calcStretch = document.getElementById('canvas-calc-stretch');
  const calcVarnish = document.getElementById('canvas-calc-varnish');
  const calcUrgent = document.getElementById('canvas-calc-urgent');
  const calcTotal = document.getElementById('canvas-calc-total');
  const calcBreakdown = document.getElementById('canvas-calc-breakdown');
  const calcOrderBtn = document.getElementById('canvas-calc-order');

  function updateCanvasCalc() {
    if (!calcSize || !calcTotal) return;
    const option = calcSize.options[calcSize.selectedIndex];
    const baseStd = Number(option.getAttribute('data-std') || 0);
    const baseGal = Number(option.getAttribute('data-gal') || 0);
    const varnishPrice = Number(option.getAttribute('data-varnish') || 0);
    const sizeLabel = option.value;

    const isGallery = calcStretch && calcStretch.value === 'gallery';
    const withVarnish = calcVarnish && calcVarnish.checked;
    const isUrgent = calcUrgent && calcUrgent.checked;

    let subtotal = isGallery ? baseGal : baseStd;
    if (withVarnish) subtotal += varnishPrice;
    const total = isUrgent ? Math.round(subtotal * 1.5) : subtotal;

    calcTotal.textContent = `${total} ₴`;

    const stretchLabel = isGallery ? 'галерейна натяжка' : 'стандартна натяжка';
    const extras = [stretchLabel];
    if (withVarnish) extras.push(`лак (+${varnishPrice} ₴)`);
    if (isUrgent) extras.push('терміново за пів дня (+50%, самовивіз Лук’янівська)');
    if (calcBreakdown) calcBreakdown.textContent = `Розмір ${sizeLabel} см • ${extras.join(' • ')}`;

    if (calcOrderBtn) {
      calcOrderBtn.setAttribute(
        'data-order-service',
        `Друк на полотні ${sizeLabel} см (${total} ₴)`
      );
      calcOrderBtn.setAttribute(
        'data-order-note',
        `Обрано: ${sizeLabel} см, ${extras.join(', ')}. Орієнтовна вартість: ${total} ₴.`
      );
    }
  }

  if (calcSize) {
    [calcSize, calcStretch, calcVarnish, calcUrgent].forEach((el) => {
      if (el) el.addEventListener('change', updateCanvasCalc);
    });
    updateCanvasCalc();
  }

  // Unified Data-Driven Product Calculators for Photo Souvenirs
  function lookupTierPrice(tiers, qty) {
    const keys = Object.keys(tiers)
      .map(Number)
      .sort((a, b) => b - a);
    for (const k of keys) {
      if (qty >= k) return Number(tiers[String(k)]);
    }
    return Number(tiers[String(keys[keys.length - 1])] || 0);
  }

  document.querySelectorAll('[data-calc-root]').forEach((root) => {
    const jsonEl = root.querySelector('[data-calc-json]');
    if (!jsonEl) return;
    let config;
    try {
      config = JSON.parse(jsonEl.textContent || '{}');
    } catch {
      return;
    }

    const variantEl = root.querySelector('[data-calc-input="variant"]');
    const qtyEl = root.querySelector('[data-calc-input="qty"]');
    const addonSelectEl = root.querySelector('[data-calc-input="addon_select"]');
    const addonCheckEl = root.querySelector('[data-calc-input="addon_check"]');
    const side2El = root.querySelector('[data-calc-input="side2"]');
    const ownShirtEl = root.querySelector('[data-calc-input="own_shirt"]');
    const ownHintEl = root.querySelector('[data-calc-own-hint]');
    const springEl = root.querySelector('[data-calc-input="spring"]');
    const springRowEl = root.querySelector('[data-calc-spring-row]');
    const urgentEl = root.querySelector('[data-calc-input="urgent"]');
    const materialEl = root.querySelector('[data-calc-input="material"]');
    const coverPctEl = root.querySelector('[data-calc-input="cover_pct"]');
    const totalEl = root.querySelector('[data-calc-total]');
    const breakdownEl = root.querySelector('[data-calc-breakdown]');
    const minNoteEl = root.querySelector('[data-calc-min-note]');
    const orderBtn = root.querySelector('[data-order-trigger]');

    const update = () => {
      if (!variantEl || !totalEl) return;
      const item = (config.variants || []).find((v) => v.id === variantEl.value) || config.variants[0];
      if (!item) return;

      let qty = qtyEl ? parseInt(qtyEl.value, 10) : 1;
      if (Number.isNaN(qty) || qty < 1) qty = 1;
      const maxQty = Number(config.maxQty || 5000);
      if (qty > maxQty) qty = maxQty;

      const minBillQty = Number(item.minBillQty || 0);
      const billQty = minBillQty > 0 ? Math.max(qty, minBillQty) : qty;
      const qtyUnit = item.qtyUnit || config.qtyUnit || 'шт.';

      let baseUnit = lookupTierPrice(item.tiers, billQty);
      const notes = [item.shortLabel || item.label];

      if (materialEl && materialEl.value) {
        notes.push(materialEl.options[materialEl.selectedIndex].text.trim());
      }

      if (coverPctEl) {
        const pct = Number(coverPctEl.value || 0);
        if (pct > 0) {
          baseUnit = Math.round(baseUnit * (1 + pct / 100));
          notes.push(coverPctEl.options[coverPctEl.selectedIndex].text.trim());
        }
      }

      if (side2El) {
        const hasSide2 = Boolean(item.side2Tiers);
        side2El.disabled = !hasSide2;
        if (hasSide2 && side2El.checked) {
          const s2 = lookupTierPrice(item.side2Tiers, billQty);
          baseUnit += s2;
          notes.push(`2-га сторона (+${s2} ₴/шт.)`);
        }
      }

      if (ownShirtEl) {
        const mode = item.ownMode || 'none';
        if (mode === 'none') {
          ownShirtEl.checked = false;
          ownShirtEl.disabled = true;
          if (ownHintEl) {
            ownHintEl.textContent = 'Тільки на білу двошарову футболку студії';
            ownHintEl.classList.remove('hidden');
          }
        } else if (mode === 'info') {
          ownShirtEl.disabled = false;
          if (ownHintEl) {
            ownHintEl.textContent = ownShirtEl.checked
              ? 'Можна принести свою футболку з будь-якої тканини (деталі уточнить менеджер)'
              : '';
            ownHintEl.classList.toggle('hidden', !ownShirtEl.checked);
          }
          if (ownShirtEl.checked) notes.push('на своїй футболці');
        } else if (mode === 'discount') {
          ownShirtEl.disabled = false;
          if (ownHintEl) ownHintEl.classList.add('hidden');
          if (ownShirtEl.checked) {
            const disc = Number(item.ownDiscount || 0);
            baseUnit = Math.max(0, baseUnit - disc);
            notes.push(`своя ХБ футболка (−${disc} ₴/шт.)`);
          }
        }
      }

      let springExtra = 0;
      if (springEl && springRowEl) {
        const allowSpring = Boolean(item.springPrice);
        springRowEl.classList.toggle('hidden', !allowSpring);
        if (!allowSpring) {
          springEl.checked = false;
        } else if (springEl.checked) {
          const sp = Number(item.springPrice || 0);
          if (item.springFlat) {
            springExtra += sp;
          } else {
            baseUnit += sp;
          }
          notes.push(`${item.springLabel || 'пружина з ригелем'} (+${sp} ₴)`);
        }
      }

      let printedSubtotal = baseUnit * billQty;
      if (config.qtyDiscount && billQty >= Number(config.qtyDiscount.minQty)) {
        const pct = Number(config.qtyDiscount.percent || 0);
        printedSubtotal = Math.round(printedSubtotal * (1 - pct / 100));
        notes.push(`знижка −${pct}% (від ${config.qtyDiscount.minQty} ${qtyUnit})`);
      } else if (config.sumDiscount && printedSubtotal >= Number(config.sumDiscount.threshold)) {
        const pct = Number(config.sumDiscount.percent || 0);
        printedSubtotal = Math.round(printedSubtotal * (1 - pct / 100));
        notes.push(`знижка −${pct}% (від ${config.sumDiscount.threshold} ₴)`);
      }

      if (urgentEl && urgentEl.checked) {
        const mult = Number(config.urgentMultiplier || 1.5);
        printedSubtotal = Math.round(printedSubtotal * mult);
        notes.push(config.urgentLabel || 'терміново (+50%)');
      }

      let addonTotal = springExtra;
      if (addonSelectEl) {
        const addonVal = Number(addonSelectEl.value || 0);
        if (addonVal > 0) {
          const isFlatSel = addonSelectEl.getAttribute('data-addon-flat') === 'true';
          addonTotal += isFlatSel ? addonVal : addonVal * billQty;
          const optText = addonSelectEl.options[addonSelectEl.selectedIndex].text.trim();
          notes.push(optText);
        }
      }
      if (addonCheckEl && addonCheckEl.checked) {
        const checkUnit = Number(addonCheckEl.getAttribute('data-addon-price') || 0);
        if (checkUnit > 0) {
          const isFlatChk = addonCheckEl.getAttribute('data-addon-flat') === 'true';
          addonTotal += isFlatChk ? checkUnit : checkUnit * billQty;
          notes.push(addonCheckEl.getAttribute('data-addon-label') || 'додаткова опція');
        }
      }

      const total = printedSubtotal + addonTotal;
      totalEl.textContent = `${total} ₴`;

      if (minBillQty > 0 && qty < minBillQty) {
        notes.push(`враховано мінімум ${minBillQty} ${qtyUnit}`);
      }
      const unitSummary = billQty > 1 ? ` • ${billQty} ${qtyUnit} (${baseUnit} ₴/${qtyUnit.replace('.', '')})` : '';
      if (item.discountHint && billQty >= Number(item.discountMinQty || 2)) {
        notes.push(item.discountHint);
      }
      if (breakdownEl) {
        breakdownEl.textContent = `${notes.join(' • ')}${unitSummary}`;
      }

      if (minNoteEl) {
        const minOnline = Number(config.minOnline || 0);
        const underMin = minOnline > 0 && total < minOnline;
        minNoteEl.classList.toggle('hidden', !underMin);
      }

      if (orderBtn) {
        const servicePrefix = config.orderTitle || 'Замовлення';
        orderBtn.setAttribute('data-order-service', `${servicePrefix}: ${item.label} (${total} ₴)`);
        orderBtn.setAttribute(
          'data-order-note',
          `Обрано: ${notes.join(', ')}, кількість ${billQty} ${qtyUnit}. Орієнтовна сума: ${total} ₴.`
        );
      }
    };

    [variantEl, qtyEl, addonSelectEl, addonCheckEl, side2El, ownShirtEl, springEl, urgentEl, materialEl, coverPctEl].forEach((el) => {
      if (!el) return;
      el.addEventListener('change', update);
      if (el.tagName === 'INPUT' && el.type === 'number') {
        el.addEventListener('input', update);
      }
    });
    update();
  });

  // Callback request form (above footer on all pages)
  function normalizeCallbackPhone(raw) {
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) return null;
    if (digits.length === 10 && digits.startsWith('0')) {
      return `+38${digits}`;
    }
    if (digits.length === 12 && digits.startsWith('380')) {
      return `+${digits}`;
    }
    return `+${digits}`;
  }

  document.querySelectorAll('[data-callback-form]').forEach((form) => {
    const phoneInput = form.querySelector('#callback-phone');
    const nameInput = form.querySelector('#callback-name');
    const branchInput = form.querySelector('#callback-branch');
    const commentInputField = form.querySelector('#callback-comment');
    const errorEl = form.querySelector('[data-callback-error]');
    const submitBtn = form.querySelector('[data-callback-submit]');
    const resultEl = form.querySelector('[data-callback-result]');
    const resultTitleEl = form.querySelector('[data-callback-result-title]');
    const resultTextEl = form.querySelector('[data-callback-result-text]');
    const actionsEl = form.querySelector('[data-callback-actions]');
    const mailtoEl = form.querySelector('[data-callback-mailto]');
    const copyCallbackBtn = form.querySelector('[data-callback-copy]');
    const copyCallbackStatus = form.querySelector('[data-callback-copy-status]');

    if (!phoneInput || !resultEl) return;

    let lastRequestText = '';

    const setPhoneError = (msg) => {
      if (!errorEl) return;
      const hasError = Boolean(msg);
      errorEl.textContent = msg || '';
      errorEl.classList.toggle('hidden', !hasError);
      phoneInput.classList.toggle('border-rose-400', hasError);
      phoneInput.classList.toggle('focus:border-rose-500', hasError);
      phoneInput.classList.toggle('focus:ring-rose-200', hasError);
    };

    const setResultStyle = (variant) => {
      resultEl.classList.remove(
        'hidden',
        'border-emerald-200',
        'bg-emerald-50/90',
        'border-amber-300',
        'bg-amber-50/80'
      );
      if (variant === 'success') {
        resultEl.classList.add('border-emerald-200', 'bg-emerald-50/90');
      } else {
        resultEl.classList.add('border-amber-300', 'bg-amber-50/80');
      }
    };

    phoneInput.addEventListener('input', () => setPhoneError(''));

    if (copyCallbackBtn) {
      copyCallbackBtn.addEventListener('click', () => {
        copyTextToClipboard(
          lastRequestText,
          copyCallbackStatus,
          'Заявку скопійовано — надішліть у Viber або Telegram менеджера.',
          'Не вдалося скопіювати автоматично — виділіть дані або зателефонуйте нам.'
        );
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (copyCallbackStatus) copyCallbackStatus.classList.add('hidden');

      const normalizedPhone = normalizeCallbackPhone(phoneInput.value.trim());
      if (!normalizedPhone) {
        setPhoneError('Введіть коректний номер телефону (наприклад, +38 067 123 45 67).');
        phoneInput.focus();
        return;
      }
      setPhoneError('');

      const customerName = nameInput ? nameInput.value.trim() : '';
      const branchChoice = branchInput ? branchInput.value : '';
      const comment = commentInputField ? commentInputField.value.trim() : '';
      const pageTitle = document.title;

      const lines = [
        'Запит на зворотний дзвінок — Фотоательє МІГ',
        `Телефон: ${normalizedPhone}`,
        customerName ? `Ім’я: ${customerName}` : '',
        branchChoice ? `Студія / доставка: ${branchChoice}` : '',
        comment ? `Деталі: ${comment}` : '',
        `Сторінка: ${pageTitle}`,
      ].filter(Boolean);
      lastRequestText = lines.join('\n');

      const brandEmail = window.MIG_BRAND_EMAIL || 'info24mig@gmail.com';
      if (mailtoEl) {
        const subject = encodeURIComponent(`Передзвонити: ${normalizedPhone}`);
        const body = encodeURIComponent(lastRequestText);
        mailtoEl.href = `mailto:${brandEmail}?subject=${subject}&body=${body}`;
      }

      const endpoint = (window.MIG_CALLBACK_ENDPOINT || '').trim();
      if (endpoint) {
        const origLabel = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Надсилаємо...';
        }
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              phone: normalizedPhone,
              name: customerName,
              branch: branchChoice,
              comment,
              page: pageTitle,
              url: window.location.href,
            }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          setResultStyle('success');
          if (resultTitleEl) resultTitleEl.textContent = 'Заявку надіслано!';
          if (resultTextEl) {
            resultTextEl.textContent = `Очікуйте дзвінка на номер ${normalizedPhone}. Менеджер зв’яжеться з вами найближчим часом.`;
          }
          if (actionsEl) actionsEl.classList.add('hidden');
          form.reset();
        } catch {
          setResultStyle('fallback');
          if (resultTitleEl) resultTitleEl.textContent = `Заявку для ${normalizedPhone} підготовлено`;
          if (resultTextEl) {
            resultTextEl.textContent = 'Автоматичне надсилання тимчасово недоступне. Надішліть заявку на E-mail в 1 клік або скопіюйте її для месенджера:';
          }
          if (actionsEl) actionsEl.classList.remove('hidden');
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = origLabel;
          }
        }
        return;
      }

      setResultStyle('fallback');
      if (resultTitleEl) resultTitleEl.textContent = `Заявку сформовано для ${normalizedPhone}`;
      if (resultTextEl) {
        resultTextEl.textContent =
          'Статичний сайт поки працює без серверної CRM-форми: щоб ми гарантовано отримали ваш номер, натисніть «Надіслати на E-mail» або скопіюйте заявку для Viber / Telegram.';
      }
      if (actionsEl) actionsEl.classList.remove('hidden');
    });
  });
})();
