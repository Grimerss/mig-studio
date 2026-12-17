(() => {
  'use strict';

  // Mobile menu drawer toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const isHidden = mobileDrawer.classList.toggle('hidden');
      mobileBtn.setAttribute('aria-expanded', String(!isHidden));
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
    if (branchAddressEl) branchAddressEl.textContent = branch.address;
    if (branchHoursEl) branchHoursEl.textContent = branch.hours;
    if (branchCallLink && primaryPhone) {
      branchCallLink.href = `tel:${primaryPhone.tel}`;
      branchCallLink.querySelector('[data-phone-text]').textContent = primaryPhone.display;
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

  function openOrderModal({ service, note, comingSoon }) {
    if (!modal) return;
    currentServiceName = service || 'Замовлення послуги';
    if (modalTitle) modalTitle.textContent = currentServiceName;
    if (modalBadge) {
      modalBadge.textContent = comingSoon
        ? 'Окрема сторінка готується (Етап 3)'
        : 'Швидке оформлення';
      modalBadge.classList.toggle('bg-amber-100', comingSoon);
      modalBadge.classList.toggle('text-amber-800', comingSoon);
      modalBadge.classList.toggle('bg-emerald-100', !comingSoon);
      modalBadge.classList.toggle('text-emerald-800', !comingSoon);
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

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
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

      try {
        await navigator.clipboard.writeText(text);
        if (copyStatus) {
          copyStatus.textContent = 'Текст замовлення скопійовано — вставте у Viber або Telegram!';
          copyStatus.classList.remove('hidden');
        }
      } catch {
        if (copyStatus) {
          copyStatus.textContent = 'Скопіюйте деталі вручну або зателефонуйте у студію.';
          copyStatus.classList.remove('hidden');
        }
      }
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
})();
