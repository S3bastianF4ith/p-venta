document.addEventListener('DOMContentLoaded', () => {
    const categorySel = document.getElementById('category');
    const searchInp = document.getElementById('search');
    const filterBtn = document.getElementById('filterBtn');
    const clearBtn = document.getElementById('clearBtn');

    const productsTable = document.getElementById('productsTable');
    const productRows = Array.from(productsTable.querySelectorAll('tbody tr'));

    const cartTableBody = document.querySelector('#cartTable tbody');
    const totalEl = document.getElementById('total');
    const checkoutBtn = document.getElementById('checkout');
    const clearCartBtn = document.getElementById('clearCart');
    const customerInp = document.getElementById('customer');
    const paymentSel = document.getElementById('payment');
    const notesTA = document.getElementById('notes');

    let cart = loadCart();

    const fmt = v => Number(v).toFixed(2);

    function saveCart() {
        localStorage.setItem('ovw_cart', JSON.stringify(cart));
    }

    function loadCart() {
        try {
            return JSON.parse(localStorage.getItem('ovw_cart')) || [];
        } catch {
            return [];
        }
    }

    function findCartItem(id) {
        return cart.find(i => i.id === id);
    }

    function renderCart() {
        cartTableBody.innerHTML = '';
        let total = 0;
        cart.forEach(item => {
            const tr = document.createElement('tr');
            const subtotal = item.price * item.qty;
            total += subtotal;

            tr.innerHTML = `
                <td>${escapeHtml(item.name)}</td>
                <td>${fmt(item.price)}</td>
                <td><input class="cart-qty" data-id="${item.id}" type="number" min="1" value="${item.qty}" style="width:64px;padding:4px"></td>
                <td>${fmt(subtotal)}</td>
                <td><button class="cart-remove" data-id="${item.id}">Eliminar</button></td>
            `;
            cartTableBody.appendChild(tr);
        });
        totalEl.textContent = fmt(total);
        saveCart();
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, s => ({
            '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
        })[s]);
    }

    function applyFilter() {
        const cat = categorySel.value;
        const q = searchInp.value.trim().toLowerCase();
        productRows.forEach(row => {
            const rowCat = (row.dataset.category || '').toLowerCase();
            const name = (row.cells[1]?.textContent || '').toLowerCase();
            const desc = (row.cells[3]?.textContent || '').toLowerCase();

            const catMatch = (cat === 'all') || (rowCat === cat);
            const textMatch = !q || name.includes(q) || desc.includes(q);

            row.style.display = (catMatch && textMatch) ? '' : 'none';
        });
    }

    filterBtn.addEventListener('click', applyFilter);
    clearBtn.addEventListener('click', () => {
        categorySel.value = 'all';
        searchInp.value = '';
        applyFilter();
    });

    searchInp.addEventListener('keydown', e => {
        if (e.key === 'Enter') applyFilter();
    });

    function buildIdFromRow(row) {
        const name = (row.cells[1]?.textContent || '').trim();
        const price = (row.querySelector('.price')?.textContent || '').trim();
        return `${name}::${price}`;
    }

    productsTable.addEventListener('click', (e) => {
        const btn = e.target.closest('.addBtn');
        if (!btn) return;
        const row = btn.closest('tr');
        const id = buildIdFromRow(row);
        const name = row.cells[1].textContent.trim();
        const price = parseFloat(row.querySelector('.price').textContent) || 0;
        const qtyInput = row.querySelector('.qty');
        const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);

        const existing = findCartItem(id);
        if (existing) {
            existing.qty += qty;
        } else {
            cart.push({ id, name, price, qty });
        }
        renderCart();
    });

    cartTableBody.addEventListener('click', (e) => {
        const rem = e.target.closest('.cart-remove');
        if (!rem) return;
        const id = rem.dataset.id;
        cart = cart.filter(i => i.id !== id);
        renderCart();
    });

    cartTableBody.addEventListener('change', (e) => {
        const qtyInp = e.target.closest('.cart-qty');
        if (!qtyInp) return;
        const id = qtyInp.dataset.id;
        const newQty = Math.max(1, parseInt(qtyInp.value, 10) || 1);
        const it = findCartItem(id);
        if (it) it.qty = newQty;
        renderCart();
    });

    clearCartBtn.addEventListener('click', () => {
        if (!cart.length) return;
        if (!confirm('¿Vaciar todo el carrito?')) return;
        cart = [];
        renderCart();
    });

    checkoutBtn.addEventListener('click', () => {
        if (!cart.length) {
            alert('El carrito está vacío.');
            return;
        }
        const customer = customerInp.value.trim() || 'Cliente';
        const payment = paymentSel.value;
        const total = totalEl.textContent;
        alert(`Cobro realizado.\nCliente: ${customer}\nMétodo: ${payment}\nTotal: $${total}`);
        cart = [];
        renderCart();
        customerInp.value = '';
        notesTA.value = '';
    });

    applyFilter();
    renderCart();
});