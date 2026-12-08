const addCardModal = document.getElementById('addCardModal');

const openAddCard = document.getElementById('openAddCard');
const openAddCardPlaceholder = document.getElementById(
    'openAddCardPlaceholder'
);

const closeAddCard = document.getElementById('closeAddCard');
const closeAddCardOverlay = document.getElementById(
    'closeAddCardOverlay'
);

const addCardForm = document.getElementById('addCardForm');

const cardNumberInput = document.getElementById('cardNumber');
const expiryDateInput = document.getElementById('expiryDate');
const cardholderNameInput = document.getElementById(
    'cardholderName'
);

const previewNumber = document.getElementById(
    'previewNumber'
);

const previewExpiry = document.getElementById(
    'previewExpiry'
);

const previewName = document.getElementById(
    'previewName'
);

function openCardModal() {
    addCardModal.classList.add('active');

    document.body.style.overflow = 'hidden';

    cardNumberInput.focus();
}


function closeCardModal() {
    addCardModal.classList.remove('active');

    document.body.style.overflow = '';
}


openAddCard?.addEventListener(
    'click',
    openCardModal
);

openAddCardPlaceholder?.addEventListener(
    'click',
    openCardModal
);

closeAddCard?.addEventListener(
    'click',
    closeCardModal
);

closeAddCardOverlay?.addEventListener(
    'click',
    closeCardModal
);

document.addEventListener(
    'keydown',
    (event) => {

        if (
            event.key === 'Escape' &&
            addCardModal.classList.contains('active')
        ) {
            closeCardModal();
        }

    }
);

cardNumberInput?.addEventListener(
    'input',
    (event) => {

        let value = event.target.value
            .replace(/\D/g, '')
            .substring(0, 16);

        value = value.match(/.{1,4}/g)?.join(' ') || '';

        event.target.value = value;

        previewNumber.textContent =
            value ||
            '0000 0000 0000 0000';

    }
);

expiryDateInput?.addEventListener(
    'input',
    (event) => {

        let value = event.target.value
            .replace(/\D/g, '')
            .substring(0, 4);

        if (value.length >= 3) {
            value =
                value.substring(0, 2) +
                '/' +
                value.substring(2);
        }

        event.target.value = value;

        previewExpiry.textContent =
            value ||
            '12/28';

    }
);

cardholderNameInput?.addEventListener(
    'input',
    (event) => {

        const value =
            event.target.value.toUpperCase();

        event.target.value = value;

        previewName.textContent =
            value ||
            'JOHN DOE';

    }
);

addCardForm?.addEventListener(
    'submit',
    async (event) => {

        event.preventDefault();


        const cardNumber =
            cardNumberInput.value.replace(/\s/g, '');

        const expiryDate =
            expiryDateInput.value;

        const cardholderName =
            cardholderNameInput.value;

        const cvv =
            document.getElementById('cvv').value;

        const isPrimary =
            document.querySelector(
                '[name="isPrimary"]'
            ).checked;


        if (cardNumber.length !== 16) {

            alert(
                'Card number must contain 16 digits.'
            );

            return;
        }


        if (cvv.length !== 3) {

            alert(
                'CVV must contain 3 digits.'
            );

            return;
        }


        const data = {

            cardholderNumber: cardNumber,

            cardholderName,

            expiryDate,

            cvv,

            isPrimary,

        };


        console.log(
            'Card data:',
            data
        );

          await fetch('/payment-methods', {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json'
              },
              body: JSON.stringify(data)
          });



        alert(
            'Card added successfully!'
        );


        closeCardModal();

        addCardForm.reset();

        previewNumber.textContent =
            '0000 0000 0000 0000';

        previewExpiry.textContent =
            '12/28';

        previewName.textContent =
            'JOHN DOE';

    }
);

async function getPaymentMethods() {
    try {
        const response = await fetch('/payment-methods');

        if (!response.ok) {
            throw new Error('Failed to load payment methods');
        }

        const data = await response.json();

        console.log(data);

        renderPaymentMethods(data.paymentMethods);

    } catch (error) {
        console.error('Error loading payment methods:', error);
    }
}

function renderPaymentMethods(paymentMethods) {
    const container = document.getElementById('cardsContainer');

    container.innerHTML = '';

    if (paymentMethods && paymentMethods.length > 0) {

        paymentMethods.forEach(card => {
            const cardNumber = card.cardholderNumber.replace(/\s/g, '');
            const lastFour = cardNumber.slice(-4);
            const maskedNumber = `•••• •••• •••• ${lastFour}`;

            const cardType = getCardType(cardNumber);

            const cardElement = document.createElement('div');

            cardElement.classList.add(
                'saved-card',
                cardType.class
            );

            cardElement.innerHTML = `
                <div class="saved-card-top">
                    <strong>${cardType.name}</strong>
                    <i class="fa-solid fa-wifi"></i>
                </div>

                <div class="saved-card-number">
                    ${maskedNumber}
                </div>

                <div class="saved-card-bottom">
                    <div>
                        <span>CARDHOLDER</span>
                        <strong>${card.cardholderName}</strong>
                    </div>

                    <div>
                        <span>EXPIRES</span>
                        <strong>${card.expiryDate}</strong>
                    </div>
                </div>
            `;

            container.appendChild(cardElement);
        });
    }

    const addCard = document.createElement('button');

    addCard.type = 'button';
    addCard.className = 'add-card-placeholder';
    addCard.id = 'openAddCardPlaceholder';

    addCard.innerHTML = `
        <div class="add-card-icon">
            <i class="fa-solid fa-plus"></i>
        </div>

        <strong>
            Add a new card
        </strong>

        <span>
            Add a card to your account
        </span>
    `;

    addCard.addEventListener('click', openCardModal);

    container.appendChild(addCard);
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
        name: 'VISA',
        class: 'visa-card'
    };

}


getPaymentMethods();


const deleteCardModal = document.getElementById('deleteCardModal');

const deleteCardButton = document.getElementById('deleteCard');

deleteCardButton.addEventListener('click', () => {
    deleteCardModal.classList.add('active');
});

const closeDeleteCard = document.getElementById('closeDeleteCard');
const closeDeleteCardOverlay = document.getElementById('closeDeleteCardOverlay');

closeDeleteCard.addEventListener('click', () => {
    deleteCardModal.classList.remove('active');
});

closeDeleteCardOverlay.addEventListener('click', () => {
    deleteCardModal.classList.remove('active');
});

const findCard = document.getElementById('findCard');

const deleteCardNumber = document.getElementById('deleteCardNumber');

const deleteCardError = document.getElementById('deleteCardError');

const deleteCardResult = document.getElementById('deleteCardResult');

let selectedCardId = null;


findCard.addEventListener('click', async () => {

    const cardNumber = deleteCardNumber.value
        .replace(/\s/g, '');

    deleteCardError.classList.remove('active');
    deleteCardResult.classList.remove('active');

    if (!cardNumber) {
        deleteCardError.querySelector('span').textContent =
            'Please enter a card number';

        deleteCardError.classList.add('active');

        return;
    }

    try {

        const response = await fetch(
            `/payment-methods/find?cardNumber=${encodeURIComponent(cardNumber)}`
        );

        if (!response.ok) {

            deleteCardError.querySelector('span').textContent =
                'Card not found';

            deleteCardError.classList.add('active');

            return;
        }

        const data = await response.json();

        const card = data.paymentMethod;

        selectedCardId = card.id;

        showDeleteCard(card);

    } catch (error) {

        console.error('Find card error:', error);

    }
});

function showDeleteCard(card) {

    const cardNumber = card.cardholderNumber
        .replace(/\s/g, '');

    const lastFour = cardNumber.slice(-4);

    const maskedNumber =
        `•••• •••• •••• ${lastFour}`;

    const cardType = getCardType(cardNumber);


    const previewCard =
        document.getElementById('deletePreviewCard');

    previewCard.classList.remove(
        'visa-card',
        'mastercard-card'
    );

    previewCard.classList.add(cardType.class);


    document.getElementById('deletePreviewType')
        .textContent = cardType.name;

    document.getElementById('deletePreviewNumber')
        .textContent = maskedNumber;

    document.getElementById('deletePreviewName')
        .textContent = card.cardholderName;

    document.getElementById('deletePreviewExpiry')
        .textContent = card.expiryDate;


    deleteCardResult.classList.add('active');
}

const confirmDeleteCard =
    document.getElementById('confirmDeleteCard');

confirmDeleteCard.addEventListener('click', async () => {

    if (!selectedCardId) {
        return;
    }

    try {

        const response = await fetch(
            `/payment-methods/${selectedCardId}`,
            {
                method: 'DELETE'
            }
        );

        if (!response.ok) {
            throw new Error('Failed to delete card');
        }

        deleteCardModal.classList.remove('active');

        deleteCardNumber.value = '';

        deleteCardError.classList.remove('active');
        deleteCardResult.classList.remove('active');

        selectedCardId = null;

        getPaymentMethods();

    } catch (error) {

        console.error('Delete card error:', error);

    }
});

