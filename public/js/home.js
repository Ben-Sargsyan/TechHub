const admin = document.getElementById('admin');

if (admin) {
    admin.addEventListener('click', () => {
        window.location.href = '/users/admin';
    });
}


(async function createCart() {
    try {
        const response = await fetch('/carts', {
            method: 'POST',
        });

        const result = await response.json();

        console.log(result);

        const cartsBtn = document.getElementById('cartsBtn');

        cartsBtn.addEventListener('click', () => {
            window.location.href = `/carts/carts/${result.cart.id}`;
        });

    } catch (e) {
        console.error(e);
    }
})();


async function getCategories() {
    try {
        const response = await fetch('/categories/');

        const data = await response.json();

        const categories = document.querySelector('.categories-container');

        data.categories.sort((a, b) => a.id - b.id).forEach(category => {
            const categoryElement = document.createElement('a');

            categoryElement.classList.add('category_desc');
            categoryElement.textContent = category.name;
            categoryElement.href = `/products/categories/${category.id}`;

            categories.appendChild(categoryElement);
        });
    } catch (e) {
        console.error(e);
    }
}

getCategories();

async function getPopularCategories() {
    try {
        const response = await fetch('/categories');
        const data = await response.json();

        const popularCategories = document.querySelector(
            '.popular-categories-list'
        );

        data.categories.sort((a, b) => a.id - b.id)
            .forEach(category => {
                const categoryLink = document.createElement('a');
                categoryLink.classList.add('popular-category');
                categoryLink.href = `/products/categories/${category.id}`;

                const categoryImage = document.createElement('div');
                categoryImage.classList.add('popular-category-image');

                const image = document.createElement('img');
                image.src = `/media/${category.icon}`;
                image.alt = category.name;

                const span = document.createElement('span');
                span.classList.add('popular-category-name');
                span.textContent = category.name;

                categoryImage.appendChild(image);

                categoryLink.appendChild(categoryImage);
                categoryLink.appendChild(span);

                popularCategories.appendChild(categoryLink);
            });

    } catch (e) {
        console.error(e);
    }
}

getPopularCategories();

async function getStores() {
    try {
        const response = await fetch('/stores');
        const data = await response.json();

        const storesList = document.querySelector('.stores-list');

        storesList.innerHTML = '';

        data.stores.forEach(store => {
            const storeLink = document.createElement('a');
            storeLink.classList.add('store-card');

            const storeHeader = document.createElement('div');
            storeHeader.classList.add('store-header');

            const logoContainer = document.createElement('div');
            logoContainer.classList.add('store-logo');

            const logo = document.createElement('img');
            logo.src = `/media/${store.logo}`;
            logo.alt = store.name;

            logoContainer.appendChild(logo);

            const name = document.createElement('h3');
            name.classList.add('store-name');
            name.textContent = store.name;

            storeHeader.appendChild(logoContainer);
            storeHeader.appendChild(name);

            const storeInfo = document.createElement('div');
            storeInfo.classList.add('store-info');

            const address = document.createElement('div');
            address.classList.add('store-info-item');

            address.innerHTML = `
        <i class="fa-solid fa-location-dot"></i>
        <span>${store.address}</span>
      `;

            const phone = document.createElement('div');
            phone.classList.add('store-info-item');

            phone.innerHTML = `
        <i class="fa-solid fa-phone"></i>
        <span>${store.phone}</span>
      `;

            const website = document.createElement('div');
            website.classList.add('store-info-item');

            website.innerHTML = `
        <i class="fa-solid fa-globe"></i>
        <span>${store.website}</span>
      `;

            storeInfo.appendChild(address);
            storeInfo.appendChild(phone);
            storeInfo.appendChild(website);

            storeLink.appendChild(storeHeader);
            storeLink.appendChild(storeInfo);

            storesList.appendChild(storeLink);
        });

    } catch (e) {
        console.error('Error loading stores:', e);
    }
}

getStores();


async function getPopularProducts() {

    try {
        const favoritesResponse = await fetch('/favorites');
        const favoritesData = await favoritesResponse.json();

        const favoriteProductIds = new Set(
            favoritesData.favorites.map(
                favorite => Number(favorite.productId)
            )
        );

        const cartResponse = await fetch('/cartItems');
        const cartData = await cartResponse.json();

        const cartProductIds = new Set(
            cartData.cartItems.map(
                item => Number(item.productId)
            )
        );

        const response = await fetch('/products');
        const data = await response.json();

        const products =
            document.querySelector('.popular-products-list');

        products.innerHTML = '';


        data.products
            .sort((a, b) => a.id - b.id)
            .forEach(product => {

                const isFavorite =
                    favoriteProductIds.has(Number(product.id));

                const isInCart =
                    cartProductIds.has(Number(product.id));


                products.innerHTML += `

<a
href="/products/product/${product.id}"
class="product-card"
    >

    <div class="product-card-image">

    <img
src="/media/${product.image}"
alt="${product.title}"
    >


    <span
class="favorite-btn ${isFavorite ? 'active' : ''}"
data-product-id="${product.id}"
aria-label="${
                    isFavorite
                        ? 'Remove from favorites'
                        : 'Add to favorites'
                }"
>

<i
class="${
                    isFavorite
                        ? 'fa-solid'
                        : 'fa-regular'
                } fa-heart"
></i>

</span>

</div>


<div class="product-card-info">

    <p class="product-card-brand">
        ${product.description}
    </p>


    <h3 class="product-card-title">
        ${product.title}
    </h3>


    <div class="product-card-bottom">

        <p class="product-card-price">
            AMD ${product.price}
        </p>


        <button
            class="product-card-button ${
                    isInCart ? 'added' : ''
                }"
            type="button"
        >

            <i class="fa-solid ${
                    isInCart
                        ? 'fa-check'
                        : 'fa-cart-shopping'
                }"></i>

        </button>

    </div>

</div>

</a>

`;
            });

    } catch (e) {

        console.error(e);

    }
}


getPopularProducts();

document.addEventListener('click', async (event) => {

    const cartButton = event.target.closest('.product-card-button');

    if (!cartButton) {
        return;
    }

    event.preventDefault();

    event.stopPropagation();

    const productCard = cartButton.closest('.product-card');

    const productId = productCard
        .getAttribute('href')
        .split('/')
        .pop();

    console.log('Product ID:', productId);


    try {
        if (cartButton.classList.contains('added')) {

            const response = await fetch(
                `/cartItems/${productId}`,
                {
                    method: 'DELETE'
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to remove product'
                );
            }

            cartButton.classList.remove('added');

            cartButton.innerHTML = `
<i class="fa-solid fa-cart-shopping"></i>
        `;

            return;
        }

        const response = await fetch('/cartItems', {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                productId: Number(productId)
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || 'Failed to add product'
            );
        }

        cartButton.classList.add('added');

        cartButton.innerHTML = `
    <i class="fa-solid fa-check"></i>
    `;

    } catch (error) {

        console.error(
            'Cart error:',
            error
        );

    }
});

document.addEventListener('click', async (event) => {

    const favoriteButton = event.target.closest('.favorite-btn');

    if (!favoriteButton) {
        return;
    }

    event.preventDefault();
    event.stopPropagation();


    const productId = favoriteButton.dataset.productId;

    const icon = favoriteButton.querySelector('i');

    const isFavorite = favoriteButton.classList.contains('active');


    try {
        let response;

        if (isFavorite) {

            response = await fetch(`/favorites/delete/`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({productId: productId}),
            });

        } else {

            response = await fetch('/favorites/create', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    productId
                })
            });

        }


        const data = await response.json();


        if (!response.ok) {

            console.error(data);

            return;
        }

        if (isFavorite) {

            favoriteButton.classList.remove('active');

            icon.classList.remove('fa-solid');
            icon.classList.add('fa-regular');

            favoriteButton.setAttribute(
                'aria-label',
                'Add to favorites'
            );

        } else {

            favoriteButton.classList.add('active');

            icon.classList.remove('fa-regular');
            icon.classList.add('fa-solid');

            favoriteButton.setAttribute(
                'aria-label',
                'Remove from favorites'
            );

        }


    } catch (e) {

        console.error(e);

    }

});

async function getFooterCategories() {
    try {
        const response = await fetch('/categories/');

        if (!response.ok) {
            throw new Error('Failed to fetch categories');
        }

        const data = await response.json();

        const categories = document.querySelector('.footer-categories');

        categories.innerHTML = '';

        data.categories.forEach(category => {
            categories.innerHTML += `
                <li>
                    <a href="/products/categories/${category.id}">
                        ${category.name}
                    </a>
                </li>
            `;
        });

    } catch (e) {
        console.error('Error loading footer categories:', e);
    }
}

getFooterCategories();

const favoriteIcon = document.getElementById('heart');

console.log(favoriteIcon);

if (favoriteIcon) {
    favoriteIcon.addEventListener('click', (e) => {
        window.location.href = '/favorites/list';
    });
}


const cartButton = document.querySelector('.product-card-button');

if (cartButton) {
    cartButton.addEventListener('click', async (event) => {

        event.stopPropagation();

        if (cartButton.classList.contains('added')) {

            cartButton.classList.remove('added');

            cartButton.innerHTML = `
<i class="fa-solid fa-cart-shopping"></i>
        `;

            return;
        }

        cartButton.classList.add('added');

        cartButton.innerHTML = `
    <i class="fa-solid fa-check"></i>
    `;
    });
}

const chatButton = document.getElementById('headerChatButton');
const chatBadge = document.getElementById('chatNotificationBadge');
const chatDropdown = document.getElementById('chatNotificationDropdown');
const chatList = document.getElementById('chatNotificationList');
const chatUnreadLabel = document.getElementById('chatUnreadLabel');
const chatSubtitle = document.getElementById('chatNotificationSubtitle');
const closeChatNotifications = document.getElementById('closeChatNotifications');

let userChatNotifications = [];
let userUnreadCount = 0;

function escapeChatText(value) {
    const element = document.createElement('span');
    element.textContent = value ?? '';

    return element.innerHTML;
}

function updateChatBadge(count) {
    userUnreadCount = Number(count) || 0;

    if (chatBadge) {
        chatBadge.textContent = userUnreadCount > 99
            ? '99+'
            : String(userUnreadCount);

        chatBadge.classList.toggle('hidden', userUnreadCount === 0);
    }

    if (chatUnreadLabel) {
        chatUnreadLabel.textContent = `${userUnreadCount} unread`;
    }

    if (chatSubtitle) {
        chatSubtitle.textContent = userUnreadCount > 0
            ? `${userUnreadCount} unread message${userUnreadCount === 1 ? '' : 's'}`
            : 'You are all caught up';
    }
}

function renderUserChatNotifications() {

    if (!chatList) return;

    if (!userChatNotifications.length) {
        chatList.innerHTML = `
            <div class="chat-notification-empty">
                <i class="fa-regular fa-comments"></i>
                <strong>No messages yet</strong>
                <span>New chat notifications will appear here.</span>
            </div>
        `;

        return;
    }

    chatList.innerHTML = userChatNotifications.map(notification => `
        <div
            class="chat-notification-item ${notification.isRead ? '' : 'unread'}"
            data-conversation-id="${Number(notification.conversationId)}"
            data-notification-id="${Number(notification.id)}"
            role="button"
            tabindex="0"
        >

            <div class="chat-notification-avatar">
                <i class="fa-solid fa-headset"></i>
            </div>

            <div class="chat-notification-content">
                <strong>${escapeChatText(notification.title)}</strong>

                <p>${escapeChatText(notification.message)}</p>

                <small>
                    ${new Date(notification.createdAt).toLocaleString()}
                </small>
            </div>

            ${notification.isRead ? '' : `
                <span class="chat-notification-unread-dot"></span>
            `}

            <button
                type="button"
                class="chat-notification-delete"
                data-delete-id="${Number(notification.id)}"
                aria-label="Delete notification"
                title="Delete notification"
            >
                <i class="fa-solid fa-xmark"></i>
            </button>

        </div>
    `).join('');
}


async function loadUserChatNotifications() {
    const response2 = await fetch('/users/api/profile');

    const result = await response2.json();

    if (result.userData.role === 'user') {
        try {

            const response = await fetch('/notifications/user', {
                credentials: 'same-origin'
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            userChatNotifications = Array.isArray(data.notifications)
                ? data.notifications
                : [];

            updateChatBadge(data.unreadCount);

            renderUserChatNotifications();

        } catch (error) {

            console.error('Loading user chat notifications failed:', error);

            if (chatList) {
                chatList.innerHTML = `
                <div class="chat-notification-empty">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <strong>Could not load messages</strong>
                    <span>Please try again.</span>
                </div>
            `;
            }
        }
    } else {
        return;
    }
}

async function deleteUserNotification(notificationId, deleteButton) {

    if (!notificationId) return;

    deleteButton.disabled = true;

    try {

        const response = await fetch(
            `/notifications/user/${notificationId}`,
            {
                method: 'DELETE',
                credentials: 'same-origin'
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Delete failed');
        }

        userChatNotifications = userChatNotifications.filter(
            notification =>
                String(notification.id) !== String(notificationId)
        );

        updateChatBadge(data.unreadCount);

        renderUserChatNotifications();

    } catch (error) {

        console.error('Delete notification error:', error);

        alert('Could not delete the notification. Please try again.');

        deleteButton.disabled = false;
    }
}

function openNotificationChat(event) {

    const item = event.target.closest('.chat-notification-item');

    if (!item) return;

    const conversationId = item.dataset.conversationId;

    if (!conversationId) {
        console.error('Conversation ID not found');
        return;
    }

    window.location.href =
        `/socket-test?conversationId=${encodeURIComponent(conversationId)}`;
}

if (chatList) {

    chatList.addEventListener('click', async event => {

        const deleteButton = event.target.closest(
            '.chat-notification-delete'
        );

        if (deleteButton) {

            event.preventDefault();
            event.stopPropagation();

            const notificationId = deleteButton.dataset.deleteId;

            await deleteUserNotification(
                notificationId,
                deleteButton
            );

            return;
        }

        openNotificationChat(event);
    });


    chatList.addEventListener('keydown', event => {

        if (event.key !== 'Enter' && event.key !== ' ') return;

        const item = event.target.closest('.chat-notification-item');

        if (!item) return;

        if (event.target.closest('.chat-notification-delete')) return;

        event.preventDefault();

        openNotificationChat(event);
    });

}

if (chatButton && chatDropdown) {

    chatButton.addEventListener('click', async event => {

        event.preventDefault();
        event.stopPropagation();

        const isOpening = chatDropdown.classList.contains('hidden');

        chatDropdown.classList.toggle('hidden');

        if (isOpening) {
            await loadUserChatNotifications();
        }
    });

}


if (closeChatNotifications && chatDropdown) {

    closeChatNotifications.addEventListener('click', event => {

        event.stopPropagation();

        chatDropdown.classList.add('hidden');
    });

}


document.addEventListener('click', event => {

    if (!event.target.closest('.header-chat')) {

        chatDropdown?.classList.add('hidden');
    }

});

async function getConversationId() {

    try {

        const response = await fetch('/conversations/id', {
            credentials: 'same-origin'
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        return data.conversationId;

    } catch (error) {

        console.error('Getting conversation ID failed:', error);

        return null;
    }
}

const openChatButton = document.querySelector(
    '.chat-notification-footer'
);

if (openChatButton) {

    openChatButton.addEventListener('click', async event => {

        event.preventDefault();

        const conversationId = await getConversationId();

        if (!conversationId) {

            console.error('Conversation ID not found');

            return;
        }

        window.location.href =
            `/socket-test?conversationId=${encodeURIComponent(conversationId)}`;

    });

}


if (typeof io === 'function') {

    const userNotificationSocket = io();

    userNotificationSocket.on('connect', () => {

        console.log(
            'User notifications socket connected:',
            userNotificationSocket.id
        );

        loadUserChatNotifications();
    });


    userNotificationSocket.on('chat:user-notification', notification => {

        console.log('New user chat notification:', notification);

        loadUserChatNotifications();
    });


    userNotificationSocket.on('connect_error', error => {

        console.error(
            'Socket connection error:',
            error.message
        );

    });

}



