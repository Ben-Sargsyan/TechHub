const compareTable = document.querySelector('.compare-table');
const clearAllBtn = document.querySelector('.clear-all');

let comparisonData = [];


async function getComparison() {
    try {
        const response = await fetch('/comparison');

        if (!response.ok) {
            throw new Error('Failed to get comparison');
        }

        const data = await response.json();

        console.log('COMPARISON:', data);

        comparisonData = data.comparison;

        renderComparison();

    } catch (error) {
        console.error('Error loading comparison:', error);
    }
}


function renderComparison() {

    if (!comparisonData || comparisonData.length === 0) {
        compareTable.innerHTML = `
            <tbody>
                <tr>
                    <td colspan="10" class="empty-comparison">
                        <i class="fa-solid fa-code-compare"></i>
                        <h2>No products to compare</h2>
                        <p>Add some products to comparison and they will appear here.</p>
                    </td>
                </tr>
            </tbody>
        `;

        return;
    }

    const thead = document.createElement('thead');

    const headerRow = document.createElement('tr');

    const featureHead = document.createElement('th');

    featureHead.className = 'feature-head';

    headerRow.appendChild(featureHead);


    comparisonData.forEach(item => {

        const product = item.product;

        const th = document.createElement('th');

        th.innerHTML = `
            <div class="product-card" data-comparison-id="${item.id}">

                <button
                    class="remove-product"
                    data-comparison-id="${item.id}"
                    data-product-id="${item.productId}"
                >
                    ×
                </button>

                <div class="product-image">

                    <img
                        src="/media/${product.image}"
                        alt="${product.title}"
                    >

                </div>

                <h3>${product.title}</h3>

                <div class="product-price">
                    AMD ${formatPrice(product.price)}
                </div>

            </div>
        `;

        headerRow.appendChild(th);
    });


    thead.appendChild(headerRow);

    const tbody = document.createElement('tbody');

    const specifications = [
        {
            key: 'display',
            title: 'Display'
        },
        {
            key: 'processor',
            title: 'Processor'
        },
        {
            key: 'ram',
            title: 'RAM'
        },
        {
            key: 'storage',
            title: 'Storage'
        },
        {
            key: 'camera',
            title: 'Camera'
        },
        {
            key: 'battery',
            title: 'Battery'
        },
        {
            key: 'os',
            title: 'OS'
        },
        {
            key: 'weight',
            title: 'Weight'
        }
    ];


    specifications.forEach(spec => {

        const row = document.createElement('tr');

        const titleCell = document.createElement('td');

        titleCell.textContent = spec.title;

        row.appendChild(titleCell);


        comparisonData.forEach(item => {

            const cell = document.createElement('td');

            const value = item.specifications?.[spec.key];

            cell.textContent = value || '—';

            row.appendChild(cell);
        });


        tbody.appendChild(row);
    });

    const buttonRow = document.createElement('tr');

    buttonRow.className = 'button-row';


    const emptyCell = document.createElement('td');

    buttonRow.appendChild(emptyCell);


    comparisonData.forEach(item => {

        const cell = document.createElement('td');

        cell.innerHTML = `
            <a
                href="/products/product/${item.product.id}"
                class="price-button"
            >
                View Price
            </a>
        `;

        buttonRow.appendChild(cell);
    });


    tbody.appendChild(buttonRow);

    compareTable.innerHTML = '';

    compareTable.appendChild(thead);
    compareTable.appendChild(tbody);
}


function formatPrice(price) {

    if (!price) {
        return '—';
    }

    return Number(price).toLocaleString('en-US');
}

compareTable.addEventListener('click', async (event) => {

    const removeButton = event.target.closest('.remove-product');

    if (!removeButton) {
        return;
    }

    const comparisonId = removeButton.dataset.comparisonId;

    try {

        const response = await fetch(`/comparison/${comparisonId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to remove product');
        }

        comparisonData = comparisonData.filter(
            item => String(item.id) !== String(comparisonId)
        );

        renderComparison();

    } catch (error) {

        console.error('Remove comparison error:', error);

    }
});

clearAllBtn.addEventListener('click', async () => {

    if (comparisonData.length === 0) {
        return;
    }

    try {

        const response = await fetch('/comparison', {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to clear comparison');
        }

        comparisonData = [];

        renderComparison();

    } catch (error) {

        console.error('Clear comparison error:', error);

    }
});

getComparison();