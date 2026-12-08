const pathParts = window.location.pathname.split('/');
const cartId = pathParts[pathParts.length - 1];

console.log(cartId);

localStorage.setItem('cartId', cartId);

async function getCartItems() {
    try {
        const response = await fetch('/cartItems');

        if (!response.ok) {
            throw new Error('Failed to fetch cart items');
        }

        const data = await response.json();

        console.log(data);

        const cartItemsContainer = document.querySelector('.cart-items');

        cartItemsContainer.innerHTML = '';

        for (const item of data.cartItems) {

            const product = item.product;

            const storeName = await getStoreName(item.storeId);

            cartItemsContainer.innerHTML += `
 <article
    class="cart-row"
    data-product-id="${product.id}"
    data-cart-item-id="${item.id}"
    data-price="${product.price}"
>

                    <div class="product">

                        <div class="product-image">
                            <img
                                src="/media/${product.image}"
                                alt="${product.title}"
                            >
                        </div>

                        <div class="product-info">

                            <h3>${product.title}</h3>

                            <p>${product.description || ''}</p>

                        </div>

                    </div>

                    <div class="store">
                        <div>
                            <strong>${storeName}</strong>
                        </div>
                    </div>

                    <div class="unit-price">
                        AMD ${Number(product.price).toLocaleString()}
                    </div>
<div class="quantity">

    <button
        type="button"
        class="quantity-minus"
    >
        −
    </button>

    <span class="quantity-value">${item.count}</span>

    <button
        type="button"
        class="quantity-plus"
    >
        +
    </button>

</div>

<div class="row-total">
    AMD ${Number(product.price).toLocaleString()}
</div>

                    <button
                        class="delete"
                        type="button"
                        aria-label="Remove item"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-2 6h2v9H7V9Zm4 0h2v9h-2V9Zm4 0h2v9h-2V9ZM6 21h12l1-14H5l1 14Z"/>
                        </svg>
                    </button>

                </article>
            `;
        }

        updateOrderSummary();

    } catch (error) {
        console.error('Error loading cart:', error);
    }
}

async function getStoreName(storeId) {
    try {
        const response = await fetch(`/stores/${storeId}`);

        if (!response.ok) {
            throw new Error('Failed to fetch store');
        }

        const data = await response.json();

        return data.store.name;

    } catch (e) {
        console.error('Error loading store:', e);
        return 'Unknown store';
    }
}

getCartItems();

document.addEventListener('click', async (event) => {

    const plusButton = event.target.closest('.quantity-plus');
    const minusButton = event.target.closest('.quantity-minus');

    if (!plusButton && !minusButton) {
        return;
    }

    const cartRow = event.target.closest('.cart-row');

    const quantityElement =
        cartRow.querySelector('.quantity-value');

    const totalElement =
        cartRow.querySelector('.row-total');

    const cartItemId = cartRow.dataset.cartItemId;

    const price = Number(cartRow.dataset.price);

    let quantity = Number(quantityElement.textContent);

    if (plusButton) {
        quantity++;
    }

    if (minusButton && quantity > 1) {
        quantity--;
    }

    quantityElement.textContent = quantity;

    const total = price * quantity;

    totalElement.textContent =
        `AMD ${total.toLocaleString('en-US')}`;

    updateOrderSummary();

    try {

        const response = await fetch('/cartItems/plus-minus', {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                id: cartItemId,
                count: quantity
            })
        });

        if (!response.ok) {
            throw new Error('Failed to update quantity');
        }

        const data = await response.json();

        console.log('Quantity updated:', data);

    } catch (error) {
        console.error('Error updating quantity:', error);
    }
});

function updateOrderSummary() {

    const cartRows = document.querySelectorAll('.cart-row');

    let subtotal = 0;
    let itemsCount = 0;

    cartRows.forEach(row => {

        const price = Number(row.dataset.price);

        const quantity =
            Number(row.querySelector('.quantity-value').textContent);

        subtotal += price * quantity;

        itemsCount += quantity;
    });

    const delivery = 0;
    const discount = 50000;

    const total = subtotal + delivery - discount;

    localStorage.setItem('total', `${total}`);
    localStorage.getItem('total');


    localStorage.setItem('subtotal', `${subtotal}`);
    localStorage.getItem('subtotal');


    localStorage.setItem('itemsCount', `${itemsCount}`);
    localStorage.getItem('itemsCount');

    document.querySelector('#summaryItems').textContent =
        `Subtotal (${itemsCount} items)`;

    document.querySelector('#summarySubtotal').textContent =
        `AMD ${subtotal.toLocaleString('en-US')}`;

    document.querySelector('#summaryDelivery').textContent =
        `AMD ${delivery.toLocaleString('en-US')}`;

    document.querySelector('#summaryDiscount').textContent =
        `- AMD ${discount.toLocaleString('en-US')}`;

    document.querySelector('#summaryTotal').textContent =
        `AMD ${total.toLocaleString('en-US')}`;
}

document.addEventListener('click', async (event) => {

    const deleteButton = event.target.closest('.delete');

    if (!deleteButton) {
        return;
    }

    const cartRow = deleteButton.closest('.cart-row');

    const cartItemId = cartRow.dataset.productId;

    try {

        const response = await fetch(`/cartItems/${cartItemId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete cart item');
        }

        const data = await response.json();

        console.log('Cart item deleted:', data);

        cartRow.remove();

        updateOrderSummary();

    } catch (error) {
        console.error('Error deleting cart item:', error);
    }
});



