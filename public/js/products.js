const categoryId = Number(window.location.pathname.split('/').pop());

async function loadProducts() {
    try {
        const response = await fetch(`/products/category/${categoryId}`);

        const data = await response.json();

        const span = document.getElementById('category');
        span.textContent = data.categoryName;

        const span2 = document.getElementById('category2');
        span2.textContent = data.categoryName;

        const count = document.querySelector('.products-count');
        count.textContent = `${data.pagination.total} products`;
    } catch (e) {
        console.error(e);
    }
}

loadProducts();


async function getStores() {
    try {
        const response = await fetch('/stores');

        if (!response.ok) {
            throw new Error('Failed to fetch stores');
        }

        const data = await response.json();

        const filterOptions = document.querySelector('.filter-options');

        const stores = data.stores.map(item => {
            return `
                <label class="filter-checkbox">
                    <input
                        type="checkbox"
                        value="${item.id}"
                    >

                    <span class="custom-checkbox"></span>

                    <span>${item.name}</span>
                </label>
            `;
        }).join('');

        filterOptions.innerHTML = stores;

        filterOptions.addEventListener('change', async (event) => {

            if (!event.target.matches('input[type="checkbox"]')) {
                return;
            }

            const storeId = Number(event.target.value);

            console.log('Selected store:', storeId);

            if (!event.target.checked) {
                selectedStoreId = null;

                await renderProducts(allProducts);

                return;
            }

            selectedStoreId = storeId;

            try {
                const response = await fetch('/product-stores/byFilter', {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({
                        storeId: storeId
                    })
                });

                if (!response.ok) {
                    throw new Error('Failed to filter products by store');
                }

                const data = await response.json();

                console.log('Store filter response:', data);

                const productIds = (data.products || []).map(item => {
                    return Number(item.productId);
                });

                console.log('Product IDs from store:', productIds);

                const filteredProducts = allProducts.filter(product => {
                    return productIds.includes(Number(product.id));
                });

                console.log('Filtered products:', filteredProducts);

                await renderProducts(filteredProducts);

            } catch (error) {
                console.error('Error filtering products by store:', error);
            }
        });

    } catch (error) {
        console.error('Error loading stores:', error);
    }
}

getStores();

async function getBrands() {
    try {
        const response = await fetch('/brands');
        const data = await response.json();

        const brandsFilterOptions = document.getElementById('brand-filter-options');

        const brands = data.brands.map((item) => {
            return `
                <label class="filter-checkbox">
                    <input type="checkbox" value="${item.id}">
                    <span class="custom-checkbox"></span>
                    <span>${item.name}</span>
                </label>
            `;
        }).join('');

        brandsFilterOptions.innerHTML = brands;


        brandsFilterOptions.addEventListener('change', async (event) => {
            if (!event.target.matches('input[type="checkbox"]')) {
                return;
            }

            const brandId = event.target.value;

            try {
                const response = await fetch('/products/byFilter', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        brandId: brandId
                    })
                });

                if (!response.ok) {
                    throw new Error('Failed to filter products');
                }

                const data = await response.json();

                const productIds = data.products.map((item) => {
                    return item.id;
                });

                if (!event.target.checked) {
                    await renderProducts(allProducts);
                    return;
                }

                const filteredProducts = allProducts.filter(product => productIds.includes(Number(product.id)));

                await renderProducts(filteredProducts);


            } catch (error) {
                console.error('Error filtering products:', error);
            }
        });

    } catch (e) {
        console.error(e);
    }
}

getBrands();

const rangeWrapper = document.querySelector('.range-wrapper');
const rangeActive = document.querySelector('.range-active');

const leftPoint = document.querySelector('.range-point.left');
const rightPoint = document.querySelector('.range-point.right');

const priceValues = document.querySelectorAll('.price-values span');

let selectedStoreId = null;

const MIN_PRICE = 0;
const MAX_PRICE = 1000000;

let minPrice = MIN_PRICE;
let maxPrice = MAX_PRICE;

let activePoint = null;


function updateRange() {

    const leftPercent =
        ((minPrice - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100;

    const rightPercent =
        ((maxPrice - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100;


    leftPoint.style.left = `${leftPercent}%`;

    rightPoint.style.left = `${rightPercent}%`;


    rangeActive.style.left = `${leftPercent}%`;

    rangeActive.style.width =
        `${rightPercent - leftPercent}%`;


    priceValues[0].textContent =
        minPrice.toLocaleString('en-US');


    priceValues[1].textContent =
        maxPrice === MAX_PRICE
            ? '1,000,000+'
            : maxPrice.toLocaleString('en-US');
}


function movePoint(event) {

    if (!activePoint) {
        return;
    }


    const rect =
        rangeWrapper.getBoundingClientRect();


    let position =
        event.clientX - rect.left;


    position =
        Math.max(
            0,
            Math.min(position, rect.width)
        );


    let percent =
        position / rect.width;


    let price =
        Math.round(
            MIN_PRICE +
            percent * (MAX_PRICE - MIN_PRICE)
        );

    price =
        Math.round(price / 1000) * 1000;


    if (activePoint === leftPoint) {

        minPrice =
            Math.min(price, maxPrice);

    }


    if (activePoint === rightPoint) {

        maxPrice =
            Math.max(price, minPrice);

    }


    updateRange();
}


leftPoint.addEventListener('mousedown', () => {

    activePoint = leftPoint;

});


rightPoint.addEventListener('mousedown', () => {

    activePoint = rightPoint;

});


document.addEventListener('mousemove', movePoint);


document.addEventListener('mouseup', async () => {

    if (!activePoint) {
        return;
    }

    activePoint = null;

    await applyFilters();

});


updateRange();

async function applyFilters() {

    let filteredProducts = [...allProducts];

    if (selectedStoreId !== null) {

        try {
            const response = await fetch('/product-stores/byFilter', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    storeId: selectedStoreId
                })
            });

            if (!response.ok) {
                throw new Error('Failed to filter by store');
            }

            const data = await response.json();

            const productIds = data.products || data;

            filteredProducts = filteredProducts.filter(product =>
                productIds.includes(Number(product.id))
            );

        } catch (error) {
            console.error('Error filtering by store:', error);
            return;
        }
    }

    filteredProducts = filteredProducts.filter(product => {

        const price = Number(product.price);

        return price >= minPrice && price <= maxPrice;

    });

    console.log('Filtered products:', filteredProducts);

    await renderProducts(filteredProducts);
}

const productsList = document.querySelector('.products-list');
let allProducts = [];
let currentProducts = [];

let currentProductPage = 1;

const PRODUCTS_PER_PAGE = 4;

async function getProducts() {
    try {
        const response = await fetch(`/products/category/${categoryId}`);

        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }

        const data = await response.json();

        const products = data.rows || data;

        allProducts = products;
        currentProducts = products;

        currentProductPage = 1;

        await getFavorites();

        await renderProductsPage();

    } catch (error) {
        console.error('Error loading products:', error);
    }
}

async function renderProductsPage() {

    const startIndex =
        (currentProductPage - 1) * PRODUCTS_PER_PAGE;

    const endIndex =
        startIndex + PRODUCTS_PER_PAGE;

    const productsForPage =
        currentProducts.slice(startIndex, endIndex);

    await renderProducts(productsForPage);

    renderProductsPagination(currentProducts.length);
}

function renderProductsPagination(totalProducts) {

    const pagination =
        document.querySelector('.products-pagination');

    const totalPages =
        Math.ceil(totalProducts / PRODUCTS_PER_PAGE);

    pagination.innerHTML = '';

    if (totalPages <= 1) {
        return;
    }

    const prevButton = document.createElement('button');

    prevButton.className = 'pagination-button';
    prevButton.textContent = '‹';

    if (currentProductPage === 1) {
        prevButton.disabled = true;
    }

    prevButton.addEventListener('click', async () => {

        if (currentProductPage > 1) {

            currentProductPage--;

            await renderProductsPage();
        }
    });

    pagination.appendChild(prevButton);

    for (let page = 1; page <= totalPages; page++) {

        const shouldShow =
            page <= 3 ||
            page === totalPages ||
            Math.abs(page - currentProductPage) <= 1;


        if (shouldShow) {

            const button =
                document.createElement('button');

            button.className = 'pagination-button';

            button.textContent = page;

            if (page === currentProductPage) {
                button.classList.add('active');
            }

            button.addEventListener('click', async () => {

                currentProductPage = page;

                await renderProductsPage();
            });

            pagination.appendChild(button);
        }

        if (
            page === 3 &&
            currentProductPage < totalPages - 2
        ) {

            const dots =
                document.createElement('span');

            dots.className = 'pagination-dots';

            dots.textContent = '...';

            pagination.appendChild(dots);
        }
    }

    const nextButton =
        document.createElement('button');

    nextButton.className = 'pagination-button';

    nextButton.textContent = '›';

    if (currentProductPage === totalPages) {
        nextButton.disabled = true;
    }

    nextButton.addEventListener('click', async () => {

        if (currentProductPage < totalPages) {

            currentProductPage++;

            await renderProductsPage();
        }
    });

    pagination.appendChild(nextButton);
}

async function renderProducts(products) {
    await getComparisons();

    if (!products || !products.length) {
        productsList.innerHTML = ` <div class="products-empty"> <i class="fa-solid fa-box-open"></i> <h3>No products found</h3> <p> There are no products in this category. </p> </div> `;
        return;
    }
    try {
        const productsWithSpecifications = await Promise.all(products.map(async product => {
            const specifications = await renderSpecifications(product);
            return {...product, specifications};
        }));
        productsList.innerHTML = productsWithSpecifications.map(product => {
            const image = product.image ? product.image.startsWith('http') ? product.image : `/media/${product.image}` : '/image/default-product.png';
            const isFavorite = isProductFavorite(product.id);
            return `<a href="/products/product/${product.id}"> <article class="category-product-card" data-product-id="${product.id}" > <button class="favorite-btn product-favorite ${isFavorite ? 'active' : ''}" type="button" data-product-id="${product.id}" aria-label="${isFavorite ? 'Remove from favorites' : 'Add to favorites'}" > <i class="${isFavorite ? 'fa-solid' : 'fa-regular'} fa-heart"></i> </button> <div class="product-image"> <img src="${image}" alt="${product.title || 'Product'}" onerror="this.src='/image/default-product.png'" > </div> <div class="product-info"> <h2> ${product.title || 'Unknown product'} </h2> <p class="product-description"> ${product.description || ''} </p> <div class="product-specs"> ${product.specifications} </div> </div> <div class="product-price"> <strong> ${formatPrice(product.price)} </strong> <button
    class="compare-button"
    type="button"
    data-product-id="${product.id}"
    onclick="addComparison(event)"
    style="${comparisonProducts.includes(product.id) ? 'background: green;' : ''}"
>
    ${comparisonProducts.includes(product.id)
                ? '✓ Added to Comparison'
                : 'Compare Prices'}
</button> </div> </article></a> `;

        }).join('');
        addProductEvents();
    } catch (error) {
        console.error('Error rendering products:', error);
    }
}

async function addComparison(event) {
    event.preventDefault();
    event.stopPropagation();

    const compareBtn = event.currentTarget;
    const productId = compareBtn.dataset.productId;

    console.log('Product ID:', productId);

    try {
        const response = await fetch('/comparison', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                productId: Number(productId)
            })
        });

        const data = await response.json();

        console.log(data);

        compareBtn.textContent = '✓ Added to Comparison';
        compareBtn.style.background = 'green';

    } catch (error) {
        console.error('Comparison error:', error);
    }
}

let comparisonProducts = [];

async function getComparisons() {
    try {
        const response = await fetch('/comparison');

        const data = await response.json();

        comparisonProducts = data.comparison.map(item => item.productId);

        console.log('Comparison products:', comparisonProducts);

    } catch (error) {
        console.error('Error loading comparisons:', error);
    }
}

async function renderSpecifications(product) {
    try {
        const response = await fetch(`/specifications/${product.id}`);
        if (!response.ok) {
            throw new Error('Failed to fetch specifications');
        }
        const data = await response.json();
        const specification = data.specifications;
        if (!specification) {
            return '';
        }
        const specifications = [specification.display, specification.processor, specification.ram, specification.storage, specification.camera, specification.battery, specification.weight, specification.os, specification.color];
        return specifications.filter(Boolean).slice(0, 4).map(item => ` <span>${item}</span> `).join('');
    } catch (error) {
        console.error(`Error loading specifications for product ${product.id}:`, error);
        return '';
    }
}

function formatPrice(price) {

    if (!price) {
        return 'Price not available';
    }

    return `AMD ${Number(price).toLocaleString('en-US')}`;
}


function addProductEvents() {

    const favoriteButtons = document.querySelectorAll('.product-favorite');

    const compareButtons = document.querySelectorAll('.compare-button');


    favoriteButtons.forEach(button => {

        button.addEventListener('click', event => {

            event.stopPropagation();

            const productId = button.dataset.productId;

            toggleFavorite(button, productId);
        });

    });


    compareButtons.forEach(button => {

        button.addEventListener('click', event => {

            event.stopPropagation();

            const productId = button.dataset.productId;

            openComparePrices(productId);
        });

    });

}


const favoriteIds = new Set();

async function getFavorites() {
    try {
        const response = await fetch('/favorites');
        const data = await response.json();
        if (!response.ok) {
            console.error(data);
            return;
        }
        favoriteIds.clear();
        data.favorites.forEach((favorite) => {
            favoriteIds.add(String(favorite.productId));
        });
        console.log('Favorite products:', favoriteIds);
    } catch (error) {
        console.error('Error loading favorites:', error);
    }
}

async function toggleFavorite(button, productId) {
    const icon = button.querySelector('i');
    const id = String(productId);
    const isFavorite = button.classList.contains('active');
    try {
        let response;
        if (isFavorite) {
            response = await fetch('/favorites/delete', {
                method: 'DELETE',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({productId: productId})
            });
        } else {
            response = await fetch('/favorites/create', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({productId: productId})
            });
        }
        const data = await response.json();
        if (!response.ok) {
            console.error(data);
            return;
        }
        if (isFavorite) {
            button.classList.remove('active');
            icon.classList.remove('fa-solid');
            icon.classList.add('fa-regular');
            button.setAttribute('aria-label', 'Add to favorites');
            favoriteIds.delete(id);
        } else {
            button.classList.add('active');
            icon.classList.remove('fa-regular');
            icon.classList.add('fa-solid');
            button.setAttribute('aria-label', 'Remove from favorites');
            favoriteIds.add(id);
        }
        console.log(`Product ${productId} favorite:`, !isFavorite);
    } catch (error) {
        console.error('Favorite error:', error);
    }
}

document.addEventListener('click', (event) => {
    const favoriteButton = event.target.closest('.favorite-btn');
    if (!favoriteButton) {
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    const productId = favoriteButton.dataset.productId;
    toggleFavorite(favoriteButton, productId);
});

function isProductFavorite(productId) {
    return favoriteIds.has(String(productId));
}

function openComparePrices(productId) {

    console.log('Compare prices for product:', productId);
}


getProducts();

const storageOptions = document.querySelector('.filter-section-storage .filter-options-storage');

console.log(storageOptions);

storageOptions.addEventListener('change', async (event) => {

    if (!event.target.matches('input[type="checkbox"]')) {
        return;
    }

    const storage = event.target.value;

    console.log('Storage:', storage);

    if (!event.target.checked) {

        await renderProducts(allProducts);

        return;
    }

    try {

        const response = await fetch('/specifications/byFilter', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                storage: storage
            })

        });

        if (!response.ok) {
            throw new Error('Failed to filter products by storage');
        }

        const data = await response.json();

        console.log('Response:', data);

        const productIds = data.products.map(item =>
            Number(item.productId)
        );

        console.log('Product IDs:', productIds);

        const filteredProducts = allProducts.filter(product =>
            productIds.includes(Number(product.id))
        );


        console.log('Filtered products:', filteredProducts);

        await renderProducts(filteredProducts);

    } catch (error) {

        console.error(
            'Error filtering products by storage:',
            error
        );

    }

});


const ramOptions = document.querySelector('.filter-section-ram .filter-options-ram');

ramOptions.addEventListener('change', async (event) => {

    if (!event.target.matches('input[type="checkbox"]')) {
        return;
    }

    const ram = event.target.value;

    console.log('Ram:', ram);

    if (!event.target.checked) {

        await renderProducts(allProducts);

        return;
    }

    try {

        const response = await fetch('/specifications/ramFilter', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                ram: ram
            })

        });

        if (!response.ok) {
            throw new Error('Failed to filter products by storage');
        }

        const data = await response.json();

        console.log('Response:', data);

        const productIds = data.products.map(item =>
            Number(item.productId)
        );

        console.log('Product IDs:', productIds);

        const filteredProducts = allProducts.filter(product =>
            productIds.includes(Number(product.id))
        );


        console.log('Filtered products:', filteredProducts);

        await renderProducts(filteredProducts);

    } catch (error) {

        console.error(
            'Error filtering products by storage:',
            error
        );

    }

});

const sortProducts = document.getElementById('sortProducts');

sortProducts.addEventListener('change', async () => {
    const sortValue = sortProducts.value;

    let sortedProducts = [...allProducts];

    switch (sortValue) {
        case 'popular':
            sortedProducts.sort((a, b) => Number(b.id) - Number(a.id));
            break;

        case 'newest':
            sortedProducts.sort((a, b) => Number(b.id) - Number(a.id));
            break;

        case 'price-low':
            sortedProducts.sort((a, b) => {
                return Number(a.price) - Number(b.price);
            });
            break;

        case 'price-high':
            sortedProducts.sort((a, b) => {
                return Number(b.price) - Number(a.price);
            });
            break;

        case 'name':
            sortedProducts.sort((a, b) => {
                return (a.title || '').localeCompare(
                    b.title || '',
                    'en',
                    {sensitivity: 'base'}
                );
            });
            break;
    }

    currentProducts = sortedProducts;
    currentProductPage = 1;

    await renderProductsPage();
});

const searchInput = document.querySelector('#searchInput');
const searchBtn = document.querySelector('#searchBtn');

async function searchProducts() {
    const query = searchInput.value.trim();

    if (!query) {
        return;
    }

    try {
        const response = await fetch(
            `/products/search?q=${encodeURIComponent(query)}&categoryId=${categoryId}`
        );

        if (!response.ok) {
            throw new Error('Search request failed');
        }

        const { products } = await response.json();

        await renderProducts(products);

    } catch (error) {
        console.error(error);
    }
}

searchBtn.addEventListener('click', searchProducts);

searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        searchProducts();
    }
});