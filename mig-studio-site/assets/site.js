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

  // Branch filter tabs on homepage
  const filterBtns = document.querySelectorAll('[data-branch-filter]');
  const branchCards = document.querySelectorAll('[data-branch-card]');
  if (filterBtns.length && branchCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-branch-filter');
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('bg-slate-900', active);
          b.classList.toggle('text-white', active);
          b.classList.toggle('bg-white', !active);
          b.classList.toggle('text-slate-600', !active);
          b.setAttribute('aria-pressed', String(active));
        });

        branchCards.forEach((card) => {
          const bank = card.getAttribute('data-bank');
          const weekends = card.getAttribute('data-weekends') === 'true';
          const show =
            filter === 'all' ||
            (filter === 'right' && bank === 'right') ||
            (filter === 'left' && bank === 'left') ||
            (filter === 'weekends' && weekends);
          card.hidden = !show;
        });
      });
    });
  }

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
})();
