// ═══════════════════════════════════════════════
//  Gables Rent Splitter — App Logic + Theming
// ═══════════════════════════════════════════════

(() => {
    'use strict';

    // ── State ──────────────────────────────────
    const charges = [];

    // ── DOM refs ───────────────────────────────
    const $ = (s) => document.querySelector(s);
    const rentInput = $('#rentInput');
    const chargesList = $('#chargesList');
    const newChargeAmount = $('#newChargeAmount');
    const newChargeLabel = $('#newChargeLabel');
    const addChargeBtn = $('#addChargeBtn');
    const calculateBtn = $('#calculateBtn');
    const receiptCard = $('#receiptCard');
    const resetBtn = $('#resetBtn');
    const themeToggle = $('#themeToggle');

    // ── Theme management ───────────────────────
    function getStoredTheme() {
        return localStorage.getItem('gables-theme') || 'light';
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('gables-theme', theme);
    }

    // Initialize theme from storage
    applyTheme(getStoredTheme());

    themeToggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    // ── Date formatting ────────────────────────
    const today = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedDate = `${months[today.getMonth()]} ${today.getDate()}, ${today.getFullYear()}`;

    // ── Core calc (matching updated Python) ──
    // grand_total = rent + extras
    // per_person  = (grand_total - 300) / 3
    // Eli         = per_person + 300

    function fmt(n) {
        return '$' + Math.abs(n).toFixed(2);
    }

    // ── Render input charge list ───────────────
    function renderCharges() {
        chargesList.innerHTML = '';
        charges.forEach((c, i) => {
            const row = document.createElement('div');
            row.className = 'charge-row';
            row.innerHTML = `
        <span class="charge-label">${escapeHtml(c.label)}</span>
        <span class="charge-amount">${fmt(c.amount)}</span>
        <button class="btn-remove" data-index="${i}" title="Remove">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      `;
            chargesList.appendChild(row);
        });

        chargesList.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                charges.splice(parseInt(btn.dataset.index, 10), 1);
                renderCharges();
            });
        });
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ── Add charge ─────────────────────────────
    function addCharge() {
        const amount = parseFloat(newChargeAmount.value);
        if (!amount || amount <= 0) {
            newChargeAmount.parentElement.classList.add('shake');
            setTimeout(() => newChargeAmount.parentElement.classList.remove('shake'), 400);
            return;
        }
        charges.push({
            amount,
            label: newChargeLabel.value.trim() || 'Extra charge'
        });
        newChargeAmount.value = '';
        newChargeLabel.value = '';
        renderCharges();
        newChargeAmount.focus();
    }

    addChargeBtn.addEventListener('click', addCharge);
    newChargeAmount.addEventListener('keydown', (e) => { if (e.key === 'Enter') addCharge(); });
    newChargeLabel.addEventListener('keydown', (e) => { if (e.key === 'Enter') addCharge(); });

    // ── Calculate & Render Receipt ─────────────
    calculateBtn.addEventListener('click', () => {
        const rentNum = parseFloat(rentInput.value);
        if (!rentNum || rentNum <= 0) {
            rentInput.parentElement.classList.add('shake');
            setTimeout(() => rentInput.parentElement.classList.remove('shake'), 400);
            rentInput.focus();
            return;
        }

        const totalExtras = charges.reduce((sum, c) => sum + c.amount, 0);
        const grandTotal = rentNum + totalExtras;
        const perPerson = (grandTotal - 300) / 3;
        const totalCaleb = perPerson;
        const totalMason = perPerson;
        const totalEli = perPerson + 300;

        // ── SECTION 1: Charges Breakdown ─────────
        const chargesBody = $('#chargesBreakdownBody');
        chargesBody.innerHTML = '';

        // Base rent row
        const rentRow = document.createElement('tr');
        rentRow.innerHTML = `<td>Base Rent</td><td class="amount">${fmt(rentNum)}</td>`;
        chargesBody.appendChild(rentRow);

        // Individual extra charge rows
        charges.forEach(c => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${escapeHtml(c.label)}</td><td class="amount">${fmt(c.amount)}</td>`;
            chargesBody.appendChild(tr);
        });

        // Extras total & grand total
        const extrasTotalRow = $('#extrasTotalRow');
        if (totalExtras > 0) {
            extrasTotalRow.style.display = '';
            $('#receiptExtrasTotal').textContent = fmt(totalExtras);
        } else {
            extrasTotalRow.style.display = 'none';
        }
        $('#receiptGrandTotal').textContent = fmt(grandTotal);

        // ── SECTION 2: Split Breakdown ───────────
        const splitGroup = $('#splitGroup');
        splitGroup.innerHTML = '';

        const people = [
            { name: 'Caleb', cls: 'caleb', initial: 'C', share: perPerson, total: totalCaleb, isMaster: false },
            { name: 'Mason', cls: 'mason', initial: 'M', share: perPerson, total: totalMason, isMaster: false },
            { name: 'Eli', cls: 'eli', initial: 'E', share: perPerson, total: totalEli, isMaster: true },
        ];

        people.forEach(p => {
            const div = document.createElement('div');
            div.className = `split-person ${p.cls}`;

            let detailLines = `
        <div class="split-line">
          <span>Share</span>
          <span class="split-amount">${fmt(p.share)}</span>
        </div>`;

            if (p.isMaster) {
                detailLines += `
        <div class="split-line master-note">
          <span>+ $300 master bathroom</span>
        </div>`;
            }

            div.innerHTML = `
        <div class="split-avatar">${p.initial}</div>
        <div class="split-details">
          <div class="split-name">${p.name}</div>
          ${detailLines}
        </div>
        <div class="split-total">
          <span class="split-total-label">Total</span>
          <span class="split-total-value">${fmt(p.total)}</span>
        </div>
      `;
            splitGroup.appendChild(div);
        });

        // ── SECTION 3: Footer ────────────────────
        $('#receiptDate').textContent = formattedDate;
        $('#receiptFooterDate').textContent = formattedDate;

        // Show receipt
        receiptCard.classList.remove('hidden');
        receiptCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // ── Reset ──────────────────────────────────
    resetBtn.addEventListener('click', () => {
        rentInput.value = '';
        charges.length = 0;
        renderCharges();
        receiptCard.classList.add('hidden');
        rentInput.focus();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ── Enter key on rent input ────────────────
    rentInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') calculateBtn.click();
    });

    // Focus on load
    rentInput.focus();
})();
