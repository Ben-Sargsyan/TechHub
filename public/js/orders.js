document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('ordersTableBody');
    const searchInput = document.getElementById('ordersSearch');
    const statusFilter = document.getElementById('ordersStatusFilter');
    const pageSizeSelect = document.getElementById('ordersPageSize');
    const pagination = document.getElementById('ordersPagination');
    const paginationInfo = document.getElementById('ordersPaginationInfo');
    const refreshButton = document.getElementById('refreshOrders');

    const modal = document.getElementById('orderDetailsModal');
    const modalBody = document.getElementById('orderDetailsBody');
    const modalTitle = document.getElementById('orderModalTitle');

    const totalOrdersElement = document.getElementById('totalOrders');
    const pendingOrdersElement = document.getElementById('pendingOrders');
    const processingOrdersElement = document.getElementById('processingOrders');
    const completedOrdersElement = document.getElementById('completedOrders');
    const totalRevenueElement = document.getElementById('totalRevenue');

    const requiredElements = [
        tableBody,
        searchInput,
        statusFilter,
        pageSizeSelect,
        pagination,
        paginationInfo,
        refreshButton,
        modal,
        modalBody,
        modalTitle
    ];

    if (requiredElements.some(element => !element)) {
        console.error(
            'Orders page: one or more required HTML elements are missing.'
        );
        return;
    }

    const pathParts = window.location.pathname
        .split('/')
        .filter(Boolean);

    const userId = Number(pathParts[pathParts.length - 1]);

    console.log('User ID from URL:', userId);


    if (!Number.isInteger(userId) || userId <= 0) {
        console.error('Invalid userId in URL:', window.location.pathname);

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="orders-message">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <p>Invalid User ID.</p>
                    <p>Expected URL format: /orders/5</p>
                </td>
            </tr>
        `;

        pagination.innerHTML = '';
        paginationInfo.textContent = 'Invalid User ID';
        return;
    }

    let allOrders = [];
    let currentPage = 1;
    let pageSize = Number(pageSizeSelect.value) || 10;
    let isLoading = false;

    function escapeHTML(value) {
        return String(value ?? '').replace(/[&<>"']/g, char => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[char]);
    }

    function formatPrice(value) {
        if (value === null || value === undefined || value === '') {
            return '—';
        }

        const amount = Number(value);

        if (!Number.isFinite(amount)) {
            return '—';
        }

        return amount.toLocaleString('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }) + ' AMD';
    }

    function formatDate(value) {
        if (!value) return '—';

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return '—';
        }

        return date.toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function normalizeStatus(status) {
        const value = String(status ?? '').trim().toLowerCase();

        const allowedStatuses = [
            'pending',
            'processing',
            'shipped',
            'completed',
            'cancelled'
        ];

        return allowedStatuses.includes(value) ? value : 'unknown';
    }

    function displayStatus(status) {
        const normalized = normalizeStatus(status);

        const labels = {
            pending: 'Pending',
            processing: 'Processing',
            shipped: 'Shipped',
            completed: 'Completed',
            cancelled: 'Cancelled',
            unknown: status || 'Unknown'
        };

        return `
            <span class="order-status ${normalized}">
                ${escapeHTML(labels[normalized])}
            </span>
        `;
    }

    function showMessage(message) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="orders-message">
                    ${message}
                </td>
            </tr>
        `;
    }

    async function loadOrders() {
        if (isLoading) return;

        isLoading = true;
        refreshButton.disabled = true;

        showMessage(`
            <i class="fa-solid fa-spinner fa-spin"></i>
            <p>Loading orders...</p>
        `);

        try {
            const response = await fetch('/orders/byUserId', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    userId: userId
                })
            });

            if (!response.ok) {
                const errorText = await response.text();

                throw new Error(
                    `HTTP ${response.status}: ${errorText || response.statusText}`
                );
            }

            const data = await response.json();

            console.log('Orders response:', data);

            if (!data || !Array.isArray(data.orders)) {
                throw new Error(
                    'Invalid server response. Expected { rows: [...] }.'
                );
            }

            allOrders = data.orders;
            currentPage = 1;

            renderStatistics();
            renderOrders();

        } catch (error) {
            console.error('Loading orders failed:', error);

            showMessage(`
                <i class="fa-solid fa-triangle-exclamation"></i>
                <p>Could not load orders.</p>
                <p>${escapeHTML(error.message)}</p>
            `);

            pagination.innerHTML = '';
            paginationInfo.textContent = 'Orders could not be loaded';

        } finally {
            isLoading = false;
            refreshButton.disabled = false;
        }
    }

    function renderStatistics() {
        const countStatus = status => {
            return allOrders.filter(order =>
                normalizeStatus(order.status) === status
            ).length;
        };

        const revenue = allOrders.reduce((sum, order) => {
            const amount = Number(order.totalPrice);

            if (
                normalizeStatus(order.status) === 'cancelled' ||
                !Number.isFinite(amount)
            ) {
                return sum;
            }

            return sum + amount;
        }, 0);

        if (totalOrdersElement) {
            totalOrdersElement.textContent =
                allOrders.length.toLocaleString('en-US');
        }

        if (pendingOrdersElement) {
            pendingOrdersElement.textContent = countStatus('pending');
        }

        if (processingOrdersElement) {
            processingOrdersElement.textContent = countStatus('processing');
        }

        if (completedOrdersElement) {
            completedOrdersElement.textContent = countStatus('completed');
        }

        if (totalRevenueElement) {
            totalRevenueElement.textContent = formatPrice(revenue);
        }
    }

    function getFilteredOrders() {
        const query = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value.trim().toLowerCase();

        return allOrders.filter(order => {
            const searchableText = [
                order.id,
                order.orderNumber,
                order.userId,
                order.fullName,
                order.phone,
                order.email,
                order.address,
                order.city,
                order.postalCode,
                order.status
            ]
                .map(value => String(value ?? ''))
                .join(' ')
                .toLowerCase();

            const matchesSearch = searchableText.includes(query);

            const matchesStatus =
                !selectedStatus ||
                normalizeStatus(order.status) === selectedStatus;

            return matchesSearch && matchesStatus;
        });
    }

    function renderOrders() {
        const filteredOrders = getFilteredOrders();
        const total = filteredOrders.length;
        const totalPages = Math.ceil(total / pageSize);

        if (totalPages > 0 && currentPage > totalPages) {
            currentPage = totalPages;
        }

        if (currentPage < 1) {
            currentPage = 1;
        }

        const startIndex = (currentPage - 1) * pageSize;

        const pageOrders = filteredOrders.slice(
            startIndex,
            startIndex + pageSize
        );

        if (pageOrders.length === 0) {
            showMessage(`
                <i class="fa-solid fa-box-open"></i>
                <p>No orders found.</p>
            `);
        } else {
            tableBody.innerHTML = pageOrders.map(order => {
                const address = [
                    order.address,
                    order.city,
                    order.postalCode
                ].filter(Boolean).join(', ');

                return `
                    <tr>
                        <td>
                            <span class="order-id">
                                #${escapeHTML(order.orderNumber || order.id)}
                            </span>
                        </td>

                        <td>
                            <div class="order-customer-name">
                                ${escapeHTML(order.fullName || '—')}
                            </div>
                            <div class="order-user-id">
                                User ID: ${escapeHTML(order.userId ?? '—')}
                            </div>
                        </td>

                        <td>
                            <span class="order-contact-email">
                                <i class="fa-regular fa-envelope"></i>
                                ${escapeHTML(order.email || '—')}
                            </span>

                            <span class="order-contact-phone">
                                <i class="fa-solid fa-phone"></i>
                                ${escapeHTML(order.phone || '—')}
                            </span>
                        </td>

                        <td>
                            <div class="order-address"
                                 title="${escapeHTML(address)}">
                                ${escapeHTML(address || '—')}
                            </div>
                        </td>

                        <td>
                            <span class="order-date">
                                ${escapeHTML(formatDate(order.createdAt))}
                            </span>
                        </td>

                        <td>
                            ${displayStatus(order.status)}
                        </td>

                        <td>
                            <span class="order-total">
                                ${escapeHTML(formatPrice(order.totalPrice))}
                            </span>
                        </td>

                        <td>
                            <div class="order-actions">
                                <button
                                    type="button"
                                    class="order-action-btn"
                                    data-action="view"
                                    data-order-id="${escapeHTML(order.id)}"
                                    title="View order details"
                                    aria-label="View order details">
                                    <i class="fa-regular fa-eye"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        const from = total === 0 ? 0 : startIndex + 1;
        const to = Math.min(startIndex + pageSize, total);

        paginationInfo.textContent =
            `Showing ${from} to ${to} of ${total} orders`;

        renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
        pagination.innerHTML = '';

        if (totalPages <= 1) return;

        function createButton(label, onClick, options = {}) {
            const button = document.createElement('button');

            button.type = 'button';
            button.textContent = label;
            button.disabled = Boolean(options.disabled);

            if (options.active) {
                button.classList.add('active');
                button.setAttribute('aria-current', 'page');
            }

            button.addEventListener('click', onClick);
            pagination.appendChild(button);
        }

        createButton('‹', () => {
            if (currentPage > 1) {
                currentPage--;
                renderOrders();
            }
        }, {
            disabled: currentPage === 1
        });

        let pages;

        if (totalPages <= 7) {
            pages = Array.from(
                { length: totalPages },
                (_, index) => index + 1
            );
        } else {
            pages = [1];

            if (currentPage > 3) {
                pages.push('…');
            }

            for (
                let page = Math.max(2, currentPage - 1);
                page <= Math.min(totalPages - 1, currentPage + 1);
                page++
            ) {
                pages.push(page);
            }

            if (currentPage < totalPages - 2) {
                pages.push('…');
            }

            pages.push(totalPages);
        }

        pages.forEach(page => {
            if (page === '…') {
                const dots = document.createElement('span');
                dots.textContent = '…';
                dots.style.padding = '0 5px';
                pagination.appendChild(dots);
                return;
            }

            createButton(String(page), () => {
                currentPage = page;
                renderOrders();
            }, {
                active: page === currentPage
            });
        });

        createButton('›', () => {
            if (currentPage < totalPages) {
                currentPage++;
                renderOrders();
            }
        }, {
            disabled: currentPage === totalPages
        });
    }

    async function showOrderDetails(orderId) {
        const order = allOrders.find(item =>
            String(item.id) === String(orderId)
        );

        if (!order) return;

        modalTitle.textContent =
            `Order #${order.orderNumber || order.id}`;

        const details = [
            ['Order ID', order.id],
            ['User ID', order.userId],
            ['Full Name', order.fullName],
            ['Phone', order.phone],
            ['Email', order.email],
            ['Address', order.address],
            ['City', order.city],
            ['Postal Code', order.postalCode],
            ['Order Status', order.status],
            ['Total Price', formatPrice(order.totalPrice)],
            ['Created At', formatDate(order.createdAt)]
        ];

        modalBody.innerHTML = `
        <div class="order-details-grid">
            ${details.map(([label, value]) => `
                <div class="order-detail-item ${
            ['Address', 'Email'].includes(label)
                ? 'full-width'
                : ''
        }">
                    <span>${escapeHTML(label)}</span>
                    <strong>
                        ${
            label === 'Order Status'
                ? displayStatus(value)
                : escapeHTML(value ?? '—')
        }
                    </strong>
                </div>
            `).join('')}
        </div>
    `;

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');

        try {
            console.log('Fetching order items for orderId:', orderId);

            const response = await fetch('/order-items/orderId', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    orderId: Number(orderId)
                })
            });

            if (!response.ok) {
                const errorText = await response.text();

                throw new Error(
                    `HTTP ${response.status}: ${errorText || response.statusText}`
                );
            }

            const data = await response.json();

            console.log('Order items response:', data);

            console.log('Order items response:', data);

            const orderDetailsBody = document.getElementById('orderDetailsBody');

            if (!orderDetailsBody) {
                console.error('orderDetailsBody not found');
                return;
            }

            let productsList = document.getElementById('orderProductsList');

            if (!productsList) {
                const productsSection = document.createElement('div');

                productsSection.className = 'order-products-section';

                productsSection.innerHTML = `
        <h3 class="order-products-title">
            Products in this order
        </h3>

        <div id="orderProductsList" class="order-products-list"></div>
    `;

                orderDetailsBody.appendChild(productsSection);
            }

            await renderOrderProducts(data.orderItems);

        } catch (error) {
            console.error('Failed to fetch order items:', error);
        }
    }

    tableBody.addEventListener('click', event => {
        const button = event.target.closest('[data-action="view"]');

        if (!button) return;

        showOrderDetails(button.dataset.orderId);
    });

    modal.querySelectorAll('[data-close-order-modal]').forEach(element => {
        element.addEventListener('click', closeOrderModal);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeOrderModal();
        }
    });


    function closeOrderModal() {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
    }

    searchInput.addEventListener('input', () => {
        currentPage = 1;
        renderOrders();
    });

    statusFilter.addEventListener('change', () => {
        currentPage = 1;
        renderOrders();
    });

    pageSizeSelect.addEventListener('change', () => {
        pageSize = Number(pageSizeSelect.value) || 10;
        currentPage = 1;
        renderOrders();
    });

    refreshButton.addEventListener('click', loadOrders);

    loadOrders();
});


async function renderOrderProducts(orderItems) {
    const productsList = document.getElementById('orderProductsList');

    if (!productsList) {
        console.error('orderProductsList not found');
        return;
    }

    productsList.innerHTML = '<p>Loading products...</p>';

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
        productsList.innerHTML = '<p>No products in this order.</p>';
        return;
    }

    try {
        const products = await Promise.all(
            orderItems.map(async (item) => {
                const response = await fetch(`/products/${item.productId}`);

                if (!response.ok) {
                    throw new Error(
                        `Failed to fetch product ${item.productId}`
                    );
                }

                const data = await response.json();

                const product = data.product || data;

                return {
                    ...product,
                    count: Number(item.count) || 0
                };
            })
        );

        productsList.innerHTML = products.map(product => {
            const image = product.image
                ? (/^https?:\/\//i.test(product.image) ||
                product.image.startsWith('/')
                    ? product.image
                    : `/media/${product.image}`)
                : '/image/default-product.png';

            const title = escapeOrderHtml(
                product.title || 'Untitled product'
            );

            const price = Number(product.price) || 0;
            const count = product.count;
            const total = price * count;

            return `
                <div class="order-product-card">

                    <img
                        class="order-product-image"
                        src="${escapeOrderHtml(image)}"
                        alt="${title}"
                        onerror="this.onerror=null;this.src='/image/default-product.png'"
                    >

                    <div class="order-product-info">
                        <h4 class="order-product-name">
                            ${title}
                        </h4>

                        <p class="order-product-price">
                            Price: ${price.toLocaleString('en-US')} AMD
                        </p>

                        <p class="order-product-count">
                            Quantity: ${count}
                        </p>

                        <p class="order-product-total">
                            Total: ${total.toLocaleString('en-US')} AMD
                        </p>
                    </div>

                </div>
            `;
        }).join('');

    } catch (error) {
        console.error('Error rendering order products:', error);

        productsList.innerHTML = `
            <p class="order-products-error">
                Failed to load order products.
            </p>
        `;
    }
}

function escapeOrderHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}



