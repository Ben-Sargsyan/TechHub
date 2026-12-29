document.addEventListener('DOMContentLoaded', () => {
    const shippingStep = document.getElementById('shippingStep');
    const confirmationStep = document.getElementById('confirmationStep');

    const progressShipping = document.getElementById('progressShipping');
    const progressConfirmation = document.getElementById('progressConfirmation');

    const continuePayment = document.getElementById('continuePayment');

    let currentOrderId = null;
    let isCreatingOrder = false;
    let isCreatingPayment = false;

    const itemsCount = localStorage.getItem('itemsCount');
    const subtotal = localStorage.getItem('subtotal');
    const total = localStorage.getItem('total');

    const summaryCount = document.getElementById('summaryCount');
    const checkoutSubtotal = document.getElementById('checkoutSubtotal');
    const checkoutTotal = document.getElementById('checkoutTotal');

    if (summaryCount) summaryCount.textContent = `${itemsCount || 0} items`;
    if (checkoutSubtotal) checkoutSubtotal.textContent = `AMD ${subtotal || 0}`;
    if (checkoutTotal) checkoutTotal.textContent = `AMD ${total || 0}`;

    async function getInfoUser() {
        try {
            const response = await fetch('/users/api/profile');

            if (!response.ok) {
                throw new Error('Failed to load user profile');
            }

            const data = await response.json();

            document.getElementById('email').value = data.userData.email || '';
            document.getElementById('phone').value = data.userData.phoneNumber || '';
            document.getElementById('fullName').value = data.userData.name || '';

        } catch (error) {
            console.error('USER PROFILE ERROR:', error);
        }
    }

    getInfoUser();

    function validateShipping() {
        const fields = [
            document.getElementById('fullName'),
            document.getElementById('phone'),
            document.getElementById('email'),
            document.getElementById('address'),
            document.getElementById('city'),
            document.getElementById('postalCode')
        ];

        let valid = true;

        fields.forEach(field => {
            field.classList.remove('error');

            if (!field.value.trim()) {
                field.classList.add('error');
                valid = false;
            }
        });

        if (!valid) {
            alert('Please fill in all required fields.');
        }

        return valid;
    }

    continuePayment.addEventListener('click', async () => {
        if (isCreatingOrder || !validateShipping()) {
            return;
        }

        try {
            isCreatingOrder = true;
            continuePayment.disabled = true;
            continuePayment.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Creating order...
        `;

            const orderResponse = await fetch('/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    fullName: document.getElementById('fullName').value.trim(),
                    phone: document.getElementById('phone').value.trim(),
                    email: document.getElementById('email').value.trim(),
                    address: document.getElementById('address').value.trim(),
                    city: document.getElementById('city').value.trim(),
                    postalCode: document.getElementById('postalCode').value.trim(),
                })
            });

            const orderData = await orderResponse.json();

            if (!orderResponse.ok || !orderData.order?.id) {
                throw new Error(orderData.message || 'Failed to create order');
            }

            currentOrderId = orderData.order.id;

            localStorage.setItem('ordersId', currentOrderId);

            continuePayment.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Redirecting to Paynet...
        `;

            const paymentResponse = await fetch(
                `/orders/${currentOrderId}/pay`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            const paymentData = await paymentResponse.json();

            if (!paymentResponse.ok || !paymentData.checkoutUrl) {
                throw new Error(
                    paymentData.message || 'Could not start Paynet payment'
                );
            }

            localStorage.setItem(
                'pendingPaynetOrderId',
                currentOrderId
            );

            window.location.href = paymentData.checkoutUrl;

        } catch (error) {
            console.error('CHECKOUT ERROR:', error);
            alert(error.message || 'Checkout failed.');
        } finally {
            isCreatingOrder = false;
            continuePayment.disabled = false;
            continuePayment.innerHTML = `
            Pay with Paynet
            <i class="fa-solid fa-arrow-right"></i>
        `;
        }
    });


    async function verifyPayment(orderId) {
        continuePayment.disabled = true;
        continuePayment.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Verifying payment...
    `;

        try {
            for (let attempt = 0; attempt < 15; attempt++) {
                const response = await fetch(
                    `/orders/${orderId}/verify-payment`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Payment verification failed'
                    );
                }

                console.log('PAYMENT STATUS:', data);

                if (data.status === 'completed') {
                    console.log('Payment completed. Clearing cart...');

                    await clearCart();

                    console.log('Cart cleared successfully');

                    localStorage.removeItem('pendingPaynetOrderId');

                    showConfirmation(orderId);
                    return;
                }

                if (
                    data.status === 'failed' ||
                    data.status === 'expired'
                ) {
                    localStorage.removeItem('pendingPaynetOrderId');

                    throw new Error(
                        'Payment was not completed. Please try again.'
                    );
                }

                await new Promise(resolve => setTimeout(resolve, 2000));
            }

            alert('Payment is still being processed. Please try again shortly.');

        } catch (error) {
            console.error('PAYMENT VERIFICATION ERROR:', error);
            alert(error.message || 'Could not verify payment.');

        } finally {
            continuePayment.disabled = false;
            continuePayment.innerHTML = `
            Pay with Paynet
            <i class="fa-solid fa-arrow-right"></i>
        `;
        }
    }

    async function clearCart() {
        const cartId = localStorage.getItem('cartId');

        console.log('CART ID:', cartId);

        if (!cartId) {
            throw new Error('Cart ID not found in localStorage');
        }

        const response = await fetch('/cartItems', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                cartId: Number(cartId)
            })
        });

        const result = await response.json();

        console.log('CLEAR CART RESPONSE:', response.status, result);

        if (!response.ok) {
            throw new Error(result.message || 'Failed to clear cart');
        }

        localStorage.removeItem('cartId');
        localStorage.removeItem('itemsCount');
        localStorage.removeItem('subtotal');
        localStorage.removeItem('total');
    }

    function showConfirmation(orderId) {
        shippingStep.classList.remove('active');
        confirmationStep.classList.add('active');

        progressShipping.classList.add('completed');
        progressShipping.classList.remove('active');

        progressConfirmation.classList.add('active');

        const orderNumber = document.getElementById('orderNumber');
        const orderDate = document.getElementById('orderDate');

        if (orderNumber) {
            orderNumber.textContent = `#${orderId}`;
        }

        if (orderDate) {
            orderDate.textContent = new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: '2-digit',
                year: 'numeric'
            });
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const pendingOrderId = localStorage.getItem('pendingPaynetOrderId');

    if (pendingOrderId) {
        currentOrderId = pendingOrderId;

        verifyPayment(pendingOrderId);
    }

    const ordersBtn = document.getElementById('ordersBtn');

    if (ordersBtn) {
        ordersBtn.addEventListener('click', async (event) => {
            event.preventDefault();

            try {
                const response = await fetch('/users/api/profile');
                const data = await response.json();

                if (response.ok) {
                    window.location.href = `/orders/${data.userData.id}`;
                }
            } catch (error) {
                console.error('ORDERS REDIRECT ERROR:', error);
            }
        });
    }
});
