const productId = window.location.pathname.split('/').pop();

async function getProducts() {
    try {
        const response = await fetch(`/products/${productId}`);

        const data = await response.json();

        const responseTwo = await fetch(`/categories/${data.product.categoryId}`);

        const dataTwo = await responseTwo.json();

        const productName = document.getElementById('productName');
        const categoryName = document.getElementById('category');
        const image = document.getElementById('mainProductImage');
        const phoneOne = document.getElementById('phone1');
        const product = document.getElementById('product');
        const display = document.getElementById('display');
        const processor = document.getElementById('processor');
        const ram = document.getElementById('ram');
        const storage = document.getElementById('storage');
        const camera = document.getElementById('camera');
        const battery = document.getElementById('battery');
        const weight = document.getElementById('weight');
        const os = document.getElementById('os');
        const color = document.getElementById('color');
        const description = document.getElementById('description');

        productName.textContent = data.product.title;
        categoryName.textContent = dataTwo.category.name;
        categoryName.href = `/products/categories/${dataTwo.category.id}`;
        image.src = `/media/${data.product.image}`;
        phoneOne.src = `/media/${data.product.image}`;
        product.textContent = data.product.title;

        const responseThree = await fetch(`/product-images/${data.product.id}`);

        const dataThree = await responseThree.json();

        const photos = document.querySelectorAll('.photos');

        dataThree.images.forEach((item, index) => {
            if (photos[index]) {
                photos[index].src = `/media/${item.image}`;
            }
        });

        const responseFour = await fetch(`/specifications/${data.product.id}`);

        const dataFour = await responseFour.json();

        display.textContent = dataFour.specifications.display;
        processor.textContent = dataFour.specifications.processor;
        ram.textContent = dataFour.specifications.ram;
        storage.textContent = dataFour.specifications.storage;
        camera.textContent = dataFour.specifications.camera;
        battery.textContent = dataFour.specifications.battery;
        weight.textContent = dataFour.specifications.weight;
        os.textContent = dataFour.specifications.os;
        color.textContent = dataFour.specifications.color;

        const storesRow = document.querySelector('.store-row');

        try {
            const response = await fetch(`/product-stores/${data.product.id}`);

            if (!response.ok) {
                throw new Error('Failed to fetch product stores');
            }

            const dataFive = await response.json();

            const productStores = dataFive.productStores || [];

            storesRow.innerHTML = '';

            for (const productStore of productStores) {

                const storeId = productStore.storeId;

                const storeResponse = await fetch(`/stores/${storeId}`);

                if (!storeResponse.ok) {
                    throw new Error(`Failed to fetch store ${storeId}`);
                }

                const storeData = await storeResponse.json();

                const store = storeData.store || storeData;

                storesRow.innerHTML += `

            <div class="store-info">

                <div class="store-logo">
                    <img
                        src="${
                    store.logo
                        ? `/media/${store.logo}`
                        : '/image/default-store.png'
                }"
                        alt="${store.name || 'Store'}"
                        class="store-logo-image"
                    >
                </div>

                <span class="store-name">
                    ${store.name || 'Unknown store'}
                </span>

                <span class="stock ${
                    Number(productStore.stock) > 0
                        ? 'available'
                        : 'unavailable'
                }">
                    ${
                    Number(productStore.stock) > 0
                        ? `${productStore.stock} in stock`
                        : 'Out of stock'
                }
                </span>

            </div>

            <div class="store-price">
                AMD ${Number(productStore.productPrice || 0).toLocaleString('en-US')}
            </div>

            <a
                href="${productStore.url || '#'}"
                class="store-button"
                ${productStore.url ? 'target="_blank"' : ''}
            >
                Go to Store
            </a>

        `;
            }

        } catch (error) {
            console.error('Error loading stores:', error);
        }

        const responseSeven = await fetch(`/products/${data.product.id}`);

        const dataSeven = await responseSeven.json();

        description.textContent = dataSeven.product.description;
    } catch (e) {
        console.error(e);
    }
}

getProducts();

const mainImage = document.querySelector('#mainProductImage');
const thumbnails = document.querySelectorAll('.thumbnail');

thumbnails.forEach(thumbnail => {

    thumbnail.addEventListener('click', () => {

        const image = thumbnail.querySelector('img');

        if (!image || !image.src) {
            return;
        }

        mainImage.src = image.src;
        mainImage.alt = image.alt;

        thumbnails.forEach(item => {
            item.classList.remove('active');
        });

        thumbnail.classList.add('active');
    });

});

document.addEventListener('click', async (event) => {

    const button = event.target.closest('.product-favorite');

    if (!button) {
        return;
    }

    event.preventDefault();
    event.stopPropagation();

    const icon = button.querySelector('i');

    if (!productId) {
        console.error('Product ID not found');
        return;
    }

    const isFavorite = button.classList.contains('active');

    try {

        if (!isFavorite) {

            const response = await fetch('/favorites/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    productId: Number(productId)
                })
            });

            if (!response.ok) {
                throw new Error('Failed to add favorite');
            }

            button.classList.add('active');

            icon.classList.remove('fa-regular');
            icon.classList.add('fa-solid');

            button.setAttribute('aria-label', 'Remove from favorites');

        } else {

            const response = await fetch('/favorites/delete/', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    productId: Number(productId)
                })
            });

            if (!response.ok) {
                throw new Error('Failed to remove favorite');
            }

            button.classList.remove('active');

            icon.classList.remove('fa-solid');
            icon.classList.add('fa-regular');

            button.setAttribute('aria-label', 'Add to favorites');
        }

    } catch (error) {
        console.error('Favorite error:', error);
    }

});

async function loadFavorite() {
    try {
        const button = document.querySelector('.product-favorite');

        if (!button) {
            return;
        }

        const response = await fetch('/favorites');

        if (!response.ok) {
            throw new Error('Failed to fetch favorites');
        }

        const data = await response.json();

        const favorites = data.favorites || [];

        const isFavorite = favorites.some(favorite => {
            return Number(favorite.productId) === Number(productId);
        });

        const icon = button.querySelector('i');

        if (isFavorite) {
            button.classList.add('active');

            icon.classList.remove('fa-regular');
            icon.classList.add('fa-solid');

            button.setAttribute('aria-label', 'Remove from favorites');
        } else {
            button.classList.remove('active');

            icon.classList.remove('fa-solid');
            icon.classList.add('fa-regular');

            button.setAttribute('aria-label', 'Add to favorites');
        }

    } catch (error) {
        console.error('Error loading favorite:', error);
    }
}

loadFavorite();

const shopBtn = document.querySelector('.shop');

function setAddedState() {

    shopBtn.classList.add('added');

    shopBtn.innerHTML = `
<span class="shop-icon">
    <i class="fa-solid fa-check"></i>
</span>

<span class="shop-text">Added to cart</span>
    `;
}

function setDefaultState() {

    shopBtn.classList.remove('added');

    shopBtn.innerHTML = `
<span class="shop-icon">
    <i class="fa-solid fa-cart-shopping"></i>
</span>

<span class="shop-text">Add to cart</span>
    `;
}

async function checkCart() {

    try {

        const response = await fetch(
            `/cartItems/check/${productId}`
        );

        if (!response.ok) {
            throw new Error('Failed to check cart');
        }

        const data = await response.json();

        if (data.added) {
            setAddedState();
        } else {
            setDefaultState();
        }

    } catch (error) {

        console.error(
            'Error checking cart:',
            error
        );

    }
}

shopBtn.addEventListener('click', async () => {

    try {
        if (shopBtn.classList.contains('added')) {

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

            setDefaultState();

            return;
        }

        const response = await fetch('/cartItems', {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                productId: productId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || 'Failed to add product to cart'
            );
        }

        setAddedState();

    } catch (error) {

        console.error(
            'Cart error:',
            error
        );

    }
});

checkCart();