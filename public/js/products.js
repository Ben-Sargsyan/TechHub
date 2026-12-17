const categoryId = Number(window.location.pathname.split('/').pop());

const productsList = document.querySelector('.products-list');
const pagination = document.querySelector('.products-pagination');

let allProducts = [];
let currentProducts = [];

let currentProductPage = 1;

const PRODUCTS_PER_PAGE = 4;

let selectedStoreId = null;
let selectedBrandId = null;
let selectedStorage = null;
let selectedRam = null;

let searchResultProducts = null;

const favoriteIds = new Set();

let comparisonProducts = [];

const MIN_PRICE = 0;
const MAX_PRICE = 1000000;

let minPrice = MIN_PRICE;
let maxPrice = MAX_PRICE;

let activePoint = null;

let currentSort = 'default';

async function loadProducts() {
    try {
        const response = await fetch(`/products/category/${categoryId}`);

        if (!response.ok) {
            throw new Error('Failed to load category');
        }

        const data = await response.json();

        const span = document.getElementById('category');
        const span2 = document.getElementById('category2');
        const count = document.querySelector('.products-count');

        if (span) span.textContent = data.categoryName;
        if (span2) span2.textContent = data.categoryName;

        if (count) {
            count.textContent = `${data.pagination.total} products`;
        }

    } catch (error) {
        console.error('Error loading category:', error);
    }
}

loadProducts();

async function getProducts() {
    try {
        const response = await fetch(`/products/category/${categoryId}`);

        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }

        const data = await response.json();

        allProducts = data.rows || data;
        currentProducts = [...allProducts];

        currentProductPage = 1;

        await getFavorites();
        await getComparisons();

        await renderProductsPage();

    } catch (error) {
        console.error('Error loading products:', error);
    }
}

function normalizeProductIds(products) {
    return (products || []).map(item => {
        if (typeof item === 'object' && item !== null) {
            return Number(item.productId ?? item.id);
        }

        return Number(item);
    }).filter(Number.isFinite);
}

async function getFilteredProductIds(url, body) {
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        throw new Error(`Filter request failed: ${url}`);
    }

    const data = await response.json();

    return normalizeProductIds(data.products || data);
}


async function applyFilters() {
    try {
        let filteredProducts = [
            ...(searchResultProducts ?? allProducts)
        ];

        if (selectedStoreId !== null) {
            const productIds = await getFilteredProductIds(
                '/product-stores/byFilter',
                { storeId: selectedStoreId }
            );

            filteredProducts = filteredProducts.filter(product =>
                productIds.includes(Number(product.id))
            );
        }

        if (selectedBrandId !== null) {
            const productIds = await getFilteredProductIds(
                '/products/byFilter',
                { brandId: selectedBrandId }
            );

            filteredProducts = filteredProducts.filter(product =>
                productIds.includes(Number(product.id))
            );
        }

        if (selectedStorage !== null) {
            const productIds = await getFilteredProductIds(
                '/specifications/byFilter',
                { storage: selectedStorage }
            );

            filteredProducts = filteredProducts.filter(product =>
                productIds.includes(Number(product.id))
            );
        }

        if (selectedRam !== null) {
            const productIds = await getFilteredProductIds(
                '/specifications/ramFilter',
                { ram: selectedRam }
            );

            filteredProducts = filteredProducts.filter(product =>
                productIds.includes(Number(product.id))
            );
        }

        filteredProducts = filteredProducts.filter(product => {
            const price = Number(product.price);

            return Number.isFinite(price) &&
                price >= minPrice &&
                price <= maxPrice;
        });

        filteredProducts = sortProductsArray(filteredProducts);

        await updateCurrentProducts(filteredProducts);

        console.log('Filtered products:', filteredProducts);

    } catch (error) {
        console.error('Error applying filters:', error);
    }
}

async function updateCurrentProducts(products) {
    currentProducts = Array.isArray(products)
        ? [...products]
        : [];

    currentProductPage = 1;

    await renderProductsPage();
}

function sortProductsArray(products) {
    const sortedProducts = [...products];

    switch (currentSort) {
        case 'popular':
            sortedProducts.sort((a, b) =>
                Number(b.id) - Number(a.id)
            );
            break;

        case 'newest':
            sortedProducts.sort((a, b) =>
                Number(b.id) - Number(a.id)
            );
            break;

        case 'price-low':
            sortedProducts.sort((a, b) =>
                Number(a.price) - Number(b.price)
            );
            break;

        case 'price-high':
            sortedProducts.sort((a, b) =>
                Number(b.price) - Number(a.price)
            );
            break;

        case 'name':
            sortedProducts.sort((a, b) =>
                (a.title || '').localeCompare(
                    b.title || '',
                    'en',
                    { sensitivity: 'base' }
                )
            );
            break;
    }

    return sortedProducts;
}

async function renderProductsPage() {
    const totalProducts = currentProducts.length;

    const totalPages = Math.ceil(
        totalProducts / PRODUCTS_PER_PAGE
    );

    currentProductPage = Math.max(
        1,
        Math.min(currentProductPage, totalPages || 1)
    );

    const startIndex =
        (currentProductPage - 1) * PRODUCTS_PER_PAGE;

    const endIndex =
        startIndex + PRODUCTS_PER_PAGE;

    const productsForPage = currentProducts.slice(
        startIndex,
        endIndex
    );

    await renderProducts(productsForPage);

    renderProductsPagination(totalProducts);
}


function renderProductsPagination(totalProducts) {
    if (!pagination) return;

    const totalPages = Math.ceil(
        totalProducts / PRODUCTS_PER_PAGE
    );

    pagination.innerHTML = '';

    if (totalPages <= 1) {
        pagination.hidden = true;
        pagination.style.display = 'none';
        return;
    }

    pagination.hidden = false;
    pagination.style.display = '';

    function createButton(text, page, options = {}) {
        const button = document.createElement('button');

        button.type = 'button';
        button.className = 'pagination-button';
        button.textContent = text;

        if (options.active) {
            button.classList.add('active');
            button.setAttribute('aria-current', 'page');
        }

        if (options.disabled) {
            button.disabled = true;
        }

        button.addEventListener('click', async () => {
            if (button.disabled || page === currentProductPage) {
                return;
            }

            currentProductPage = page;

            await renderProductsPage();
        });

        pagination.appendChild(button);
    }

    createButton('‹', currentProductPage - 1, {
        disabled: currentProductPage === 1
    });

    const pages = new Set();

    pages.add(1);
    pages.add(totalPages);

    for (
        let page = Math.max(1, currentProductPage - 1);
        page <= Math.min(totalPages, currentProductPage + 1);
        page++
    ) {
        pages.add(page);
    }

    const visiblePages = [...pages].sort((a, b) => a - b);

    let previousPage = 0;

    visiblePages.forEach(page => {
        if (previousPage && page - previousPage > 1) {
            const dots = document.createElement('span');

            dots.className = 'pagination-dots';
            dots.textContent = '...';

            pagination.appendChild(dots);
        }

        createButton(String(page), page, {
            active: page === currentProductPage
        });

        previousPage = page;
    });

    // NEXT
    createButton('›', currentProductPage + 1, {
        disabled: currentProductPage === totalPages
    });
}

async function renderProducts(products) {
    if (!productsList) return;

    if (!products || !products.length) {
        productsList.innerHTML = `
            <div class="products-empty">
                <i class="fa-solid fa-box-open"></i>
                <h3>No products found</h3>
                <p>There are no products in this category.</p>
            </div>
        `;

        return;
    }

    try {
        const productsWithSpecifications = await Promise.all(
            products.map(async product => {
                const specifications = await renderSpecifications(product);

                return {
                    ...product,
                    specifications
                };
            })
        );

        productsList.innerHTML = productsWithSpecifications.map(product => {
            const image = product.image
                ? product.image.startsWith('http')
                    ? product.image
                    : `/media/${product.image}`
                : '/image/default-product.png';

            const isFavorite = isProductFavorite(product.id);

            const isCompared = comparisonProducts.some(
                id => Number(id) === Number(product.id)
            );

            return `
                <a href="/products/product/${product.id}">
                    <article
                        class="category-product-card"
                        data-product-id="${product.id}"
                    >

                        <button
                            class="favorite-btn product-favorite ${isFavorite ? 'active' : ''}"
                            type="button"
                            data-product-id="${product.id}"
                            aria-label="${isFavorite ? 'Remove from favorites' : 'Add to favorites'}"
                        >
                            <i class="${isFavorite ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                        </button>

                        <div class="product-image">
                            <img
                                src="${image}"
                                alt="${product.title || 'Product'}"
                                onerror="this.src='/image/default-product.png'"
                            >
                        </div>

                        <div class="product-info">
                            <h2>${product.title || 'Unknown product'}</h2>

                            <p class="product-description">
                                ${product.description || ''}
                            </p>

                            <div class="product-specs">
                                ${product.specifications}
                            </div>
                        </div>

                        <div class="product-price">
                            <strong>
                                ${formatPrice(product.price)}
                            </strong>

                            <button
                                class="compare-button"
                                type="button"
                                data-product-id="${product.id}"
                                onclick="addComparison(event)"
                                style="${isCompared ? 'background: green;' : ''}"
                            >
                                ${isCompared
                ? '✓ Added to Comparison'
                : 'Compare Prices'}
                            </button>
                        </div>

                    </article>
                </a>
            `;
        }).join('');

        addProductEvents();

    } catch (error) {
        console.error('Error rendering products:', error);
    }
}

async function getComparisons() {
    try {
        const response = await fetch('/comparison');

        if (!response.ok) {
            throw new Error('Failed to load comparisons');
        }

        const data = await response.json();

        comparisonProducts = (data.comparison || []).map(
            item => Number(item.productId)
        );

        console.log('Comparison products:', comparisonProducts);

    } catch (error) {
        console.error('Error loading comparisons:', error);
    }
}


async function addComparison(event) {
    event.preventDefault();
    event.stopPropagation();

    const compareBtn = event.currentTarget;
    const productId = Number(compareBtn.dataset.productId);

    try {
        const response = await fetch('/comparison', {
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
            throw new Error(data.message || 'Comparison request failed');
        }

        if (!comparisonProducts.includes(productId)) {
            comparisonProducts.push(productId);
        }

        compareBtn.textContent = '✓ Added to Comparison';
        compareBtn.style.background = 'green';

        console.log(data);

    } catch (error) {
        console.error('Comparison error:', error);
    }
}


function openComparePrices(productId) {
    console.log('Compare prices for product:', productId);
}

async function renderSpecifications(product) {
    try {
        const response = await fetch(
            `/specifications/${product.id}`
        );

        if (!response.ok) {
            throw new Error('Failed to fetch specifications');
        }

        const data = await response.json();

        const specification = data.specifications;

        if (!specification) {
            return '';
        }

        const specifications = [
            specification.display,
            specification.processor,
            specification.ram,
            specification.storage,
            specification.camera,
            specification.battery,
            specification.weight,
            specification.os,
            specification.color
        ];

        return specifications
            .filter(Boolean)
            .slice(0, 4)
            .map(item => `<span>${item}</span>`)
            .join('');

    } catch (error) {
        console.error(
            `Error loading specifications for product ${product.id}:`,
            error
        );

        return '';
    }
}

function formatPrice(price) {
    if (price === null || price === undefined || price === '') {
        return 'Price not available';
    }

    return `AMD ${Number(price).toLocaleString('en-US')}`;
}

async function getFavorites() {
    try {
        const response = await fetch('/favorites');

        const data = await response.json();

        if (!response.ok) {
            throw new Error('Failed to load favorites');
        }

        favoriteIds.clear();

        (data.favorites || []).forEach(favorite => {
            favoriteIds.add(String(favorite.productId));
        });

        console.log('Favorite products:', favoriteIds);

    } catch (error) {
        console.error('Error loading favorites:', error);
    }
}


function isProductFavorite(productId) {
    return favoriteIds.has(String(productId));
}


async function toggleFavorite(button, productId) {
    const icon = button.querySelector('i');

    if (!icon) return;

    const id = String(productId);

    const isFavorite = favoriteIds.has(id);

    try {
        const response = await fetch(
            isFavorite ? '/favorites/delete' : '/favorites/create',
            {
                method: isFavorite ? 'DELETE' : 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    productId: productId
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Favorite request failed');
        }

        if (isFavorite) {
            favoriteIds.delete(id);

            button.classList.remove('active');

            icon.classList.remove('fa-solid');
            icon.classList.add('fa-regular');

            button.setAttribute(
                'aria-label',
                'Add to favorites'
            );

        } else {
            favoriteIds.add(id);

            button.classList.add('active');

            icon.classList.remove('fa-regular');
            icon.classList.add('fa-solid');

            button.setAttribute(
                'aria-label',
                'Remove from favorites'
            );
        }

    } catch (error) {
        console.error('Favorite error:', error);
    }
}

function addProductEvents() {
    const favoriteButtons = document.querySelectorAll(
        '.product-favorite'
    );

    favoriteButtons.forEach(button => {
        button.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();

            const productId = button.dataset.productId;

            toggleFavorite(button, productId);
        });
    });
}

async function getStores() {
    try {
        const response = await fetch('/stores');

        if (!response.ok) {
            throw new Error('Failed to fetch stores');
        }

        const data = await response.json();

        const filterOptions = document.querySelector('.filter-options');

        if (!filterOptions) return;

        filterOptions.innerHTML = (data.stores || []).map(item => `
            <label class="filter-checkbox">
                <input
                    type="checkbox"
                    value="${item.id}"
                >

                <span class="custom-checkbox"></span>
                <span>${item.name}</span>
            </label>
        `).join('');

        filterOptions.addEventListener('change', async event => {
            if (!event.target.matches('input[type="checkbox"]')) {
                return;
            }

            if (event.target.checked) {
                filterOptions.querySelectorAll(
                    'input[type="checkbox"]'
                ).forEach(input => {
                    if (input !== event.target) {
                        input.checked = false;
                    }
                });

                selectedStoreId = Number(event.target.value);

            } else {
                selectedStoreId = null;
            }

            await applyFilters();
        });

    } catch (error) {
        console.error('Error loading stores:', error);
    }
}

async function getBrands() {
    try {
        const response = await fetch('/brands');

        if (!response.ok) {
            throw new Error('Failed to fetch brands');
        }

        const data = await response.json();

        const brandsFilterOptions = document.getElementById(
            'brand-filter-options'
        );

        if (!brandsFilterOptions) return;

        brandsFilterOptions.innerHTML = (data.brands || []).map(item => `
            <label class="filter-checkbox">
                <input
                    type="checkbox"
                    value="${item.id}"
                >

                <span class="custom-checkbox"></span>
                <span>${item.name}</span>
            </label>
        `).join('');

        brandsFilterOptions.addEventListener('change', async event => {
            if (!event.target.matches('input[type="checkbox"]')) {
                return;
            }

            if (event.target.checked) {
                brandsFilterOptions.querySelectorAll(
                    'input[type="checkbox"]'
                ).forEach(input => {
                    if (input !== event.target) {
                        input.checked = false;
                    }
                });

                selectedBrandId = Number(event.target.value);

            } else {
                selectedBrandId = null;
            }

            await applyFilters();
        });

    } catch (error) {
        console.error('Error loading brands:', error);
    }
}

const rangeWrapper = document.querySelector('.range-wrapper');
const rangeActive = document.querySelector('.range-active');

const leftPoint = document.querySelector('.range-point.left');
const rightPoint = document.querySelector('.range-point.right');

const priceValues = document.querySelectorAll(
    '.price-values span'
);


function updateRange() {
    if (
        !rangeWrapper ||
        !rangeActive ||
        !leftPoint ||
        !rightPoint ||
        priceValues.length < 2
    ) {
        return;
    }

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
    if (!activePoint || !rangeWrapper) {
        return;
    }

    const rect = rangeWrapper.getBoundingClientRect();

    if (!rect.width) return;

    let position = event.clientX - rect.left;

    position = Math.max(
        0,
        Math.min(position, rect.width)
    );

    const percent = position / rect.width;

    let price = Math.round(
        MIN_PRICE + percent * (MAX_PRICE - MIN_PRICE)
    );

    price = Math.round(price / 1000) * 1000;

    if (activePoint === leftPoint) {
        minPrice = Math.min(price, maxPrice);
    }

    if (activePoint === rightPoint) {
        maxPrice = Math.max(price, minPrice);
    }

    updateRange();
}


if (leftPoint && rightPoint) {
    leftPoint.addEventListener('mousedown', () => {
        activePoint = leftPoint;
    });

    rightPoint.addEventListener('mousedown', () => {
        activePoint = rightPoint;
    });

    document.addEventListener('mousemove', movePoint);

    document.addEventListener('mouseup', async () => {
        if (!activePoint) return;

        activePoint = null;

        await applyFilters();
    });
}

updateRange();

const storageOptions = document.querySelector(
    '.filter-section-storage .filter-options-storage'
);

if (storageOptions) {
    storageOptions.addEventListener('change', async event => {
        if (!event.target.matches('input[type="checkbox"]')) {
            return;
        }

        if (event.target.checked) {
            storageOptions.querySelectorAll(
                'input[type="checkbox"]'
            ).forEach(input => {
                if (input !== event.target) {
                    input.checked = false;
                }
            });

            selectedStorage = event.target.value;

        } else {
            selectedStorage = null;
        }

        console.log('Selected storage:', selectedStorage);

        await applyFilters();
    });
}

const ramOptions = document.querySelector(
    '.filter-section-ram .filter-options-ram'
);

if (ramOptions) {
    ramOptions.addEventListener('change', async event => {
        if (!event.target.matches('input[type="checkbox"]')) {
            return;
        }

        if (event.target.checked) {
            ramOptions.querySelectorAll(
                'input[type="checkbox"]'
            ).forEach(input => {
                if (input !== event.target) {
                    input.checked = false;
                }
            });

            selectedRam = event.target.value;

        } else {
            selectedRam = null;
        }

        console.log('Selected RAM:', selectedRam);

        await applyFilters();
    });
}

const sortProductsSelect = document.getElementById('sortProducts');

if (sortProductsSelect) {
    sortProductsSelect.addEventListener('change', async () => {
        currentSort = sortProductsSelect.value;

        const sortedProducts = sortProductsArray(currentProducts);

        await updateCurrentProducts(sortedProducts);
    });
}

const searchInput = document.querySelector('#searchInput');
const searchBtn = document.querySelector('#searchBtn');


async function searchProducts() {
    if (!searchInput) return;

    const query = searchInput.value.trim();

    try {
        if (!query) {
            searchResultProducts = null;

            await applyFilters();

            return;
        }

        const response = await fetch(
            `/products/search?q=${encodeURIComponent(query)}&categoryId=${categoryId}`
        );

        if (!response.ok) {
            throw new Error('Search request failed');
        }

        const data = await response.json();

        searchResultProducts = data.products || [];

        await applyFilters();

    } catch (error) {
        console.error('Search error:', error);
    }
}


if (searchBtn) {
    searchBtn.addEventListener('click', searchProducts);
}

if (searchInput) {
    searchInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            searchProducts();
        }
    });
}

getStores();
getBrands();
getProducts();