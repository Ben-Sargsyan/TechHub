async function getFavorites() {
  try {
    const response = await fetch('/favorites');

    if (!response.ok) {
      throw new Error('Failed to fetch favorites');
    }

    const data = await response.json();

      console.log(data);

    const favoritesList = document.querySelector('.favorites-list');

    if (!favoritesList) {
      console.error('.favorites-list not found');
      return;
    }

    favoritesList.innerHTML = '';

    if (!data.favorites || data.favorites.length === 0) {
      favoritesList.innerHTML = `
                <div class="favorites-empty">
                    <i class="fa-regular fa-heart"></i>
                    <h3>No favorites yet</h3>
                    <p>Add products to your favorites and they will appear here.</p>
                </div>
            `;

      return;
    }

    const products = await Promise.all(
      data.favorites.map(async (favorite) => {

        const response = await fetch(
          `/products/${favorite.productId}`
        );

        if (!response.ok) {
          throw new Error(
            `Failed to fetch product ${favorite.productId}`
          );
        }

        const productData = await response.json();

        return productData.product || productData;
      })
    );

    console.log('Favorites:', data.favorites);
    console.log('Products:', products);

    products.forEach(product => {
      const favoriteItem = createFavoriteItem(product);

      favoritesList.appendChild(favoriteItem);
    });

  } catch (error) {
    console.error('Error loading favorites:', error);
  }
}


function createFavoriteItem(product) {

  const item = document.createElement('div');
  item.classList.add('favorite-item');

  const favoriteButton = document.createElement('button');

  favoriteButton.classList.add(
    'favorite-icon',
    'active'
  );

  favoriteButton.innerHTML = `
        <i class="fa-solid fa-heart"></i>
    `;

  favoriteButton.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const response = await fetch('/favorites/delete', {
        method: 'DELETE',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          productId: product.id
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to delete favorite');
      }

      const data = await response.json();

      console.log(data);

      item.remove();

      const favoritesList = document.querySelector('.favorites-list');

      if (!favoritesList.querySelector('.favorite-item')) {
        favoritesList.innerHTML = `
        <div class="favorites-empty">

            <div class="favorites-empty-icon">
                <i class="fa-regular fa-heart"></i>
            </div>

            <h3 class="favorites-empty-title">
                No favorites yet
            </h3>

            <p class="favorites-empty-text">
                Add products to your favorites and they will appear here.
            </p>

            <a href="/products" class="favorites-empty-button">
                Browse Products
            </a>

        </div>
    `;
      }

    } catch (error) {
      console.error('Error deleting favorite:', error);
    }
  });

  const imageContainer = document.createElement('div');

  imageContainer.classList.add('favorite-image');

  const image = document.createElement('img');

  image.src = `/media/${product.image}`;
  image.alt = product.title;

  image.onerror = () => {
    image.src = '/images/product-placeholder.png';
  };

  imageContainer.appendChild(image);

  const info = document.createElement('div');

  info.classList.add('favorite-info');

  const name = document.createElement('h3');

  name.textContent = product.title;

  info.appendChild(name);

  const priceContainer = document.createElement('div');

  priceContainer.classList.add('favorite-price');

  const priceLabel = document.createElement('span');

  priceLabel.textContent = 'Price for 1 item';

  const price = document.createElement('strong');

  price.textContent =
    `AMD ${Number(product.price).toLocaleString('en-US')}`;

  priceContainer.appendChild(priceLabel);
  priceContainer.appendChild(price);

  const compareButton = document.createElement('button');

  compareButton.classList.add('compare-btn');

  compareButton.textContent = 'Compare Price';

  compareButton.addEventListener('click', () => {
    console.log('Compare:', product.id);
  });

  item.appendChild(favoriteButton);
  item.appendChild(imageContainer);
  item.appendChild(info);
  item.appendChild(priceContainer);
  item.appendChild(compareButton);


  return item;
}


getFavorites();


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
                    <a href="/categories/${category.id}">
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

const removeAllButton = document.querySelector('.remove-all');

if (removeAllButton) {
  removeAllButton.addEventListener('click', async () => {
    try {
      const confirmed = confirm(
        'Are you sure you want to remove all favorites?'
      );

      if (!confirmed) {
        return;
      }

      const response = await fetch('/favorites/delete-all', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to remove all favorites');
      }

      const data = await response.json();

      console.log(data);

      const favoritesList = document.querySelector('.favorites-list');

      favoritesList.innerHTML = `
            <div class="favorites-empty">

                <div class="favorites-empty-icon">
                    <i class="fa-regular fa-heart"></i>
                </div>

                <h3 class="favorites-empty-title">
                    No favorites yet
                </h3>

                <p class="favorites-empty-text">
                    Add products to your favorites and they will appear here.
                </p>

                <a href="/products" class="favorites-empty-button">
                    Browse Products
                </a>

            </div>
        `;
      removeAllButton.style.display = 'none';

    } catch (error) {
      console.error('Error removing all favorites:', error);
    }
  });
}

