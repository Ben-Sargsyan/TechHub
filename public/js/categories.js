async function getCategories() {
    try {
        const response = await fetch('/categories');

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        const categoriesList = document.querySelector('.categories-list');

        if (!categoriesList) return;

        categoriesList.innerHTML = '';

        data.categories.forEach(category => {
            const categoryLink = document.createElement('a');
            categoryLink.classList.add('category-card');
            categoryLink.href = `/products/categories/${category.id}`;

            const iconContainer = document.createElement('div');
            iconContainer.classList.add('category-icon');

            const image = document.createElement('img');
            image.src = `/media/${category.icon}`;
            image.alt = category.name;
            image.loading = 'lazy';

            image.onerror = () => {
                image.src = '/image/default-product.png';
            };

            iconContainer.appendChild(image);

            const name = document.createElement('h3');
            name.classList.add('category-name');
            name.textContent = category.name;
            name.title = category.name;

            categoryLink.appendChild(iconContainer);
            categoryLink.appendChild(name);

            categoriesList.appendChild(categoryLink);
        });

    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

getCategories();