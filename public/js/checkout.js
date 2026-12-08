document.addEventListener('DOMContentLoaded', () => {

    const shippingStep = document.getElementById('shippingStep');
    const paymentStep = document.getElementById('paymentStep');
    const confirmationStep = document.getElementById('confirmationStep');

    const progressShipping = document.getElementById('progressShipping');
    const progressPayment = document.getElementById('progressPayment');
    const progressConfirmation = document.getElementById('progressConfirmation');

    const continuePayment = document.getElementById('continuePayment');
    const backShipping = document.getElementById('backShipping');
    const placeOrder = document.getElementById('placeOrder');

    continuePayment.addEventListener('click', () => {

        if (!validateShipping()) {
            return;
        }

        shippingStep.classList.remove('active');
        paymentStep.classList.add('active');

        progressShipping.classList.remove('active');
        progressShipping.classList.add('completed');

        progressPayment.classList.add('active');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

    });

    backShipping.addEventListener('click', () => {

        paymentStep.classList.remove('active');
        shippingStep.classList.add('active');

        progressPayment.classList.remove('active');

        progressShipping.classList.remove('completed');
        progressShipping.classList.add('active');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

    });

    const paymentOptions =
        document.querySelectorAll('.payment-option');

    paymentOptions.forEach(option => {

        option.addEventListener('click', () => {

            paymentOptions.forEach(item => {
                item.classList.remove('selected');
            });

            option.classList.add('selected');

            const radio =
                option.querySelector('input[type="radio"]');

            radio.checked = true;

            const paymentMethod = radio.value;

            const cardDetails =
                document.getElementById('cardDetails');

            if (paymentMethod === 'cash') {

                cardDetails.style.display = 'none';

            } else {

                cardDetails.style.display = 'block';

            }

        });

    });

    placeOrder.addEventListener('click', async () => {

        const paymentMethod =
            document.querySelector(
                'input[name="paymentMethod"]:checked'
            ).value;


        if (paymentMethod !== 'cash') {

            if (!validatePayment()) {
                return;
            }

        }

        try {

            placeOrder.disabled = true;

            placeOrder.innerHTML = `
                <i class="fa-solid fa-spinner fa-spin"></i>
                Processing...
            `;

            const orderId = localStorage.getItem('ordersId');

            console.log(orderId);

            const response = await fetch('/order-items', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({orderId: orderId}),
            });

            const data = await response.json();

            console.log(data);

            const cartId = localStorage.getItem('cartId');

            if (response.ok) {
                const responseData = await fetch('/cartItems', {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({cardId: Number(cartId)}),
                });

                const data2 = await responseData.json();

                console.log(data2);
            }

            await new Promise(resolve => {
                setTimeout(resolve, 700);
            });


            showConfirmation();


        } catch (error) {

            console.error(
                'PLACE ORDER ERROR:',
                error
            );

            placeOrder.disabled = false;

            placeOrder.innerHTML = `
                Place Order
                <i class="fa-solid fa-arrow-right"></i>
            `;

        }

    });

    function validateShipping() {

        const fullName =
            document.getElementById('fullName');

        const phone =
            document.getElementById('phone');

        const email =
            document.getElementById('email');

        const address =
            document.getElementById('address');

        const city =
            document.getElementById('city');

        const postalCode =
            document.getElementById('postalCode');


        const fields = [
            fullName,
            phone,
            email,
            address,
            city,
            postalCode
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

            alert(
                'Please fill in all required fields.'
            );

        }


        return valid;

    }

    function validatePayment() {

        const cardNumber =
            document.getElementById('cardholderNumber');

        const expiration =
            document.getElementById('expiryDate');

        const cvv =
            document.getElementById('cvv');


        const fields = [
            cardNumber,
            expiration,
            cvv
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

            alert(
                'Please fill in your card details.'
            );

        }


        return valid;

    }

    function showConfirmation() {

        paymentStep.classList.remove('active');

        confirmationStep.classList.add('active');


        progressPayment.classList.remove('active');
        progressPayment.classList.add('completed');

        progressConfirmation.classList.add('active');

        const orderDate =
            document.getElementById('orderDate');

        orderDate.textContent =
            new Date().toLocaleDateString(
                'en-US',
                {
                    month: 'short',
                    day: '2-digit',
                    year: 'numeric'
                }
            );


        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

    }

});

const itemsCount = localStorage.getItem('itemsCount');
const subtotal = localStorage.getItem('subtotal');
const total = localStorage.getItem('total');

const summaryCount = document.getElementById('summaryCount');
const checkoutSubtotal = document.getElementById('checkoutSubtotal');
const checkoutTotal = document.getElementById('checkoutTotal');

summaryCount.textContent = `${itemsCount} items`;
checkoutSubtotal.textContent = `AMD ${subtotal}`;
checkoutTotal.textContent = `AMD ${total}`;

let paymentMethods = [];

async function getPaymentMethods() {

    try {

        const response = await fetch('/payment-methods');

        if (!response.ok) {
            throw new Error('Failed to load payment methods');
        }

        const data = await response.json();

        console.log('PAYMENT METHODS:', data);

        paymentMethods = data.paymentMethods || [];

        renderPaymentMethods(paymentMethods);

    } catch (error) {

        console.error(
            'Error loading payment methods:',
            error
        );

    }
}


function renderPaymentMethods(paymentMethods) {

    const container =
        document.getElementById('paymentMethodsList');

    container.innerHTML = '';


    if (!paymentMethods || paymentMethods.length === 0) {
        return;
    }


    paymentMethods.forEach((card, index) => {

        const cardNumber =
            card.cardholderNumber
                .replace(/\s/g, '');

        const lastFour =
            cardNumber.slice(-4);

        const maskedNumber =
            `•••• •••• •••• ${lastFour}`;

        const cardType =
            getCardType(cardNumber);


        const paymentOption =
            document.createElement('label');

        paymentOption.classList.add(
            'payment-option',
            'saved-payment-card'
        );

        paymentOption.dataset.payment = 'card';

        paymentOption.dataset.paymentId =
            card.id;


        paymentOption.innerHTML = `

            <input
                type="radio"
                name="paymentMethod"
                value="card"
                data-payment-id="${card.id}"
                ${index === 0 ? 'checked' : ''}
            >

            <div class="payment-radio"></div>


            <div class="checkout-card-preview ${cardType.class}">

                <div class="saved-card-top">

                    <strong>
                        ${cardType.name}
                    </strong>

                    <i class="fa-solid fa-wifi"></i>

                </div>


                <div class="saved-card-number">
                    ${maskedNumber}
                </div>


                <div class="saved-card-bottom">

                    <div>

                        <span>
                            CARDHOLDER
                        </span>

                        <strong>
                            ${card.cardholderName}
                        </strong>

                    </div>


                    <div>

                        <span>
                            EXPIRES
                        </span>

                        <strong>
                            ${card.expiryDate}
                        </strong>

                    </div>

                </div>

            </div>

        `;


        const radio =
            paymentOption.querySelector(
                'input[type="radio"]'
            );


        radio.addEventListener('change', () => {

            if (radio.checked) {

                fillCardDetails(card);

            }

        });


        container.appendChild(paymentOption);

        if (index === 0) {

            fillCardDetails(card);

        }

    });

}

function fillCardDetails(card) {

    const cardNumberInput =
        document.getElementById('cardholderNumber');

    const expirationInput =
        document.getElementById('expiryDate');

    const cvvInput =
        document.getElementById('cvv');


    if (!cardNumberInput ||
        !expirationInput ||
        !cvvInput) {
        return;
    }


    const cardNumber =
        card.cardholderNumber
            .replace(/\s/g, '');

    const formattedNumber =
        cardNumber.match(/.{1,4}/g)?.join(' ') || '';


    cardNumberInput.value =
        formattedNumber;


    expirationInput.value =
        card.expiryDate;

    cvvInput.value = '';

}


function getCardType(cardNumber) {

    if (/^4/.test(cardNumber)) {

        return {
            name: 'VISA',
            class: 'visa-card'
        };

    }


    if (/^5[1-5]/.test(cardNumber)) {

        return {
            name: 'MASTERCARD',
            class: 'mastercard-card'
        };

    }


    return {
        name: 'CARD',
        class: 'visa-card'
    };
}


getPaymentMethods();

async function getInfoUser() {
    try {
        const response = await fetch('/users/api/profile');

        const data = await response.json();

        const email = document.getElementById('email');
        const phone = document.getElementById('phone');
        const fullName = document.getElementById('fullName');

        email.value = data.userData.email;
        phone.value = data.userData.phoneNumber;
        fullName.value = data.userData.name;

    } catch (e) {
        console.error(e);
    }
}

getInfoUser();

const tot = localStorage.getItem('total');
console.log(tot);


async function orderCreate() {
    try {
        const continuePayment = document.getElementById('continuePayment');
        const orderNumberElement = document.getElementById('orderNumber');

        const fullName = document.getElementById('fullName');
        const phone = document.getElementById('phone');
        const email = document.getElementById('email');
        const address = document.getElementById('address');
        const city = document.getElementById('city');
        const postalCode = document.getElementById('postalCode');
        const total = localStorage.getItem('total');

        continuePayment.addEventListener('click', async() => {
            const response = await fetch('/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fullName: fullName.value,
                    phone: phone.value,
                    email: email.value,
                    address: address.value,
                    city: city.value,
                    postalCode: postalCode.value,
                    totalPrice: Number(total),
                }),
            });

            const data = await response.json();

            console.log(data);

            orderNumberElement.textContent = `#${data.order.id}`;

            localStorage.setItem('ordersId', data.order.id);
        });
    } catch (e) {
        console.error(e);
    }
}

orderCreate();


const ordersBtn = document.getElementById('ordersBtn');

ordersBtn.addEventListener('click', async (e) => {
    e.preventDefault();

    const response = await fetch('/users/api/profile');

    const data = await response.json();

    if (response.ok) {
        window.location.href = `/orders/${data.userData.id}`;
    }
});
