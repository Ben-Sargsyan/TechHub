const navItems = document.querySelectorAll('.admin-nav-item');
const pages = document.querySelectorAll('.admin-page');
const pageTitle = document.getElementById('pageTitle');


navItems.forEach(item => {

    item.addEventListener('click', (event) => {

        event.preventDefault();

        const page = item.dataset.page;

        navItems.forEach(nav => {
            nav.classList.remove('active');
        });

        item.classList.add('active');

        pages.forEach(pageElement => {
            pageElement.classList.remove('active-page');
        });

        const selectedPage = document.getElementById(
            `${page}Page`
        );

        console.log('Page:', page);
        console.log('Selected page:', selectedPage);

        if (selectedPage) {
            selectedPage.classList.add('active-page');
        }

        const titles = {
            dashboard: 'Admin Dashboard',
            categories: 'Categories',
            brands: 'Brands',
            products: 'Products',
            stores: 'Stores',
            orders: 'Orders',
        };

        pageTitle.textContent = titles[page];

    });

});

async function getCategoriesCount() {
    try {
        const response = await fetch('/categories');

        const data = await response.json();

        const totalCount = document.querySelector('.stat-number');

        totalCount.textContent = data.pagination.total;
    } catch (e) {
        console.error(e);
    }
}

getCategoriesCount();

async function getBrandsCount() {
    try {
        const response = await fetch('/brands');

        const data = await response.json();

        const brandsCount = document.getElementById('brands');

        brandsCount.textContent = data.pagination.total;
    } catch (e) {
        console.error(e);
    }
}

getBrandsCount();

async function getProductsCount() {
    try {
        const response = await fetch('/products');

        const data = await response.json();

        const productsCount = document.getElementById('products');

        productsCount.textContent = data.pagination.total;
    } catch (e) {
        console.error(e);
    }
}

getProductsCount();

async function getStoresCount() {
    try {
        const response = await fetch('/stores');

        const data = await response.json();

        const storesCount = document.getElementById('stores');

        storesCount.textContent = data.pagination.total;
    } catch (e) {
        console.error(e);
    }
}

getStoresCount();

const addCategoryBtn = document.querySelector('.admin-add-btn');

const categoryModal = document.querySelector('#categoryModal');

const closeCategoryModal = document.querySelector('#closeCategoryModal');
const cancelCategory = document.querySelector('#cancelCategory');

const categoryName = document.querySelector('#categoryName');

const categoryIcon = document.querySelector('#categoryIcon');
const categoryIconPreview = document.querySelector('#categoryIconPreview');
const categoryDefaultIcon = document.querySelector('#categoryDefaultIcon');

const categoryPreviewName = document.querySelector('#categoryPreviewName');

addCategoryBtn.addEventListener('click', () => {

    categoryModal.classList.add('active');

    categoryName.focus();

});

function closeCategoryModalFunc() {

    categoryModal.classList.remove('active');

}

closeCategoryModal.addEventListener(
    'click',
    closeCategoryModalFunc
);

cancelCategory.addEventListener(
    'click',
    closeCategoryModalFunc
);

categoryModal.addEventListener('click', (event) => {

    if (event.target === categoryModal) {

        closeCategoryModalFunc();

    }

});

categoryName.addEventListener('input', () => {

    const value = categoryName.value.trim();

    categoryPreviewName.textContent =
        value || 'Category name';

});

categoryIcon.addEventListener('change', () => {

    const file = categoryIcon.files[0];

    if (!file) {
        return;
    }

    if (file.size > 2 * 1024 * 1024) {

        alert('Image must be smaller than 2MB');

        categoryIcon.value = '';

        return;
    }

    if (!file.type.startsWith('image/')) {

        alert('Please select an image');

        categoryIcon.value = '';

        return;
    }


    const reader = new FileReader();

    reader.onload = (event) => {

        categoryIconPreview.src = event.target.result;

        categoryIconPreview.style.display = 'block';

        categoryDefaultIcon.style.display = 'none';

    };

    reader.readAsDataURL(file);

});

const categoryForm = document.getElementById('categoryForm');

if (categoryForm) {
    categoryForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(categoryForm);

        try {
            const response = await fetch('/categories/create', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            console.log(result);

            if (!response.ok) {
                alert('Failed');
                return;
            }

            categoryModal.classList.remove('active');

            categoryForm.reset();


        } catch (e) {
            console.error(e);
        }
    })
}

const categoriesList = document.getElementById('categoriesList');
const categoriesCount = document.getElementById('categoriesCount');


async function loadCategories() {

    try {

        const response = await fetch('/categories');

        const result = await response.json();

        console.log(result);

        if (!response.ok) {
            throw new Error(result.message || 'Failed to load categories');
        }

        const categories = Array.isArray(result)
            ? result
            : result.categories;

        renderCategories(categories || []);

    } catch (error) {

        console.error('Categories error:', error);

        categoriesList.innerHTML = `
            <div class="category-empty">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <h4>Failed to load categories</h4>
                <p>Please try again later.</p>
            </div>
        `;
    }
}


function renderCategories(categories) {

    categoriesCount.textContent =
        `${categories.length} ${categories.length === 1 ? 'category' : 'categories'}`;


    if (!categories.length) {

        categoriesList.innerHTML = `
            <div class="category-empty">
                <i class="fa-solid fa-folder-open"></i>
                <h4>No categories yet</h4>
                <p>Create your first category to see it here.</p>
            </div>
        `;

        return;
    }


    categoriesList.innerHTML = categories.map(category => {

        const icon = category.icon
            ? `
                <img
                    src="/media/${category.icon}"
                    alt="${category.name}"
                >
            `
            : `
                <i class="fa-solid fa-folder"></i>
            `;


        return `
            <div class="category-admin-item">

                <div class="category-admin-icon">
                    ${icon}
                </div>

                <div class="category-admin-info">

                    <h4>
                        ${category.name}
                    </h4>

                    <span>
                        ID: ${category.id}
                    </span>

                </div>

            </div>
        `;

    }).join('');
}


loadCategories();

async function getInfoAdmin() {
    try {
        const response = await fetch('/users/api/profile');

        const data = await response.json();

        const avatar = document.getElementById('user-avatar');
        const username = document.getElementById('username');

        avatar.src = data.userData.avatar;
        username.textContent = data.userData.name;
    } catch (e) {
        console.error(e);
    }
}

getInfoAdmin();


const updateCategoryModal =
    document.getElementById('updateCategoryModal');

const closeUpdateCategoryModal =
    document.getElementById('closeUpdateCategoryModal');

const cancelUpdateCategory =
    document.getElementById('cancelUpdateCategory');

const updateCategoryForm =
    document.getElementById('updateCategoryForm');

const updateCategoryId =
    document.getElementById('updateCategoryId');

const searchCategoryBtn =
    document.getElementById('searchCategoryBtn');

const categorySearchMessage =
    document.getElementById('categorySearchMessage');

const updateCategoryFields =
    document.getElementById('updateCategoryFields');

const updateCategoryName =
    document.getElementById('updateCategoryName');

const updateCategoryIcon =
    document.getElementById('updateCategoryIcon');

const updateCategoryIconPreview =
    document.getElementById('updateCategoryIconPreview');

const updateCategoryDefaultIcon =
    document.getElementById('updateCategoryDefaultIcon');

const updateCategoryPreviewName =
    document.getElementById('updateCategoryPreviewName');

const updateCategoryBtn =
    document.getElementById('updateCategoryBtn');

const submitCategoryBtn = document.getElementById('submitCategoryBtn');

let currentCategoryId = null;

function openUpdateCategoryModal() {

    updateCategoryModal.classList.add('active');

}

updateCategoryBtn.addEventListener('click', openUpdateCategoryModal);

function closeUpdateModal() {

    updateCategoryModal.classList.remove('active');

    updateCategoryForm.reset();

    updateCategoryFields.style.display = 'none';

    submitCategoryBtn.disabled = true;

    categorySearchMessage.textContent = '';

    categorySearchMessage.className =
        'category-search-message';

    updateCategoryIconPreview.src = '';

    updateCategoryIconPreview.style.display = 'none';

    updateCategoryDefaultIcon.style.display = 'block';

    updateCategoryPreviewName.textContent =
        'Category name';

    currentCategoryId = null;
}


closeUpdateCategoryModal.addEventListener(
    'click',
    closeUpdateModal
);

cancelUpdateCategory.addEventListener(
    'click',
    closeUpdateModal
);

searchCategoryBtn.addEventListener(
    'click',
    async () => {

        const id = updateCategoryId.value.trim();

        if (!id) {

            showCategorySearchMessage(
                'Please enter category ID',
                'error'
            );

            return;
        }


        searchCategoryBtn.disabled = true;

        searchCategoryBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Searching...
        `;


        try {

            const response = await fetch(
                `/categories/${id}`
            );


            const data = await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Category not found'
                );

            }

            const category =
                data.category || data;


            currentCategoryId = category.id;

            updateCategoryName.value =
                category.name || '';

            updateCategoryPreviewName.textContent =
                category.name || 'Category name';


            if (category.icon) {

                updateCategoryIconPreview.src = `/media/${category.icon}`;

                updateCategoryIconPreview.style.display =
                    'block';

                updateCategoryDefaultIcon.style.display =
                    'none';

            } else {

                updateCategoryIconPreview.src = '';

                updateCategoryIconPreview.style.display =
                    'none';

                updateCategoryDefaultIcon.style.display =
                    'block';
            }

            updateCategoryFields.style.display =
                'block';

            submitCategoryBtn.disabled = false;


            showCategorySearchMessage(
                `Category "${category.name}" found`,
                'success'
            );

        } catch (error) {

            console.error(error);

            updateCategoryFields.style.display =
                'none';

            submitCategoryBtn.disabled = true;

            currentCategoryId = null;

            showCategorySearchMessage(
                error.message ||
                'Category not found',
                'error'
            );

        } finally {

            searchCategoryBtn.disabled = false;

            searchCategoryBtn.innerHTML = `
                <i class="fa-solid fa-magnifying-glass"></i>
                Search
            `;
        }

    }
);

function showCategorySearchMessage(
    message,
    type
) {

    categorySearchMessage.textContent =
        message;

    categorySearchMessage.className =
        `category-search-message ${type}`;

}

updateCategoryName.addEventListener(
    'input',
    () => {

        const name =
            updateCategoryName.value.trim();

        updateCategoryPreviewName.textContent =
            name || 'Category name';

    }
);

updateCategoryIcon.addEventListener(
    'change',
    () => {

        const file =
            updateCategoryIcon.files[0];

        if (!file) {
            return;
        }

        if (file.size > 2 * 1024 * 1024) {

            alert(
                'Image size must be less than 2MB'
            );

            updateCategoryIcon.value = '';

            return;
        }

        if (
            file.type !== 'image/png' &&
            file.type !== 'image/jpeg'
        ) {

            alert(
                'Only PNG and JPG images are allowed'
            );

            updateCategoryIcon.value = '';

            return;
        }


        const reader =
            new FileReader();


        reader.onload = (event) => {

            updateCategoryIconPreview.src =
                event.target.result;

            updateCategoryIconPreview.style.display =
                'block';

            updateCategoryDefaultIcon.style.display =
                'none';

        };


        reader.readAsDataURL(file);

    }
);

updateCategoryForm.addEventListener(
    'submit',
    async (event) => {

        event.preventDefault();


        if (!currentCategoryId) {

            showCategorySearchMessage(
                'First find a category',
                'error'
            );

            return;
        }


        const name =
            updateCategoryName.value.trim();


        if (!name) {

            showCategorySearchMessage(
                'Category name is required',
                'error'
            );

            updateCategoryName.focus();

            return;
        }


        const formData =
            new FormData();


        formData.append(
            'name',
            name
        );


        const icon =
            updateCategoryIcon.files[0];


        if (icon) {

            formData.append(
                'icon',
                icon
            );

        }


        submitCategoryBtn.disabled = true;

        submitCategoryBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Updating...
        `;


        try {

            const response = await fetch(
                `/categories/update/${currentCategoryId}`,
                {
                    method: 'PUT',
                    body: formData
                }
            );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Failed to update category'
                );

            }


            console.log(
                'Category updated:',
                data
            );


            closeUpdateModal();

            if (
                typeof loadCategories ===
                'function'
            ) {

                loadCategories();

            }


        } catch (error) {

            console.error(error);

            showCategorySearchMessage(
                error.message ||
                'Failed to update category',
                'error'
            );

        } finally {

            submitCategoryBtn.disabled = false;

            submitCategoryBtn.innerHTML = `
                <i class="fa-solid fa-pen"></i>
                Update Category
            `;

        }

    }
);

const openDeleteCategoryBtn =
    document.getElementById('deleteCategoryBtn');

const deleteCategoryModal =
    document.getElementById('deleteCategoryModal');

const closeDeleteCategoryModal =
    document.getElementById('closeDeleteCategoryModal');

const cancelDeleteCategory =
    document.getElementById('cancelDeleteCategory');

const deleteCategoryId =
    document.getElementById('deleteCategoryId');

const searchDeleteCategoryBtn =
    document.getElementById('searchDeleteCategoryBtn');

const deleteCategorySearchMessage =
    document.getElementById(
        'deleteCategorySearchMessage'
    );

const deleteCategoryInfo =
    document.getElementById('deleteCategoryInfo');

const deleteCategoryName =
    document.getElementById('deleteCategoryName');

const deleteCategoryFoundId =
    document.getElementById('deleteCategoryFoundId');

const deleteCategoryIcon =
    document.getElementById('deleteCategoryIcon');

const deleteCategoryDefaultIcon =
    document.getElementById(
        'deleteCategoryDefaultIcon'
    );

const confirmDeleteCategory =
    document.getElementById(
        'confirmDeleteCategory'
    );


let categoryToDelete = null;

openDeleteCategoryBtn.addEventListener(
    'click',
    () => {

        deleteCategoryModal.classList.add('active');

    }
);

function closeDeleteModal() {

    deleteCategoryModal.classList.remove('active');

    deleteCategoryId.value = '';

    deleteCategoryInfo.style.display = 'none';

    confirmDeleteCategory.disabled = true;

    deleteCategorySearchMessage.textContent = '';

    deleteCategorySearchMessage.className =
        'category-search-message';

    categoryToDelete = null;

}


closeDeleteCategoryModal.addEventListener(
    'click',
    closeDeleteModal
);


cancelDeleteCategory.addEventListener(
    'click',
    closeDeleteModal
);

searchDeleteCategoryBtn.addEventListener(
    'click',
    async () => {

        const id =
            deleteCategoryId.value.trim();


        if (!id) {

            showDeleteMessage(
                'Enter category ID',
                'error'
            );

            return;
        }


        searchDeleteCategoryBtn.disabled = true;

        searchDeleteCategoryBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Searching...
        `;


        try {

            const response = await fetch(
                `/categories/${id}`
            );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Category not found'
                );

            }


            const category =
                data.category || data;

            categoryToDelete =
                category.id;


            deleteCategoryName.textContent =
                category.name;

            deleteCategoryFoundId.textContent =
                category.id;

            if (category.icon) {

                deleteCategoryIcon.src = `/media/${category.icon}`;

                deleteCategoryIcon.style.display =
                    'block';

                deleteCategoryDefaultIcon.style.display =
                    'none';

            } else {

                deleteCategoryIcon.src = '';

                deleteCategoryIcon.style.display =
                    'none';

                deleteCategoryDefaultIcon.style.display =
                    'block';

            }


            deleteCategoryInfo.style.display =
                'flex';

            confirmDeleteCategory.disabled =
                false;


            showDeleteMessage(
                'Category found',
                'success'
            );


        } catch (error) {

            console.error(error);

            categoryToDelete = null;

            deleteCategoryInfo.style.display =
                'none';

            confirmDeleteCategory.disabled =
                true;


            showDeleteMessage(
                error.message ||
                'Category not found',
                'error'
            );


        } finally {

            searchDeleteCategoryBtn.disabled =
                false;

            searchDeleteCategoryBtn.innerHTML = `
                <i class="fa-solid fa-magnifying-glass"></i>
                Search
            `;

        }

    }
);

function showDeleteMessage(
    message,
    type
) {

    deleteCategorySearchMessage.textContent =
        message;

    deleteCategorySearchMessage.className =
        `category-search-message ${type}`;

}


confirmDeleteCategory.addEventListener(
    'click',
    async () => {

        if (!categoryToDelete) {
            return;
        }


        confirmDeleteCategory.disabled = true;

        confirmDeleteCategory.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Deleting...
        `;


        try {

            const response = await fetch(
                `/categories/delete/${categoryToDelete}`,
                {
                    method: 'DELETE'
                }
            );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Failed to delete category'
                );

            }

            closeDeleteModal();

            if (
                typeof loadCategories ===
                'function'
            ) {

                loadCategories();

            }


        } catch (error) {

            console.error(error);

            showDeleteMessage(
                error.message ||
                'Failed to delete category',
                'error'
            );


            confirmDeleteCategory.disabled =
                false;

        } finally {

            confirmDeleteCategory.innerHTML = `
                <i class="fa-solid fa-trash"></i>
                Delete Category
            `;

        }

    }
);

const brandModal =
    document.getElementById('brandModal');

const addBrandBtn =
    document.getElementById('addBrandBtn');

const closeBrandModal =
    document.getElementById('closeBrandModal');

const cancelBrand =
    document.getElementById('cancelBrand');

const brandForm =
    document.getElementById('brandForm');

const brandName =
    document.getElementById('brandName');

const brandLogo =
    document.getElementById('brandLogo');

const brandLogoPreview =
    document.getElementById('brandLogoPreview');

const brandDefaultLogo =
    document.getElementById('brandDefaultLogo');

const brandPreviewName =
    document.getElementById('brandPreviewName');


addBrandBtn.addEventListener('click', () => {

    brandModal.classList.add('active');

});

closeBrandModal.addEventListener(
    'click',
    closeBrandAddModal
);

cancelBrand.addEventListener(
    'click',
    closeBrandAddModal
);


function closeBrandAddModal() {

    brandModal.classList.remove('active');

    brandForm.reset();

    brandLogoPreview.src = '';

    brandLogoPreview.style.display = 'none';

    brandDefaultLogo.style.display = 'block';

    brandPreviewName.textContent =
        'Brand name';

}


brandName.addEventListener('input', () => {

    brandPreviewName.textContent =
        brandName.value.trim() ||
        'Brand name';

});

brandLogo.addEventListener('change', () => {

    const file =
        brandLogo.files[0];

    if (!file) {
        return;
    }


    if (file.size > 2 * 1024 * 1024) {

        alert(
            'Image size must be less than 2MB'
        );

        brandLogo.value = '';

        return;
    }


    if (
        file.type !== 'image/png' &&
        file.type !== 'image/jpeg'
    ) {

        alert(
            'Only PNG and JPG images are allowed'
        );

        brandLogo.value = '';

        return;
    }


    const reader =
        new FileReader();

    reader.onload = (event) => {

        brandLogoPreview.src =
            event.target.result;

        brandLogoPreview.style.display =
            'block';

        brandDefaultLogo.style.display =
            'none';

    };

    reader.readAsDataURL(file);

});


brandForm.addEventListener(
    'submit',
    async (event) => {

        event.preventDefault();


        const name =
            brandName.value.trim();


        if (!name) {

            brandName.focus();

            return;
        }


        const formData =
            new FormData();


        formData.append(
            'name',
            name
        );


        if (brandLogo.files[0]) {

            formData.append(
                'logo',
                brandLogo.files[0]
            );

        }


        const createBtn =
            document.getElementById(
                'createBrand'
            );


        createBtn.disabled = true;

        createBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Creating...
        `;


        try {

            const response =
                await fetch(
                    '/brands/create',
                    {
                        method: 'POST',
                        body: formData
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Failed to create brand'
                );

            }


            closeBrandAddModal();

            loadBrands();


        } catch (error) {

            console.error(error);

            alert(
                error.message ||
                'Failed to create brand'
            );

        } finally {

            createBtn.disabled = false;

            createBtn.innerHTML = `
                <i class="fa-solid fa-plus"></i>
                Create Brand
            `;

        }

    }
);

const openUpdateBrandBtn =
    document.getElementById(
        'updateBrandBtn'
    );

const updateBrandModal =
    document.getElementById(
        'updateBrandModal'
    );

const closeUpdateBrandModal =
    document.getElementById(
        'closeUpdateBrandModal'
    );

const cancelUpdateBrand =
    document.getElementById(
        'cancelUpdateBrand'
    );

const updateBrandForm =
    document.getElementById(
        'updateBrandForm'
    );

const updateBrandId =
    document.getElementById(
        'updateBrandId'
    );

const searchBrandBtn =
    document.getElementById(
        'searchBrandBtn'
    );

const brandSearchMessage =
    document.getElementById(
        'brandSearchMessage'
    );

const updateBrandFields =
    document.getElementById(
        'updateBrandFields'
    );

const updateBrandName =
    document.getElementById(
        'updateBrandName'
    );

const updateBrandLogo =
    document.getElementById(
        'updateBrandLogo'
    );

const updateBrandLogoPreview =
    document.getElementById(
        'updateBrandLogoPreview'
    );

const updateBrandDefaultLogo =
    document.getElementById(
        'updateBrandDefaultLogo'
    );

const updateBrandPreviewName =
    document.getElementById(
        'updateBrandPreviewName'
    );

const submitBrandBtn =
    document.getElementById(
        'submitBrandBtn'
    );


let currentBrandId = null;

openUpdateBrandBtn.addEventListener(
    'click',
    () => {

        updateBrandModal.classList.add(
            'active'
        );

    }
);

function closeUpdateBrand() {

    updateBrandModal.classList.remove(
        'active'
    );

    updateBrandForm.reset();

    updateBrandFields.style.display =
        'none';

    submitBrandBtn.disabled = true;

    updateBrandLogoPreview.src = '';

    updateBrandLogoPreview.style.display =
        'none';

    updateBrandDefaultLogo.style.display =
        'block';

    updateBrandPreviewName.textContent =
        'Brand name';

    brandSearchMessage.textContent =
        '';

    currentBrandId = null;

}


closeUpdateBrandModal.addEventListener(
    'click',
    closeUpdateBrand
);

cancelUpdateBrand.addEventListener(
    'click',
    closeUpdateBrand
);

searchBrandBtn.addEventListener(
    'click',
    async () => {

        const id =
            updateBrandId.value.trim();


        if (!id) {

            showBrandMessage(
                'Please enter brand ID',
                'error'
            );

            return;
        }


        searchBrandBtn.disabled = true;

        searchBrandBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Searching...
        `;


        try {

            const response =
                await fetch(
                    `/brands/${id}`
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Brand not found'
                );

            }


            const brand =
                data.brand || data;


            currentBrandId =
                brand.id;


            updateBrandName.value =
                brand.name || '';

            updateBrandPreviewName.textContent =
                brand.name ||
                'Brand name';


            if (brand.logo) {

                updateBrandLogoPreview.src = `/media/${brand.logo}`;

                updateBrandLogoPreview.style.display =
                    'block';

                updateBrandDefaultLogo.style.display =
                    'none';

            } else {

                updateBrandLogoPreview.src = '';

                updateBrandLogoPreview.style.display =
                    'none';

                updateBrandDefaultLogo.style.display =
                    'block';

            }


            updateBrandFields.style.display =
                'block';

            submitBrandBtn.disabled =
                false;


            showBrandMessage(
                `Brand "${brand.name}" found`,
                'success'
            );


        } catch (error) {

            console.error(error);

            currentBrandId = null;

            updateBrandFields.style.display =
                'none';

            submitBrandBtn.disabled =
                true;


            showBrandMessage(
                error.message ||
                'Brand not found',
                'error'
            );


        } finally {

            searchBrandBtn.disabled =
                false;

            searchBrandBtn.innerHTML = `
                <i class="fa-solid fa-magnifying-glass"></i>
                Search
            `;

        }

    }
);

function showBrandMessage(
    message,
    type
) {

    brandSearchMessage.textContent =
        message;

    brandSearchMessage.className =
        `brand-search-message ${type}`;

}

updateBrandName.addEventListener(
    'input',
    () => {

        updateBrandPreviewName.textContent =
            updateBrandName.value.trim() ||
            'Brand name';

    }
);

updateBrandLogo.addEventListener(
    'change',
    () => {

        const file =
            updateBrandLogo.files[0];

        if (!file) {
            return;
        }


        if (file.size > 2 * 1024 * 1024) {

            alert(
                'Image size must be less than 2MB'
            );

            updateBrandLogo.value = '';

            return;
        }


        if (
            file.type !== 'image/png' &&
            file.type !== 'image/jpeg'
        ) {

            alert(
                'Only PNG and JPG images are allowed'
            );

            updateBrandLogo.value = '';

            return;
        }


        const reader =
            new FileReader();


        reader.onload = (event) => {

            updateBrandLogoPreview.src =
                event.target.result;

            updateBrandLogoPreview.style.display =
                'block';

            updateBrandDefaultLogo.style.display =
                'none';

        };


        reader.readAsDataURL(file);

    }
);

updateBrandForm.addEventListener(
    'submit',
    async (event) => {

        event.preventDefault();


        if (!currentBrandId) {
            return;
        }


        const name =
            updateBrandName.value.trim();


        if (!name) {

            updateBrandName.focus();

            return;
        }


        const formData =
            new FormData();


        formData.append(
            'name',
            name
        );


        if (updateBrandLogo.files[0]) {

            formData.append(
                'logo',
                updateBrandLogo.files[0]
            );

        }


        submitBrandBtn.disabled = true;

        submitBrandBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Updating...
        `;


        try {

            const response =
                await fetch(
                    `/brands/update/${currentBrandId}`,
                    {
                        method: 'PUT',
                        body: formData
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Failed to update brand'
                );

            }


            closeUpdateBrand();

            loadBrands();


        } catch (error) {

            console.error(error);

            showBrandMessage(
                error.message ||
                'Failed to update brand',
                'error'
            );


        } finally {

            submitBrandBtn.disabled = false;

            submitBrandBtn.innerHTML = `
                <i class="fa-solid fa-pen"></i>
                Update Brand
            `;

        }

    }
);

const openDeleteBrandBtn =
    document.getElementById(
        'deleteBrandBtn'
    );

const deleteBrandModal =
    document.getElementById(
        'deleteBrandModal'
    );

const closeDeleteBrandModal =
    document.getElementById(
        'closeDeleteBrandModal'
    );

const cancelDeleteBrand =
    document.getElementById(
        'cancelDeleteBrand'
    );

const deleteBrandId =
    document.getElementById(
        'deleteBrandId'
    );

const searchDeleteBrandBtn =
    document.getElementById(
        'searchDeleteBrandBtn'
    );

const deleteBrandSearchMessage =
    document.getElementById(
        'deleteBrandSearchMessage'
    );

const deleteBrandInfo =
    document.getElementById(
        'deleteBrandInfo'
    );

const deleteBrandName =
    document.getElementById(
        'deleteBrandName'
    );

const deleteBrandFoundId =
    document.getElementById(
        'deleteBrandFoundId'
    );

const deleteBrandLogo =
    document.getElementById(
        'deleteBrandLogo'
    );

const deleteBrandDefaultLogo =
    document.getElementById(
        'deleteBrandDefaultLogo'
    );

const confirmDeleteBrand =
    document.getElementById(
        'confirmDeleteBrand'
    );


let brandToDelete = null;

openDeleteBrandBtn.addEventListener(
    'click',
    () => {

        deleteBrandModal.classList.add(
            'active'
        );

    }
);

function closeDeleteBrand() {

    deleteBrandModal.classList.remove(
        'active'
    );

    deleteBrandId.value = '';

    deleteBrandInfo.style.display =
        'none';

    confirmDeleteBrand.disabled =
        true;

    deleteBrandSearchMessage.textContent =
        '';

    brandToDelete = null;

}


closeDeleteBrandModal.addEventListener(
    'click',
    closeDeleteBrand
);

cancelDeleteBrand.addEventListener(
    'click',
    closeDeleteBrand
);

searchDeleteBrandBtn.addEventListener(
    'click',
    async () => {

        const id =
            deleteBrandId.value.trim();


        if (!id) {

            showDeleteBrandMessage(
                'Enter brand ID',
                'error'
            );

            return;
        }


        searchDeleteBrandBtn.disabled = true;

        searchDeleteBrandBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Searching...
        `;


        try {

            const response =
                await fetch(
                    `/brands/${id}`
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Brand not found'
                );

            }


            const brand =
                data.brand || data;


            brandToDelete =
                brand.id;


            deleteBrandName.textContent =
                brand.name;

            deleteBrandFoundId.textContent =
                brand.id;


            if (brand.logo) {

                deleteBrandLogo.src = `/media/${brand.logo}`;

                deleteBrandLogo.style.display =
                    'block';

                deleteBrandDefaultLogo.style.display =
                    'none';

            } else {

                deleteBrandLogo.src = '';

                deleteBrandLogo.style.display =
                    'none';

                deleteBrandDefaultLogo.style.display =
                    'block';

            }


            deleteBrandInfo.style.display =
                'flex';

            confirmDeleteBrand.disabled =
                false;


            showDeleteBrandMessage(
                'Brand found',
                'success'
            );


        } catch (error) {

            console.error(error);

            brandToDelete = null;

            deleteBrandInfo.style.display =
                'none';

            confirmDeleteBrand.disabled =
                true;


            showDeleteBrandMessage(
                error.message ||
                'Brand not found',
                'error'
            );


        } finally {

            searchDeleteBrandBtn.disabled =
                false;

            searchDeleteBrandBtn.innerHTML = `
                <i class="fa-solid fa-magnifying-glass"></i>
                Search
            `;

        }

    }
);

function showDeleteBrandMessage(
    message,
    type
) {

    deleteBrandSearchMessage.textContent =
        message;

    deleteBrandSearchMessage.className =
        `brand-search-message ${type}`;

}

confirmDeleteBrand.addEventListener(
    'click',
    async () => {

        if (!brandToDelete) {
            return;
        }


        confirmDeleteBrand.disabled =
            true;

        confirmDeleteBrand.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Deleting...
        `;


        try {

            const response =
                await fetch(
                    `/brands/delete/${brandToDelete}`,
                    {
                        method: 'DELETE'
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Failed to delete brand'
                );

            }


            closeDeleteBrand();

            loadBrands();


        } catch (error) {

            console.error(error);

            showDeleteBrandMessage(
                error.message ||
                'Failed to delete brand',
                'error'
            );

            confirmDeleteBrand.disabled =
                false;

        } finally {

            confirmDeleteBrand.innerHTML = `
                <i class="fa-solid fa-trash"></i>
                Delete Brand
            `;

        }

    }
);

const brandsList =
    document.getElementById(
        'brandsList'
    );

const brandsCount =
    document.getElementById(
        'brandsCount'
    );


async function loadBrands() {

    try {

        brandsList.innerHTML = `
            <div class="brands-loading">
                <i class="fa-solid fa-spinner fa-spin"></i>
                Loading brands...
            </div>
        `;


        const response =
            await fetch('/brands');


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                'Failed to load brands'
            );

        }

        const brands =
            Array.isArray(data)
                ? data
                : data.brands || [];


        renderBrands(brands);


    } catch (error) {

        console.error(error);

        brandsList.innerHTML = `
            <div class="brands-empty">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <p>
                    Failed to load brands
                </p>
            </div>
        `;

        brandsCount.textContent =
            '0 brands';

    }

}

function renderBrands(brands) {

    brandsCount.textContent =
        `${brands.length} ${
            brands.length === 1
                ? 'brand'
                : 'brands'
        }`;


    if (!brands.length) {

        brandsList.innerHTML = `
            <div class="brands-empty">
                <i class="fa-solid fa-tag"></i>

                <h4>
                    No brands yet
                </h4>

                <p>
                    Create your first product brand.
                </p>
            </div>
        `;

        return;
    }


    brandsList.innerHTML =
        brands.map(brand => {

            const logo =
                brand.logo
                    ? `
                        <img
                            src="/media/${brand.logo}"
                            alt="${brand.name}"
                        >
                    `
                    : `
                        <i
                            class="fa-solid fa-tag"
                        ></i>
                    `;


            return `
                <div
                    class="brand-card"
                    data-id="${brand.id}"
                >

                    <div class="brand-card-logo">
                        ${logo}
                    </div>


                    <div class="brand-card-content">

                        <strong>
                            ${brand.name}
                        </strong>

                        <span>
                            ID: ${brand.id}
                        </span>

                    </div>

                </div>
            `;

        }).join('');

}

loadBrands();

const storeModal =
    document.getElementById('storeModal');

const addStoreBtn =
    document.getElementById('addStoreBtn');

const closeStoreModal =
    document.getElementById('closeStoreModal');

const cancelStore =
    document.getElementById('cancelStore');

const storeForm =
    document.getElementById('storeForm');

const storeName =
    document.getElementById('storeName');

const storeWebsite =
    document.getElementById('storeWebsite');

const storeAddress =
    document.getElementById('storeAddress');

const storePhone =
    document.getElementById('storePhone');

const storeLogo =
    document.getElementById('storeLogo');

const storeLogoPreview =
    document.getElementById('storeLogoPreview');

const storeDefaultLogo =
    document.getElementById('storeDefaultLogo');

const storePreviewName =
    document.getElementById('storePreviewName');

const storePreviewWebsite =
    document.getElementById('storePreviewWebsite');

addStoreBtn.addEventListener('click', () => {

    storeModal.classList.add('active');

});


function closeStoreAddModal() {

    storeModal.classList.remove('active');

    storeForm.reset();

    storeLogoPreview.src = '';

    storeLogoPreview.style.display = 'none';

    storeDefaultLogo.style.display = 'block';

    storePreviewName.textContent =
        'Store name';

    storePreviewWebsite.textContent =
        'Website';

}


closeStoreModal.addEventListener(
    'click',
    closeStoreAddModal
);

cancelStore.addEventListener(
    'click',
    closeStoreAddModal
);

storeName.addEventListener('input', () => {

    storePreviewName.textContent =
        storeName.value.trim() ||
        'Store name';

});


storeWebsite.addEventListener('input', () => {

    storePreviewWebsite.textContent =
        storeWebsite.value.trim() ||
        'Website';

});


storeLogo.addEventListener('change', () => {

    const file =
        storeLogo.files[0];

    if (!file) {
        return;
    }


    if (file.size > 2 * 1024 * 1024) {

        alert(
            'Image size must be less than 2MB'
        );

        storeLogo.value = '';

        return;
    }


    if (
        file.type !== 'image/png' &&
        file.type !== 'image/jpeg'
    ) {

        alert(
            'Only PNG and JPG images are allowed'
        );

        storeLogo.value = '';

        return;
    }


    const reader =
        new FileReader();


    reader.onload = (event) => {

        storeLogoPreview.src =
            event.target.result;

        storeLogoPreview.style.display =
            'block';

        storeDefaultLogo.style.display =
            'none';

    };


    reader.readAsDataURL(file);

});

storeForm.addEventListener(
    'submit',
    async (event) => {

        event.preventDefault();


        const name =
            storeName.value.trim();

        if (!name) {

            storeName.focus();

            return;
        }


        const formData =
            new FormData();


        formData.append(
            'name',
            name
        );

        formData.append(
            'website',
            storeWebsite.value.trim()
        );

        formData.append(
            'address',
            storeAddress.value.trim()
        );

        formData.append(
            'phone',
            storePhone.value.trim()
        );


        if (storeLogo.files[0]) {

            formData.append(
                'logo',
                storeLogo.files[0]
            );

        }


        const createBtn =
            document.getElementById(
                'createStore'
            );


        createBtn.disabled = true;

        createBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Creating...
        `;


        try {

            const response =
                await fetch(
                    '/stores/create',
                    {
                        method: 'POST',
                        body: formData
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Failed to create store'
                );

            }


            closeStoreAddModal();

            loadStores();


        } catch (error) {

            console.error(error);

            alert(
                error.message ||
                'Failed to create store'
            );

        } finally {

            createBtn.disabled = false;

            createBtn.innerHTML = `
                <i class="fa-solid fa-plus"></i>
                Create Store
            `;

        }

    }
);

const openUpdateStoreBtn =
    document.getElementById(
        'updateStoreBtn'
    );

const updateStoreModal =
    document.getElementById(
        'updateStoreModal'
    );

const closeUpdateStoreModal =
    document.getElementById(
        'closeUpdateStoreModal'
    );

const cancelUpdateStore =
    document.getElementById(
        'cancelUpdateStore'
    );

const updateStoreForm =
    document.getElementById(
        'updateStoreForm'
    );

const updateStoreId =
    document.getElementById(
        'updateStoreId'
    );

const searchStoreBtn =
    document.getElementById(
        'searchStoreBtn'
    );

const storeSearchMessage =
    document.getElementById(
        'storeSearchMessage'
    );

const updateStoreFields =
    document.getElementById(
        'updateStoreFields'
    );

const updateStoreName =
    document.getElementById(
        'updateStoreName'
    );

const updateStoreWebsite =
    document.getElementById(
        'updateStoreWebsite'
    );

const updateStoreAddress =
    document.getElementById(
        'updateStoreAddress'
    );

const updateStorePhone =
    document.getElementById(
        'updateStorePhone'
    );

const updateStoreLogo =
    document.getElementById(
        'updateStoreLogo'
    );

const updateStoreLogoPreview =
    document.getElementById(
        'updateStoreLogoPreview'
    );

const updateStoreDefaultLogo =
    document.getElementById(
        'updateStoreDefaultLogo'
    );

const updateStorePreviewName =
    document.getElementById(
        'updateStorePreviewName'
    );

const updateStorePreviewWebsite =
    document.getElementById(
        'updateStorePreviewWebsite'
    );

const submitStoreBtn =
    document.getElementById(
        'submitStoreBtn'
    );


let currentStoreId = null;

openUpdateStoreBtn.addEventListener(
    'click',
    () => {

        updateStoreModal.classList.add(
            'active'
        );

    }
);

function closeUpdateStore() {

    updateStoreModal.classList.remove(
        'active'
    );

    updateStoreForm.reset();

    updateStoreFields.style.display =
        'none';

    submitStoreBtn.disabled = true;

    updateStoreLogoPreview.src = '';

    updateStoreLogoPreview.style.display =
        'none';

    updateStoreDefaultLogo.style.display =
        'block';

    updateStorePreviewName.textContent =
        'Store name';

    updateStorePreviewWebsite.textContent =
        'Website';

    storeSearchMessage.textContent =
        '';

    currentStoreId = null;

}


closeUpdateStoreModal.addEventListener(
    'click',
    closeUpdateStore
);

cancelUpdateStore.addEventListener(
    'click',
    closeUpdateStore
);

searchStoreBtn.addEventListener(
    'click',
    async () => {

        const id =
            updateStoreId.value.trim();


        if (!id) {

            showStoreMessage(
                'Please enter store ID',
                'error'
            );

            return;
        }


        searchStoreBtn.disabled = true;

        searchStoreBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Searching...
        `;


        try {

            const response =
                await fetch(
                    `/stores/${id}`
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Store not found'
                );

            }


            const store =
                data.store || data;


            currentStoreId =
                store.id;


            updateStoreName.value =
                store.name || '';

            updateStoreWebsite.value =
                store.website || '';

            updateStoreAddress.value =
                store.address || '';

            updateStorePhone.value =
                store.phone || '';


            updateStorePreviewName.textContent =
                store.name ||
                'Store name';

            updateStorePreviewWebsite.textContent =
                store.website ||
                'Website';


            if (store.logo) {

                updateStoreLogoPreview.src = `/media/${store.logo}`;

                updateStoreLogoPreview.style.display =
                    'block';

                updateStoreDefaultLogo.style.display =
                    'none';

            } else {

                updateStoreLogoPreview.src = '';

                updateStoreLogoPreview.style.display =
                    'none';

                updateStoreDefaultLogo.style.display =
                    'block';

            }


            updateStoreFields.style.display =
                'block';

            submitStoreBtn.disabled =
                false;


            showStoreMessage(
                `Store "${store.name}" found`,
                'success'
            );


        } catch (error) {

            console.error(error);

            currentStoreId = null;

            updateStoreFields.style.display =
                'none';

            submitStoreBtn.disabled =
                true;


            showStoreMessage(
                error.message ||
                'Store not found',
                'error'
            );


        } finally {

            searchStoreBtn.disabled =
                false;

            searchStoreBtn.innerHTML = `
                <i class="fa-solid fa-magnifying-glass"></i>
                Search
            `;

        }

    }
);

updateStoreName.addEventListener(
    'input',
    () => {

        updateStorePreviewName.textContent =
            updateStoreName.value.trim() ||
            'Store name';

    }
);


updateStoreWebsite.addEventListener(
    'input',
    () => {

        updateStorePreviewWebsite.textContent =
            updateStoreWebsite.value.trim() ||
            'Website';

    }
);

updateStoreLogo.addEventListener(
    'change',
    () => {

        const file =
            updateStoreLogo.files[0];

        if (!file) {
            return;
        }


        if (file.size > 2 * 1024 * 1024) {

            alert(
                'Image size must be less than 2MB'
            );

            updateStoreLogo.value = '';

            return;
        }


        if (
            file.type !== 'image/png' &&
            file.type !== 'image/jpeg'
        ) {

            alert(
                'Only PNG and JPG images are allowed'
            );

            updateStoreLogo.value = '';

            return;
        }


        const reader =
            new FileReader();


        reader.onload = (event) => {

            updateStoreLogoPreview.src =
                event.target.result;

            updateStoreLogoPreview.style.display =
                'block';

            updateStoreDefaultLogo.style.display =
                'none';

        };


        reader.readAsDataURL(file);

    }
);

updateStoreForm.addEventListener(
    'submit',
    async (event) => {

        event.preventDefault();


        if (!currentStoreId) {
            return;
        }


        const name =
            updateStoreName.value.trim();


        if (!name) {

            updateStoreName.focus();

            return;
        }


        const formData =
            new FormData();


        formData.append(
            'name',
            name
        );

        formData.append(
            'website',
            updateStoreWebsite.value.trim()
        );

        formData.append(
            'address',
            updateStoreAddress.value.trim()
        );

        formData.append(
            'phone',
            updateStorePhone.value.trim()
        );


        if (updateStoreLogo.files[0]) {

            formData.append(
                'logo',
                updateStoreLogo.files[0]
            );

        }


        submitStoreBtn.disabled = true;

        submitStoreBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Updating...
        `;


        try {

            const response =
                await fetch(
                    `/stores/update/${currentStoreId}`,
                    {
                        method: 'PUT',
                        body: formData
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Failed to update store'
                );

            }


            closeUpdateStore();

            loadStores();


        } catch (error) {

            console.error(error);

            showStoreMessage(
                error.message ||
                'Failed to update store',
                'error'
            );


        } finally {

            submitStoreBtn.disabled = false;

            submitStoreBtn.innerHTML = `
                <i class="fa-solid fa-pen"></i>
                Update Store
            `;

        }

    }
);

function showStoreMessage(
    message,
    type
) {

    storeSearchMessage.textContent =
        message;

    storeSearchMessage.className =
        `store-search-message ${type}`;

}

const openDeleteStoreBtn =
    document.getElementById(
        'deleteStoreBtn'
    );

const deleteStoreModal =
    document.getElementById(
        'deleteStoreModal'
    );

const closeDeleteStoreModal =
    document.getElementById(
        'closeDeleteStoreModal'
    );

const cancelDeleteStore =
    document.getElementById(
        'cancelDeleteStore'
    );

const deleteStoreId =
    document.getElementById(
        'deleteStoreId'
    );

const searchDeleteStoreBtn =
    document.getElementById(
        'searchDeleteStoreBtn'
    );

const deleteStoreSearchMessage =
    document.getElementById(
        'deleteStoreSearchMessage'
    );

const deleteStoreInfo =
    document.getElementById(
        'deleteStoreInfo'
    );

const deleteStoreName =
    document.getElementById(
        'deleteStoreName'
    );

const deleteStoreFoundId =
    document.getElementById(
        'deleteStoreFoundId'
    );

const deleteStoreLogo =
    document.getElementById(
        'deleteStoreLogo'
    );

const deleteStoreDefaultLogo =
    document.getElementById(
        'deleteStoreDefaultLogo'
    );

const confirmDeleteStore =
    document.getElementById(
        'confirmDeleteStore'
    );


let storeToDelete = null;

openDeleteStoreBtn.addEventListener(
    'click',
    () => {

        deleteStoreModal.classList.add(
            'active'
        );

    }
);

function closeDeleteStore() {

    deleteStoreModal.classList.remove(
        'active'
    );

    deleteStoreId.value = '';

    deleteStoreInfo.style.display =
        'none';

    confirmDeleteStore.disabled =
        true;

    deleteStoreSearchMessage.textContent =
        '';

    storeToDelete = null;

}


closeDeleteStoreModal.addEventListener(
    'click',
    closeDeleteStore
);

cancelDeleteStore.addEventListener(
    'click',
    closeDeleteStore
);

searchDeleteStoreBtn.addEventListener(
    'click',
    async () => {

        const id =
            deleteStoreId.value.trim();


        if (!id) {

            showDeleteStoreMessage(
                'Enter store ID',
                'error'
            );

            return;
        }


        searchDeleteStoreBtn.disabled =
            true;

        searchDeleteStoreBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Searching...
        `;


        try {

            const response =
                await fetch(
                    `/stores/${id}`
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Store not found'
                );

            }


            const store =
                data.store || data;


            storeToDelete =
                store.id;


            deleteStoreName.textContent =
                store.name;

            deleteStoreFoundId.textContent =
                store.id;


            if (store.logo) {

                deleteStoreLogo.src = `/media/${store.logo}`;

                deleteStoreLogo.style.display =
                    'block';

                deleteStoreDefaultLogo.style.display =
                    'none';

            } else {

                deleteStoreLogo.src = '';

                deleteStoreLogo.style.display =
                    'none';

                deleteStoreDefaultLogo.style.display =
                    'block';

            }


            deleteStoreInfo.style.display =
                'flex';

            confirmDeleteStore.disabled =
                false;


            showDeleteStoreMessage(
                'Store found',
                'success'
            );


        } catch (error) {

            console.error(error);

            storeToDelete = null;

            deleteStoreInfo.style.display =
                'none';

            confirmDeleteStore.disabled =
                true;


            showDeleteStoreMessage(
                error.message ||
                'Store not found',
                'error'
            );


        } finally {

            searchDeleteStoreBtn.disabled =
                false;

            searchDeleteStoreBtn.innerHTML = `
                <i class="fa-solid fa-magnifying-glass"></i>
                Search
            `;

        }

    }
);

function showDeleteStoreMessage(
    message,
    type
) {

    deleteStoreSearchMessage.textContent =
        message;

    deleteStoreSearchMessage.className =
        `store-search-message ${type}`;

}

confirmDeleteStore.addEventListener(
    'click',
    async () => {

        if (!storeToDelete) {
            return;
        }


        confirmDeleteStore.disabled =
            true;

        confirmDeleteStore.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Deleting...
        `;


        try {

            const response =
                await fetch(
                    `/stores/delete/${storeToDelete}`,
                    {
                        method: 'DELETE'
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Failed to delete store'
                );

            }


            closeDeleteStore();

            loadStores();


        } catch (error) {

            console.error(error);

            showDeleteStoreMessage(
                error.message ||
                'Failed to delete store',
                'error'
            );

            confirmDeleteStore.disabled =
                false;

        } finally {

            confirmDeleteStore.innerHTML = `
                <i class="fa-solid fa-trash"></i>
                Delete Store
            `;

        }

    }
);

const storesList =
    document.getElementById(
        'storesList'
    );

const storesCount =
    document.getElementById(
        'storesCount'
    );


async function loadStores() {

    try {

        storesList.innerHTML = `
            <div class="stores-loading">
                <i class="fa-solid fa-spinner fa-spin"></i>
                Loading stores...
            </div>
        `;


        const response =
            await fetch('/stores');


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                'Failed to load stores'
            );

        }


        const stores =
            Array.isArray(data)
                ? data
                : data.stores || [];


        renderStores(stores);


    } catch (error) {

        console.error(error);

        storesList.innerHTML = `
            <div class="stores-empty">

                <i class="fa-solid fa-triangle-exclamation"></i>

                <p>
                    Failed to load stores
                </p>

            </div>
        `;

        storesCount.textContent =
            '0 stores';

    }

}

function renderStores(stores) {

    storesCount.textContent =
        `${stores.length} ${
            stores.length === 1
                ? 'store'
                : 'stores'
        }`;


    if (!stores.length) {

        storesList.innerHTML = `
            <div class="stores-empty">

                <i class="fa-solid fa-store"></i>

                <h4>
                    No stores yet
                </h4>

                <p>
                    Create your first store.
                </p>

            </div>
        `;

        return;
    }


    storesList.innerHTML =
        stores.map(store => {

            const logo =
                store.logo
                    ? `
                        <img
                            src="/media/${store.logo}"
                            alt="${store.name}"
                        >
                    `
                    : `
                        <i
                            class="fa-solid fa-store"
                        ></i>
                    `;


            const website =
                store.website
                    ? `
                        <a
                            href="${store.website}"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            ${store.website}
                        </a>
                    `
                    : `
                        <span>
                            No website
                        </span>
                    `;


            return `
                <div
                    class="store-card"
                    data-id="${store.id}"
                >

                    <div class="store-card-top">

                        <div class="store-card-logo">
                            ${logo}
                        </div>

                        <div class="store-card-name">

                            <strong>
                                ${store.name}
                            </strong>

                            <span>
                                ID: ${store.id}
                            </span>

                        </div>

                    </div>


                    <div class="store-card-info">

                        <div class="store-card-info-item">

                            <i class="fa-solid fa-globe"></i>

                            ${website}

                        </div>


                        <div class="store-card-info-item">

                            <i class="fa-solid fa-location-dot"></i>

                            <span>
                                ${
                store.address ||
                'No address'
            }
                            </span>

                        </div>


                        <div class="store-card-info-item">

                            <i class="fa-solid fa-phone"></i>

                            <span>
                                ${
                store.phone ||
                'No phone'
            }
                            </span>

                        </div>

                    </div>

                </div>
            `;

        }).join('');

}

loadStores();

async function getTotalUsers() {
    try {
        const response = await fetch('/users');

        const data = await response.json();

        const totalUsers = document.getElementById('totalUsers');
        const allUsersCount = document.getElementById('allUsersCount');

        totalUsers.textContent = data.pagination.total;
        allUsersCount.textContent = data.pagination.total;
    } catch (e) {
        console.error(e);
    }
}

getTotalUsers();

async function activeBannerUsers() {
    try {
        const response = await fetch('/users?page=1&limit=1000');

        const data = await response.json();

        const activeUserCount = data.users.filter(user => user.accountStatus === 'active').length;
        const bannedUserCount = data.users.filter(user => user.accountStatus === 'banned').length;

        console.log(activeUserCount);
        console.log(bannedUserCount);

        const activeUsers = document.getElementById('activeUsers');
        const bannedUsers = document.getElementById('bannedUsers');
        const activeUsersCount = document.getElementById('activeUsersCount');
        const bannedUsersCount = document.getElementById('bannedUsersCount');

        activeUsers.textContent = activeUserCount;
        bannedUsers.textContent = bannedUserCount;
        activeUsersCount.textContent = activeUserCount;
        bannedUsersCount.textContent = bannedUserCount;
    } catch (e) {
        console.error(e);
    }
}

activeBannerUsers();

let allUsers = [];

let currentUserFilter = 'all';

let currentUsersPage = 1;

const USERS_PER_PAGE = 10;

async function getUsers() {

    try {

        const response =
            await fetch('/users?page=1&limit=1000');


        if (!response.ok) {

            throw new Error(
                `HTTP error: ${response.status}`
            );

        }


        const data =
            await response.json();


        console.log('Users:', data);


        allUsers =
            data.users || [];


        currentUsersPage = 1;


        renderUsersPage();


    } catch (error) {

        console.error(
            'Error loading users:',
            error
        );

    }

}

function escapeHtml(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return '';

    }


    return String(value)

        .replace(
            /&/g,
            '&amp;'
        )

        .replace(
            /</g,
            '&lt;'
        )

        .replace(
            />/g,
            '&gt;'
        )

        .replace(
            /"/g,
            '&quot;'
        )

        .replace(
            /'/g,
            '&#039;'
        );

}

function capitalize(value) {

    if (!value) {

        return '';

    }


    return String(value).charAt(0).toUpperCase() +

        String(value).slice(1).toLowerCase();

}

function renderUsers(users) {

    const usersTableBody =
        document.getElementById(
            'usersTableBody'
        );


    if (!usersTableBody) {

        return;

    }


    usersTableBody.innerHTML = '';


    if (
        !users ||
        users.length === 0
    ) {

        usersTableBody.innerHTML = `

            <tr>

                <td
                    colspan="9"
                    class="users-empty"
                >

                    No users found

                </td>

            </tr>

        `;

        return;

    }


    users.forEach(user => {

        const row =
            document.createElement('tr');

        if (
            user.accountStatus === 'banned'
        ) {

            row.classList.add(
                'banned-row'
            );

        }


        row.innerHTML = `

            <td>

                <div class="table-user">

    <div class="table-user-avatar">
        ${
            user.avatar
                ? `<img 
                        class="table-user-avatar-img"
                        src="${user.avatar}" 
                        alt=""
                   >`
                : getUserInitials(user.name)
        }
    </div>

</div>


                    <div class="table-user-info">

                        <strong>

                            ${escapeHtml(
            user.name ||
            'Unknown'
        )}

                        </strong>

                    </div>

                </div>

            </td>


            <!-- EMAIL -->

            <td>

                ${escapeHtml(
            user.email || '-'
        )}

            </td>


            <td>

                ${formatDate(
            user.birthDate
        )}

            </td>

            <td>

                <span
                    class="user-status
                    ${getStatusClass(
            user.status
        )}"
                >

                    ${escapeHtml(
            capitalize(
                user.status ||
                'offline'
            )
        )}

                </span>

            </td>

            <td>

                <span
                    class="account-status
                    ${getAccountStatusClass(
            user.accountStatus
        )}"
                >

                    ${escapeHtml(
            capitalize(
                user.accountStatus ||
                'active'
            )
        )}

                </span>

            </td>

            <td>

                <span
                    class="user-role
                    ${getRoleClass(
            user.role
        )}"
                >

                    ${escapeHtml(
            capitalize(
                user.role ||
                'user'
            )
        )}

                </span>

            </td>

            <td>

                ${formatDate(
            user.createdAt
        )}

            </td>

            <td>

                ${escapeHtml(
            user.phoneNumber || '-'
        )}

            </td>

            <td>

                <button
                    class="user-action-btn"
                    type="button"
                    data-user-id="${escapeHtml(
            user.id
        )}"
                    title="Actions"
                >

                    <i
                        class="fa-solid fa-ellipsis"
                    ></i>

                </button>

            </td>

        `;


        usersTableBody.appendChild(row);

    });

}

function getFilteredUsers() {
    if (
        currentUserFilter === 'all'
    ) {

        return allUsers;

    }

    if (
        currentUserFilter === 'active'
    ) {

        return allUsers.filter(
            user =>
                user.accountStatus === 'active'
        );

    }

    if (
        currentUserFilter === 'banned'
    ) {

        return allUsers.filter(
            user =>
                user.accountStatus === 'banned'
        );

    }


    return allUsers;

}

function applyUserFilter() {
    currentUsersPage = 1;


    renderUsersPage();

}

function renderUsersPage() {

    const filteredUsers =
        getFilteredUsers();


    const total =
        filteredUsers.length;

    const totalPages =
        Math.ceil(
            total / USERS_PER_PAGE
        );

    if (total === 0) {

        currentUsersPage = 1;


        renderUsers([]);


        renderPagination({

            total: 0,

            page: 1,

            limit: USERS_PER_PAGE,

            totalPages: 0

        });


        return;

    }


    if (
        currentUsersPage > totalPages
    ) {

        currentUsersPage =
            totalPages;

    }


    if (
        currentUsersPage < 1
    ) {

        currentUsersPage = 1;

    }

    const startIndex =
        (
            currentUsersPage - 1
        ) * USERS_PER_PAGE;

    const endIndex =
        startIndex + USERS_PER_PAGE;

    const usersForPage =
        filteredUsers.slice(
            startIndex,
            endIndex
        );

    renderUsers(
        usersForPage
    );

    renderPagination({

        total,

        page: currentUsersPage,

        limit: USERS_PER_PAGE,

        totalPages

    });

}

const userTabs =
    document.querySelectorAll(
        '.user-tab'
    );


userTabs.forEach(tab => {

    tab.addEventListener(
        'click',
        () => {
            userTabs.forEach(item => {

                item.classList.remove(
                    'active'
                );

            });

            tab.classList.add(
                'active'
            );

            currentUserFilter =
                tab.dataset.status;

            applyUserFilter();

        }
    );

});

function formatDate(date) {

    if (!date) {

        return '-';

    }


    const parsedDate =
        new Date(date);


    if (
        isNaN(
            parsedDate.getTime()
        )
    ) {

        return '-';

    }


    return parsedDate.toLocaleDateString(
        'en-US',
        {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        }
    );

}

function getStatusClass(status) {

    switch (status) {

        case 'online':

            return 'online';


        case 'offline':

            return 'offline';


        default:

            return 'verify';

    }

}

function getAccountStatusClass(
    status
) {

    switch (status) {

        case 'active':

            return 'active';


        case 'banned':

            return 'banned';


        case 'pending':

            return 'pending';


        default:

            return 'active';

    }

}

function getRoleClass(role) {

    switch (role) {

        case 'admin':

            return 'admin';


        default:

            return 'user';

    }

}

function getUserInitials(name) {

    if (!name) {

        return '?';

    }


    const words =
        name.trim().split(/\s+/);

    if (
        words.length === 1
    ) {

        return words[0]
            .charAt(0)
            .toUpperCase();

    }

    return (

        words[0]
            .charAt(0) +

        words[1]
            .charAt(0)

    ).toUpperCase();

}

function renderPagination(
    pagination
) {

    const paginationContainer =
        document.getElementById(
            'usersPagination'
        );


    const paginationInfo =
        document.getElementById(
            'usersPaginationInfo'
        );


    if (
        !paginationContainer ||
        !paginationInfo
    ) {

        return;

    }


    paginationContainer.innerHTML = '';


    const {
        total,
        page,
        limit,
        totalPages
    } = pagination;

    const start =
        total === 0

            ? 0

            : (
            (page - 1) *
            limit
        ) + 1;

    const end =
        Math.min(
            page * limit,
            total
        );

    paginationInfo.textContent =
        `Showing ${start} to ${end} of ${total} users`;

    const previousButton =
        document.createElement(
            'button'
        );


    previousButton.type =
        'button';


    previousButton.innerHTML =
        '<i class="fa-solid fa-chevron-left"></i>';


    previousButton.disabled =
        page === 1 ||
        totalPages === 0;


    previousButton.addEventListener(
        'click',
        () => {

            if (
                currentUsersPage > 1
            ) {

                currentUsersPage--;

                renderUsersPage();

            }

        }
    );


    paginationContainer.appendChild(
        previousButton
    );

    if (
        totalPages > 0
    ) {

        for (
            let i = 1;
            i <= totalPages;
            i++
        ) {

            const pageButton =
                document.createElement(
                    'button'
                );


            pageButton.type =
                'button';


            pageButton.textContent =
                i;

            if (
                i === currentUsersPage
            ) {

                pageButton.classList.add(
                    'active'
                );

            }


            pageButton.addEventListener(
                'click',
                () => {

                    currentUsersPage =
                        i;


                    renderUsersPage();

                }
            );


            paginationContainer.appendChild(
                pageButton
            );

        }

    }

    const nextButton =
        document.createElement(
            'button'
        );


    nextButton.type =
        'button';


    nextButton.innerHTML =
        '<i class="fa-solid fa-chevron-right"></i>';


    nextButton.disabled =
        currentUsersPage === totalPages ||
        totalPages === 0;


    nextButton.addEventListener(
        'click',
        () => {

            if (
                currentUsersPage <
                totalPages
            ) {

                currentUsersPage++;


                renderUsersPage();

            }

        }
    );


    paginationContainer.appendChild(
        nextButton
    );

}

getUsers();

const userDetailsModal =
    document.getElementById('userDetailsModal');

const closeUserDetailsModal =
    document.getElementById('closeUserDetailsModal');

const userDetailsLoading =
    document.getElementById('userDetailsLoading');

const userDetailsContent =
    document.getElementById('userDetailsContent');


let selectedUser = null;

document.addEventListener('click', async (event) => {

    const button =
        event.target.closest('.user-action-btn');


    if (!button) {
        return;
    }


    const userId =
        button.dataset.userId;


    if (!userId) {
        console.error('User ID not found');
        return;
    }


    await openUserDetailsModal(userId);

});

async function openUserDetailsModal(userId) {
    userDetailsModal.classList.add('active');

    userDetailsLoading.classList.add('active');

    userDetailsContent.classList.add('hidden');


    try {

        const response = await fetch(
            `/users/byId/${userId}`
        );


        if (!response.ok) {

            throw new Error(
                `HTTP error: ${response.status}`
            );

        }


        const data =
            await response.json();

        const user =
            data.userData || data;

        console.log(data);


        selectedUser = user;


        renderUserDetails(user);

        userDetailsLoading.classList.remove(
            'active'
        );

        userDetailsContent.classList.remove(
            'hidden'
        );


    } catch (error) {

        console.error(
            'Error loading user:',
            error
        );


        userDetailsLoading.classList.remove(
            'active'
        );


        userDetailsContent.innerHTML = `

            <div class="user-search-empty">

                <i class="fa-solid fa-circle-exclamation"></i>

                <p>
                    Failed to load user information
                </p>

            </div>

        `;

        userDetailsContent.classList.remove(
            'hidden'
        );

    }

}

function renderUserDetails(user) {
    document.getElementById(
        'userDetailsName'
    ).textContent =
        user.name || 'Unknown User';


    document.getElementById(
        'userDetailsId'
    ).textContent =
        user.id || '-';


    document.getElementById(
        'userDetailsAccountId'
    ).textContent =
        user.id || '-';


    document.getElementById(
        'userDetailsEmail'
    ).textContent =
        user.email || '-';


    document.getElementById(
        'userDetailsEmailCard'
    ).textContent =
        user.email || '-';


    document.getElementById(
        'userDetailsPhone'
    ).textContent =
        user.phoneNumber || 'Not provided';


    document.getElementById(
        'userDetailsBirthDate'
    ).textContent =
        user.birthDate
            ? new Date(
                user.birthDate
            ).toLocaleDateString()
            : 'Not provided';


    document.getElementById(
        'userDetailsCreatedAt'
    ).textContent =
        user.createdAt
            ? new Date(
                user.createdAt
            ).toLocaleDateString()
            : '-';

    document.getElementById(
        'userDetailsRole'
    ).textContent =
        user.role || 'User';


    document.getElementById(
        'userDetailsAccountRole'
    ).textContent =
        user.role || 'User';


    const status =
        document.getElementById(
            'userDetailsStatus'
        );


    const accountStatus =
        document.getElementById(
            'userDetailsAccountStatus'
        );

    const userStatus =
        user.status || 'pending';


    const userAccountStatus =
        user.accountStatus || 'active';

    status.textContent =
        userStatus;

    status.classList.remove(
        'active',
        'pending',
        'banned'
    );

    status.classList.add(
        userStatus
    );

    accountStatus.textContent =
        userAccountStatus;


    accountStatus.classList.remove(
        'active',
        'banned'
    );


    accountStatus.classList.add(
        userAccountStatus
    );


    const banUserBtnText =
        document.getElementById(
            'banUserBtnText'
        );


    const isBanned =
        userAccountStatus === 'banned';


    banUserBtnText.textContent =
        isBanned
            ? 'Unban User'
            : 'Ban User';


    const banUserBtn =
        document.getElementById(
            'banUserBtn'
        );


    if (banUserBtn) {

        banUserBtn.onclick = async (e) => {

            e.preventDefault();


            if (!user || !user.id) {
                return;
            }


            try {

                const response =
                    await fetch(
                        '/users/banned',
                        {
                            method: 'POST',

                            headers: {
                                'Content-Type':
                                    'application/json'
                            },

                            body: JSON.stringify({
                                id: user.id
                            })
                        }
                    );


                if (!response.ok) {

                    throw new Error(
                        `HTTP error: ${response.status}`
                    );

                }


                const data =
                    await response.json();


                console.log(data);

                if (data.user) {

                    user.accountStatus =
                        data.user.accountStatus;

                } else if (data.accountStatus) {

                    user.accountStatus =
                        data.accountStatus;

                } else {
                    user.accountStatus =
                        user.accountStatus === 'banned'
                            ? 'active'
                            : 'banned';

                }

                const accountStatus =
                    document.getElementById(
                        'userDetailsAccountStatus'
                    );


                if (accountStatus) {

                    accountStatus.textContent =
                        user.accountStatus;


                    accountStatus.classList.remove(
                        'active',
                        'banned'
                    );


                    accountStatus.classList.add(
                        user.accountStatus
                    );

                }

                if (banUserBtnText) {

                    banUserBtnText.textContent =
                        user.accountStatus === 'banned'
                            ? 'Unban User'
                            : 'Ban User';

                }

                closeUserDetailsModalFunc();

                if (typeof getUsers === 'function') {

                    await getUsers();

                }

                if (typeof getTotalUsers === 'function') {

                    getTotalUsers();
                }

                if (typeof activeBannerUsers === 'function') {

                    activeBannerUsers();
                }


            } catch (error) {

                console.error(
                    'Error changing account status:',
                    error
                );

            }

        };

    }

    const deleteUserBtn =
        document.getElementById('deleteUserBtn');


    if (deleteUserBtn) {

        deleteUserBtn.onclick = async (e) => {

            e.preventDefault();


            if (!user || !user.id) {
                return;
            }


            try {

                const response =
                    await fetch(
                        '/users/delete',
                        {
                            method: 'DELETE',

                            headers: {
                                'Content-Type':
                                    'application/json'
                            },

                            body: JSON.stringify({
                                id: user.id
                            })
                        }
                    );


                if (!response.ok) {

                    throw new Error(
                        `HTTP error: ${response.status}`
                    );

                }


                const data =
                    await response.json();


                console.log(data);

                allUsers =
                    allUsers.filter(
                        currentUser =>
                            currentUser.id !== user.id
                    );

                closeUserDetailsModalFunc();

                if (typeof renderUsers === 'function') {

                    renderUsers(allUsers);

                }

                if (typeof getTotalUsers === 'function') {

                    getTotalUsers();
                }

                if (typeof activeBannerUsers === 'function') {

                    activeBannerUsers();
                }

                if (typeof renderPagination === 'function') {

                    const total =
                        allUsers.length;

                    const totalPages =
                        Math.ceil(
                            total / USERS_PER_PAGE
                        );


                    renderPagination({
                        total: total,
                        page: 1,
                        limit: USERS_PER_PAGE,
                        totalPages: totalPages
                    });

                }


            } catch (error) {

                console.error(
                    'Error deleting user:',
                    error
                );

            }

        };

    }

    const avatarImage =
        document.getElementById(
            'userDetailsAvatarImage'
        );


    const initials =
        document.getElementById(
            'userDetailsInitials'
        );


    if (user.avatar) {

        avatarImage.src =
            `${user.avatar}`;


        avatarImage.classList.add(
            'has-avatar'
        );


        initials.classList.add(
            'hidden'
        );

    } else {

        avatarImage.removeAttribute(
            'src'
        );


        avatarImage.classList.remove(
            'has-avatar'
        );


        initials.textContent =
            getUserInitials(
                user.name || 'U'
            );


        initials.classList.remove(
            'hidden'
        );

    }

}

function closeUserDetailsModalFunc() {

    userDetailsModal.classList.remove(
        'active'
    );

    selectedUser = null;

}


closeUserDetailsModal.addEventListener(
    'click',
    closeUserDetailsModalFunc
);


userDetailsModal.addEventListener(
    'click',
    (event) => {

        if (
            event.target ===
            userDetailsModal
        ) {

            closeUserDetailsModalFunc();

        }

    }
);

const usersSearch =
    document.getElementById('usersSearch');


if (usersSearch) {

    usersSearch.addEventListener('input', (event) => {

        const searchValue =
            event.target.value
                .trim()
                .toLowerCase();

        if (!searchValue) {

            renderUsersPage(1);

            return;
        }

        const filteredUsers =
            allUsers.filter((user) => {

                const name =
                    String(user.name || '')
                        .toLowerCase();

                const email =
                    String(user.email || '')
                        .toLowerCase();

                const phone =
                    String(user.phoneNumber || '')
                        .toLowerCase();

                const id =
                    String(user.id || '')
                        .toLowerCase();


                return (
                    name.includes(searchValue) ||
                    email.includes(searchValue) ||
                    phone.includes(searchValue) ||
                    id.includes(searchValue)
                );

            });

        renderUsers(filteredUsers);

        renderPagination({

            total: filteredUsers.length,

            page: 1,

            limit: USERS_PER_PAGE,

            totalPages:
                Math.max(
                    1,
                    Math.ceil(
                        filteredUsers.length /
                        USERS_PER_PAGE
                    )
                )

        });

    });

}

const usersFilterBtn =
    document.getElementById('usersFilterBtn');

const usersFilterWrapper =
    document.querySelector('.users-filter-wrapper');

if (usersFilterBtn) {

    usersFilterBtn.addEventListener('click', (e) => {

        e.stopPropagation();

        usersFilterWrapper.classList.toggle('open');

    });

}

document.addEventListener('click', (e) => {

    if (
        usersFilterWrapper &&
        !usersFilterWrapper.contains(e.target)
    ) {

        usersFilterWrapper.classList.remove('open');

    }

});

const filterOptions =
    document.querySelectorAll('.users-filter-option');


filterOptions.forEach(option => {

    option.addEventListener('click', () => {

        currentUserFilter =
            option.dataset.filter;

        filterOptions.forEach(item => {
            item.classList.remove('active');
        });

        option.classList.add('active');

        usersFilterWrapper.classList.remove('open');

        applyUsersFilters();

    });

});

function applyUsersFilters() {

    let filteredUsers = [...allUsers];

    switch (currentUserFilter) {

        case 'active':

            filteredUsers = filteredUsers.filter(user => {

                return (
                    user.status === 'active' ||
                    user.isActive === true ||
                    user.isActive === 1
                );

            });

            break;


        case 'banned':

            filteredUsers = filteredUsers.filter(user => {

                return (
                    user.status === 'banned' ||
                    user.isBanned === true ||
                    user.isBanned === 1
                );

            });

            break;


        case 'admins':

            filteredUsers = filteredUsers.filter(user => {

                return (
                    user.role &&
                    user.role.toLowerCase() === 'admin'
                );

            });

            break;


        case 'users':

            filteredUsers = filteredUsers.filter(user => {

                return (
                    !user.role ||
                    user.role.toLowerCase() !== 'admin'
                );

            });

            break;


        case 'all':
        default:

            break;

    }

    const searchInput =
        document.getElementById('usersSearch');

    const searchValue =
        searchInput
            ? searchInput.value.trim().toLowerCase()
            : '';


    if (searchValue) {

        filteredUsers = filteredUsers.filter(user => {

            const name =
                String(user.name || '').toLowerCase();

            const email =
                String(user.email || '').toLowerCase();

            const phone =
                String(user.phone || '').toLowerCase();

            return (
                name.includes(searchValue) ||
                email.includes(searchValue) ||
                phone.includes(searchValue)
            );

        });

    }

    const sortSelect =
        document.getElementById('usersSort');

    const sortType =
        sortSelect
            ? sortSelect.value
            : 'newest';


    filteredUsers.sort((a, b) => {

        switch (sortType) {

            case 'newest':

                return (
                    new Date(b.createdAt || 0) -
                    new Date(a.createdAt || 0)
                );


            case 'oldest':

                return (
                    new Date(a.createdAt || 0) -
                    new Date(b.createdAt || 0)
                );


            case 'name-asc':

                return String(a.name || '')
                    .localeCompare(
                        String(b.name || ''),
                        undefined,
                        {
                            sensitivity: 'base'
                        }
                    );


            case 'name-desc':

                return String(b.name || '')
                    .localeCompare(
                        String(a.name || ''),
                        undefined,
                        {
                            sensitivity: 'base'
                        }
                    );


            default:

                return 0;

        }

    });

    window.filteredUsers =
        filteredUsers;

    currentUsersPage = 1;

    renderUsersPage();

}

const usersSort =
    document.getElementById('usersSort');


if (usersSort) {

    usersSort.addEventListener('change', () => {

        applyUsersFilters();

    });

}

function updateUsersFilterCounts() {

    const all =
        allUsers.length;


    const active =
        allUsers.filter(user => {

            return (
                user.status === 'active' ||
                user.isActive === true ||
                user.isActive === 1
            );

        }).length;


    const banned =
        allUsers.filter(user => {

            return (
                user.status === 'banned' ||
                user.isBanned === true ||
                user.isBanned === 1
            );

        }).length;


    const admins =
        allUsers.filter(user => {

            return (
                user.role &&
                user.role.toLowerCase() === 'admin'
            );

        }).length;


    const regularUsers =
        all - admins;


    const allCount =
        document.getElementById('filterAllCount');

    const activeCount =
        document.getElementById('filterActiveCount');

    const bannedCount =
        document.getElementById('filterBannedCount');

    const adminsCount =
        document.getElementById('filterAdminsCount');

    const usersCount =
        document.getElementById('filterUsersCount');


    if (allCount)
        allCount.textContent = all;

    if (activeCount)
        activeCount.textContent = active;

    if (bannedCount)
        bannedCount.textContent = banned;

    if (adminsCount)
        adminsCount.textContent = admins;

    if (usersCount)
        usersCount.textContent = regularUsers;

}

let allProducts = [];
let currentProducts = [];
let currentProductPage = 1;
const PRODUCTS_PER_PAGE = 12;
let productBrands = [];
let productCategories = [];
let selectedProductId = null;
const productsPage = document.getElementById('productsPage');
const productsList = document.getElementById('productsList');
const productsCount = document.getElementById('productsCount');
const productsSearch = document.getElementById('productsSearch');
const productsSort = document.getElementById('productsSort');
const productsEmpty = document.getElementById('productsEmpty');
const productsPagination = document.getElementById('productsPagination');
const productsPaginationInfo = document.getElementById('productsPaginationInfo');
async function getProducts() {
    try {
        const response = await fetch('/products');
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        console.log('Products:', data);
        if (Array.isArray(data)) {
            allProducts = data;
        } else if (Array.isArray(data.products)) {
            allProducts = data.products;
        } else if (Array.isArray(data.data)) {
            allProducts = data.data;
        } else {
            allProducts = [];
        }
        currentProducts = [...allProducts];
        updateProductsCount();
        applyProductsFilters();
    } catch (error) {
        console.error('Error loading products:', error);
    }
}
async function getProductBrands() {
    try {
        const response = await fetch('/brands');
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        console.log('Brands:', data);
        if (Array.isArray(data)) {
            productBrands = data;
        } else if (Array.isArray(data.brands)) {
            productBrands = data.brands;
        } else if (Array.isArray(data.data)) {
            productBrands = data.data;
        } else {
            productBrands = [];
        }
        renderBrandSelects();
    } catch (error) {
        console.error('Error loading brands:', error);
    }
}
async function getProductCategories() {
    try {
        const response = await fetch('/categories');
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        console.log('Categories:', data);
        if (Array.isArray(data)) {
            productCategories = data;
        } else if (Array.isArray(data.categories)) {
            productCategories = data.categories;
        } else if (Array.isArray(data.data)) {
            productCategories = data.data;
        } else {
            productCategories = [];
        }
        renderCategorySelects();
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}
function renderBrandSelects() {
    const selects = [document.getElementById('productBrand'), document.getElementById('updateProductBrand')];
    selects.forEach(select => {
        if (!select) return;
        select.innerHTML = ` <option value=""> Select brand </option> `;
        productBrands.forEach(brand => {
            const option = document.createElement('option');
            option.value = brand.id;
            option.textContent = brand.name || `Brand #${brand.id}`;
            select.appendChild(option);
        });
    });
}
function renderCategorySelects() {
    const selects = [document.getElementById('productCategory'), document.getElementById('updateProductCategory')];
    selects.forEach(select => {
        if (!select) return;
        select.innerHTML = ` <option value=""> Select category </option> `;
        productCategories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name || `Category #${category.id}`;
            select.appendChild(option);
        });
    });
}
function getBrandName(brandId) {
    const brand = productBrands.find(item => Number(item.id) === Number(brandId));
    return brand ? brand.name : `Brand #${brandId}`;
}
function getCategoryName(categoryId) {
    const category = productCategories.find(item => Number(item.id) === Number(categoryId));
    return category ? category.name : `Category #${categoryId}`;
}
function getProductImage(image) {
    if (!image) {
        return null;
    }
    if (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('/')) {
        return image;
    }
    return `/media/${image}`;
}
function escapeProductHtml(value) {
    if (value === null || value === undefined) {
        return '';
    }
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

async function renderProducts(products) {

    if (!productsList) {
        return;
    }


    productsList.innerHTML = '';


    if (!products.length) {

        if (productsEmpty) {
            productsEmpty.style.display = 'block';
        }

        return;
    }


    if (productsEmpty) {
        productsEmpty.style.display = 'none';
    }

    const productsWithImages = await Promise.all(
        products.map(async (product) => {

            let additionalImages = [];


            try {

                const response =
                    await fetch(
                        `/product-images/${product.id}`
                    );


                if (response.ok) {

                    const data =
                        await response.json();


                    additionalImages =
                        data.images || [];

                }

            } catch (error) {

                console.error(
                    `Error loading images for product #${product.id}:`,
                    error
                );

            }


            return {
                product,
                additionalImages
            };

        })
    );

    productsWithImages.forEach(
        ({product, additionalImages}) => {

            const title =
                escapeProductHtml(
                    product.title || 'Untitled product'
                );


            const description =
                escapeProductHtml(
                    product.description || 'No description'
                );


            const price =
                Number(product.price || 0)
                    .toFixed(2);


            const brandName =
                escapeProductHtml(
                    getBrandName(product.brandId)
                );


            const categoryName =
                escapeProductHtml(
                    getCategoryName(product.categoryId)
                );

            const images = [];


            if (product.image) {

                images.push(
                    getProductImage(product.image)
                );

            }


            additionalImages.forEach(
                (item) => {

                    if (item.image) {

                        const image =
                            getProductImage(
                                item.image
                            );

                        if (!images.includes(image)) {

                            images.push(image);

                        }

                    }

                }
            );

            if (images.length === 0) {

                images.push(
                    '/image/default-product.png'
                );

            }

            const imagesHTML =
                images
                    .map(
                        (image, index) => {

                            return `
                                <img
                                    class="product-gallery-image ${
                                index === 0
                                    ? 'active'
                                    : ''
                            }"
                                    src="${escapeProductHtml(image)}"
                                    alt="${title}"
                                    data-index="${index}"
                                    onerror="this.src='/image/default-product.png';"
                                >
                            `;

                        }
                    )
                    .join('');

            const arrowsHTML =
                images.length > 1
                    ? `

                        <button
                            type="button"
                            class="product-gallery-arrow product-gallery-prev"
                            aria-label="Previous image"
                        >
                            <i class="fa-solid fa-chevron-left"></i>
                        </button>


                        <button
                            type="button"
                            class="product-gallery-arrow product-gallery-next"
                            aria-label="Next image"
                        >
                            <i class="fa-solid fa-chevron-right"></i>
                        </button>

                    `
                    : '';

            const dotsHTML =
                images.length > 1
                    ? `

                        <div class="product-gallery-dots">

                            ${images
                        .map(
                            (_, index) => {

                                return `
                                            <button
                                                type="button"
                                                class="product-gallery-dot ${
                                    index === 0
                                        ? 'active'
                                        : ''
                                }"
                                                data-index="${index}"
                                                aria-label="Image ${index + 1}"
                                            ></button>
                                        `;

                            }
                        )
                        .join('')}

                        </div>

                    `
                    : '';

            const card =
                document.createElement('div');


            card.className =
                'product-card';


            card.dataset.id =
                product.id;


            card.innerHTML = `

                <div class="product-card-image">

                    <div
                        class="product-gallery"
                        data-current="0"
                    >

                        <div class="product-gallery-images">

                            ${imagesHTML}

                        </div>


                        ${arrowsHTML}


                        ${dotsHTML}

                    </div>

                </div>


                <div class="product-card-body">

                    <h4 class="product-card-title">
                        ${title}
                    </h4>


                    <p class="product-card-description">
                        ${description}
                    </p>


                    <div class="product-card-meta">

                        <span class="product-card-price">
                            $${price}
                        </span>


                        <span
                            class="product-card-category"
                            title="${categoryName}"
                        >
                            ${categoryName}
                        </span>

                    </div>


                    <div class="product-card-footer">

                        <span class="product-card-brand">
                            ${brandName}
                        </span>


                        <span class="product-card-id">
                            #${product.id}
                        </span>

                    </div>

                </div>

            `;


            productsList.appendChild(card);
            card.addEventListener('click', (event) => {
                if (event.target.closest('.product-gallery-arrow') || event.target.closest('.product-gallery-dot')) {
                    return;
                }
                openViewSpecificationModal(product.id);
            });

        }
    );

    initProductGalleries();

}

function initProductGalleries() {

    const galleries =
        document.querySelectorAll(
            '.product-gallery'
        );


    galleries.forEach((gallery) => {

        const images =
            gallery.querySelectorAll(
                '.product-gallery-image'
            );


        const dots =
            gallery.querySelectorAll(
                '.product-gallery-dot'
            );


        const previousButton =
            gallery.querySelector(
                '.product-gallery-prev'
            );


        const nextButton =
            gallery.querySelector(
                '.product-gallery-next'
            );

        if (images.length <= 1) {
            return;
        }


        let currentIndex = 0;


        function showImage(index) {
            if (index >= images.length) {

                index = 0;

            }

            if (index < 0) {

                index =
                    images.length - 1;

            }


            currentIndex = index;

            images.forEach(
                (image, imageIndex) => {

                    image.classList.toggle(
                        'active',
                        imageIndex === currentIndex
                    );

                }
            );

            dots.forEach(
                (dot, dotIndex) => {

                    dot.classList.toggle(
                        'active',
                        dotIndex === currentIndex
                    );

                }
            );


            gallery.dataset.current =
                currentIndex;

        }

        if (previousButton) {

            previousButton.addEventListener(
                'click',
                (event) => {

                    event.stopPropagation();

                    showImage(
                        currentIndex - 1
                    );

                }
            );

        }

        if (nextButton) {

            nextButton.addEventListener(
                'click',
                (event) => {

                    event.stopPropagation();

                    showImage(
                        currentIndex + 1
                    );

                }
            );

        }

        dots.forEach(
            (dot, index) => {

                dot.addEventListener(
                    'click',
                    (event) => {

                        event.stopPropagation();

                        showImage(index);

                    }
                );

            }
        );

        gallery.addEventListener(
            'wheel',
            (event) => {

                event.preventDefault();


                if (event.deltaY > 0) {

                    showImage(
                        currentIndex + 1
                    );

                } else {

                    showImage(
                        currentIndex - 1
                    );

                }

            },
            {
                passive: false
            }
        );

    });

}

function applyProductsFilters() {
    let filtered = [...allProducts];
    const search = productsSearch ? productsSearch.value.trim().toLowerCase() : '';
    if (search) {
        filtered = filtered.filter(product => {
            const title = String(product.title || '').toLowerCase();
            const description = String(product.description || '').toLowerCase();
            const brand = String(getBrandName(product.brandId)).toLowerCase();
            const category = String(getCategoryName(product.categoryId)).toLowerCase();
            return (title.includes(search) || description.includes(search) || brand.includes(search) || category.includes(search));
        });
    }
    sortProducts(filtered);
    currentProducts = filtered;
    currentProductPage = 1;
    renderProductsPage();
}
function sortProducts(products) {
    const sort = productsSort ? productsSort.value : 'newest';
    switch (sort) {
        case 'newest':
            products.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
            break;
        case 'oldest':
            products.sort((a, b) => Number(a.id || 0) - Number(b.id || 0));
            break;
        case 'price-high':
            products.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
            break;
        case 'price-low':
            products.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
            break;
        case 'name':
            products.sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
            break;
    }
}
function renderProductsPage() {
    const total = currentProducts.length;
    const totalPages = Math.ceil(total / PRODUCTS_PER_PAGE);
    if (totalPages > 0 && currentProductPage > totalPages) {
        currentProductPage = totalPages;
    }
    const start = (currentProductPage - 1) * PRODUCTS_PER_PAGE;
    const end = start + PRODUCTS_PER_PAGE;
    const pageProducts = currentProducts.slice(start, end);
    renderProducts(pageProducts);
    renderProductsPagination(totalPages, total);
}
function updateProductsCount() {
    if (!productsCount) return;
    const count = allProducts.length;
    productsCount.textContent = `${count} ${count === 1 ? 'product' : 'products'}`;
}
function renderProductsPagination(totalPages, total) {
    if (!productsPagination) return;
    productsPagination.innerHTML = '';
    if (productsPaginationInfo) {
        if (total === 0) {
            productsPaginationInfo.textContent = 'Showing 0 products';
        } else {
            const start = (currentProductPage - 1) * PRODUCTS_PER_PAGE + 1;
            const end = Math.min(currentProductPage * PRODUCTS_PER_PAGE, total);
            productsPaginationInfo.textContent = `Showing ${start}–${end} of ${total} products`;
        }
    }
    if (totalPages <= 1) {
        return;
    }
    const previous = document.createElement('button');
    previous.type = 'button';
    previous.className = 'products-page-btn';
    previous.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
    previous.disabled = currentProductPage === 1;
    previous.addEventListener('click', () => {
        if (currentProductPage > 1) {
            currentProductPage--;
            renderProductsPage();
        }
    });
    productsPagination.appendChild(previous);
    for (let page = 1; page <= totalPages; page++) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'products-page-btn';
        if (page === currentProductPage) {
            button.classList.add('active');
        }
        button.textContent = page;
        button.addEventListener('click', () => {
            currentProductPage = page;
            renderProductsPage();
        });
        productsPagination.appendChild(button);
    }
    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'products-page-btn';
    next.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
    next.disabled = currentProductPage === totalPages;
    next.addEventListener('click', () => {
        if (currentProductPage < totalPages) {
            currentProductPage++;
            renderProductsPage();
        }
    });
    productsPagination.appendChild(next);
}
if (productsSearch) {
    productsSearch.addEventListener('input', () => {
        applyProductsFilters();
    });
}
if (productsSort) {
    productsSort.addEventListener('change', () => {
        applyProductsFilters();
    });
}
const productModal = document.getElementById('productModal');
const addProductBtn = document.getElementById('addProductBtn');
const closeProductModal = document.getElementById('closeProductModal');
const cancelProduct = document.getElementById('cancelProduct');

function openProductModal() {
    if (!productModal) return;
    productModal.classList.add('active');
}

function closeAddProductModal() {
    if (!productModal) return;
    productModal.classList.remove('active');
}

if (addProductBtn) {
    addProductBtn.addEventListener('click', () => {
        openProductModal();
    });
}
if (closeProductModal) {
    closeProductModal.addEventListener('click', closeAddProductModal);
}
if (cancelProduct) {
    cancelProduct.addEventListener('click', closeAddProductModal);
}
const productImage = document.getElementById('productImage');
const productImagePreview = document.getElementById('productImagePreview');
const productDefaultImage = document.getElementById('productDefaultImage');
if (productImage) {
    productImage.addEventListener('change', () => {
        const file = productImage.files[0];
        if (!file) {
            return;
        }
        const reader = new FileReader();
        reader.onload = event => {
            if (productImagePreview) {
                productImagePreview.src = event.target.result;
                productImagePreview.style.display = 'block';
            }
            if (productDefaultImage) {
                productDefaultImage.style.display = 'none';
            }
        };
        reader.readAsDataURL(file);
    });
}
const productTitle = document.getElementById('productTitle');
const productPrice = document.getElementById('productPrice');
const productPreviewTitle = document.getElementById('productPreviewTitle');
const productPreviewPrice = document.getElementById('productPreviewPrice');
if (productTitle) {
    productTitle.addEventListener('input', () => {
        if (productPreviewTitle) {
            productPreviewTitle.textContent = productTitle.value.trim() || 'Product title';
        }
    });
}
if (productPrice) {
    productPrice.addEventListener('input', () => {
        const value = Number(productPrice.value || 0);
        if (productPreviewPrice) {
            productPreviewPrice.textContent = `$${value.toFixed(2)}`;
        }
    });
}
const productForm = document.getElementById('productForm');
if (productForm) {
    productForm.addEventListener('submit', async event => {
        event.preventDefault();
        const submitButton = document.getElementById('createProduct');
        try {
            if (submitButton) {
                submitButton.disabled = true;
            }
            const formData = new FormData(productForm);
            const brandSelect = document.getElementById('productBrand');
            const categorySelect = document.getElementById('productCategory');

            const brandId = brandSelect.options[
                brandSelect.selectedIndex
                ].textContent.trim();

            const categoryId = categorySelect.options[
                categorySelect.selectedIndex
                ].textContent.trim();

            console.log(brandId);
            console.log(categoryId);

            formData.set('brand', brandId);
            formData.set('category', categoryId);
            const response = await fetch('/products/create', {method: 'POST', body: formData});
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || `HTTP error: ${response.status}`);
            }
            console.log('Product created:', data);
            productForm.reset();
            if (productImagePreview) {
                productImagePreview.src = '';
                productImagePreview.style.display = 'none';
            }
            if (productDefaultImage) {
                productDefaultImage.style.display = 'block';
            }
            closeAddProductModal();
            await getProducts();
        } catch (error) {
            console.error('Error creating product:', error);
            alert(error.message || 'Failed to create product');
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
}
const updateProductModal = document.getElementById('updateProductModal');
const updateProductBtn = document.getElementById('updateProductBtn');
const closeUpdateProductModal = document.getElementById('closeUpdateProductModal');
const cancelUpdateProduct = document.getElementById('cancelUpdateProduct');

function openUpdateProductModal() {
    if (!updateProductModal) return;
    updateProductModal.classList.add('active');
}

function closeUpdateModal() {
    if (!updateProductModal) return;
    updateProductModal.classList.remove('active');
}

if (updateProductBtn) {
    updateProductBtn.addEventListener('click', () => {
        openUpdateProductModal();
    });
}
if (closeUpdateProductModal) {
    closeUpdateProductModal.addEventListener('click', closeUpdateModal);
}
if (cancelUpdateProduct) {
    cancelUpdateProduct.addEventListener('click', closeUpdateModal);
}
const updateProductId = document.getElementById('updateProductId');
const searchProductBtn = document.getElementById('searchProductBtn');
const updateProductFields = document.getElementById('updateProductFields');
const productSearchMessage = document.getElementById('productSearchMessage');
const submitProductBtn = document.getElementById('submitProductBtn');

async function findProductForUpdate() {
    const id = updateProductId ? updateProductId.value.trim() : '';
    if (!id) {
        if (productSearchMessage) {
            productSearchMessage.textContent = 'Enter product ID.';
        }
        return;
    }
    try {
        if (productSearchMessage) {
            productSearchMessage.textContent = 'Searching...';
        }
        const response = await fetch(`/products/${id}`);
        if (!response.ok) {
            throw new Error('Product not found.');
        }
        const data = await response.json();
        const product = data.product || data.data || data;
        selectedProductId = product.id;
        document.getElementById('updateProductTitle').value = product.title || '';
        document.getElementById('updateProductDescription').value = product.description || '';
        document.getElementById('updateProductPrice').value = product.price || '';
        document.getElementById('updateProductBrand').value = product.brandId || '';
        document.getElementById('updateProductCategory').value = product.categoryId || '';
        const currentImage = document.getElementById('updateProductImagePreview');
        const image = getProductImage(product.image);
        if (currentImage) {
            if (image) {
                currentImage.src = image;
                currentImage.style.display = 'block';
            } else {
                currentImage.src = '';
                currentImage.style.display = 'none';
            }
        }
        if (updateProductFields) {
            updateProductFields.style.display = 'block';
        }
        if (submitProductBtn) {
            submitProductBtn.disabled = false;
        }
        if (productSearchMessage) {
            productSearchMessage.textContent = `Product #${product.id} found.`;
        }
    } catch (error) {
        console.error('Error finding product:', error);
        selectedProductId = null;
        if (updateProductFields) {
            updateProductFields.style.display = 'none';
        }
        if (submitProductBtn) {
            submitProductBtn.disabled = true;
        }
        if (productSearchMessage) {
            productSearchMessage.textContent = error.message || 'Product not found.';
        }
    }
}

if (searchProductBtn) {
    searchProductBtn.addEventListener('click', findProductForUpdate);
}
const updateProductImage = document.getElementById('updateProductImage');
if (updateProductImage) {
    updateProductImage.addEventListener('change', () => {
        const file = updateProductImage.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = event => {
            const preview = document.getElementById('updateProductImagePreview');
            if (preview) {
                preview.src = event.target.result;
                preview.style.display = 'block';
            }
        };
        reader.readAsDataURL(file);
    });
}
const updateProductForm = document.getElementById('updateProductForm');
if (updateProductForm) {
    updateProductForm.addEventListener('submit', async event => {
        event.preventDefault();
        if (!selectedProductId) {
            alert('Find a product first.');
            return;
        }
        try {
            if (submitProductBtn) {
                submitProductBtn.disabled = true;
            }

            const formData = new FormData(updateProductForm);
            const brandSelect = document.getElementById('updateProductBrand');
            const categorySelect = document.getElementById('updateProductCategory');

            const brandId = brandSelect.options[
                brandSelect.selectedIndex
                ].textContent.trim();

            const categoryId = categorySelect.options[
                categorySelect.selectedIndex
                ].textContent.trim();

            console.log(brandId);
            console.log(categoryId);

            formData.set('brand', brandId);
            formData.set('category', categoryId);
            const response = await fetch(`/products/update/${selectedProductId}`, {method: 'PUT', body: formData});
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || `HTTP error: ${response.status}`);
            }
            console.log('Product updated:', data);
            updateProductForm.reset();
            if (updateProductFields) {
                updateProductFields.style.display = 'none';
            }
            selectedProductId = null;
            closeUpdateModal();
            await getProducts();
        } catch (error) {
            console.error('Error updating product:', error);
            alert(error.message || 'Failed to update product');
        } finally {
            if (submitProductBtn) {
                submitProductBtn.disabled = false;
            }
        }
    });
}
const deleteProductModal = document.getElementById('deleteProductModal');
const deleteProductBtn = document.getElementById('deleteProductBtn');
const closeDeleteProductModal = document.getElementById('closeDeleteProductModal');
const cancelDeleteProduct = document.getElementById('cancelDeleteProduct');

function openDeleteProductModal() {
    if (!deleteProductModal) return;
    deleteProductModal.classList.add('active');
}

function closeDeleteModal() {
    if (!deleteProductModal) return;
    deleteProductModal.classList.remove('active');
}

if (deleteProductBtn) {
    deleteProductBtn.addEventListener('click', () => {
        openDeleteProductModal();
    });
}
if (closeDeleteProductModal) {
    closeDeleteProductModal.addEventListener('click', closeDeleteModal);
}
if (cancelDeleteProduct) {
    cancelDeleteProduct.addEventListener('click', closeDeleteModal);
}
const deleteProductId = document.getElementById('deleteProductId');
const searchDeleteProductBtn = document.getElementById('searchDeleteProductBtn');
const deleteProductSearchMessage = document.getElementById('deleteProductSearchMessage');
const deleteProductInfo = document.getElementById('deleteProductInfo');
const confirmDeleteProduct = document.getElementById('confirmDeleteProduct');

async function findProductForDelete() {
    const id = deleteProductId ? deleteProductId.value.trim() : '';
    if (!id) {
        if (deleteProductSearchMessage) {
            deleteProductSearchMessage.textContent = 'Enter product ID.';
        }
        return;
    }
    try {
        if (deleteProductSearchMessage) {
            deleteProductSearchMessage.textContent = 'Searching...';
        }
        const response = await fetch(`/products/${id}`);
        if (!response.ok) {
            throw new Error('Product not found.');
        }
        const data = await response.json();
        const product = data.product || data.data || data;
        selectedProductId = product.id;
        const deleteImage = document.getElementById('deleteProductImage');
        const deleteDefaultImage = document.getElementById('deleteProductDefaultImage');
        const image = getProductImage(product.image);
        if (deleteImage) {
            if (image) {
                deleteImage.src = image;
                deleteImage.style.display = 'block';
                if (deleteDefaultImage) {
                    deleteDefaultImage.style.display = 'none';
                }
            } else {
                deleteImage.src = '';
                deleteImage.style.display = 'none';
                if (deleteDefaultImage) {
                    deleteDefaultImage.style.display = 'block';
                }
            }
        }
        const name = document.getElementById('deleteProductName');
        if (name) {
            name.textContent = product.title || 'Untitled product';
        }
        const foundId = document.getElementById('deleteProductFoundId');
        if (foundId) {
            foundId.textContent = product.id;
        }
        const foundPrice = document.getElementById('deleteProductFoundPrice');
        if (foundPrice) {
            foundPrice.textContent = `$${Number(product.price || 0).toFixed(2)}`;
        }
        if (deleteProductInfo) {
            deleteProductInfo.style.display = 'flex';
        }
        if (confirmDeleteProduct) {
            confirmDeleteProduct.disabled = false;
        }
        if (deleteProductSearchMessage) {
            deleteProductSearchMessage.textContent = `Product #${product.id} found.`;
        }
    } catch (error) {
        console.error('Error finding product:', error);
        selectedProductId = null;
        if (deleteProductInfo) {
            deleteProductInfo.style.display = 'none';
        }
        if (confirmDeleteProduct) {
            confirmDeleteProduct.disabled = true;
        }
        if (deleteProductSearchMessage) {
            deleteProductSearchMessage.textContent = error.message || 'Product not found.';
        }
    }
}

if (searchDeleteProductBtn) {
    searchDeleteProductBtn.addEventListener('click', findProductForDelete);
}
if (confirmDeleteProduct) {
    confirmDeleteProduct.addEventListener('click', async () => {
        if (!selectedProductId) {
            return;
        }
        const confirmed = confirm('Are you sure you want to delete this product?');
        if (!confirmed) {
            return;
        }
        try {
            confirmDeleteProduct.disabled = true;
            const response = await fetch(`/products/delete/${selectedProductId}`, {method: 'DELETE'});
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || `HTTP error: ${response.status}`);
            }
            console.log('Product deleted:', data);
            selectedProductId = null;
            if (deleteProductId) {
                deleteProductId.value = '';
            }
            if (deleteProductInfo) {
                deleteProductInfo.style.display = 'none';
            }
            if (deleteProductSearchMessage) {
                deleteProductSearchMessage.textContent = '';
            }
            closeDeleteModal();
            await getProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
            alert(error.message || 'Failed to delete product');
        } finally {
            confirmDeleteProduct.disabled = false;
        }
    });
}
if (productModal) {
    productModal.addEventListener('click', event => {
        if (event.target === productModal) {
            closeAddProductModal();
        }
    });
}
if (updateProductModal) {
    updateProductModal.addEventListener('click', event => {
        if (event.target === updateProductModal) {
            closeUpdateModal();
        }
    });
}
if (deleteProductModal) {
    deleteProductModal.addEventListener('click', event => {
        if (event.target === deleteProductModal) {
            closeDeleteModal();
        }
    });
}
async function initProducts() {
    await Promise.all([getProductBrands(), getProductCategories(), getProducts()]);
}
if (productsPage) {
    initProducts();
}

async function getRecentProducts() {
    try {
        const response = await fetch('/products?limit=5');

        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }

        const data = await response.json();

        console.log(data);

        const products = data.products || [];

        renderRecentProducts(products);

    } catch (error) {
        console.error('Error loading recent products:', error);
    }
}

function renderRecentProducts(products) {
    const productsTableBody = document.querySelector('#recentProductsTableBody');

    if (!productsTableBody) {
        return;
    }

    productsTableBody.innerHTML = '';

    products.forEach(async (product) => {
        const image = product.image
            ? `/media/${product.image}`
            : '/image/default-product.png';

        const title = product.title || '-';
        const brandId = product.brandId || '-';
        const categoryId = product.categoryId || '-';

        const response = await fetch('/products/name', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({brandId: brandId, categoryId: categoryId}),
        });

        const data = await response.json();
        const price = product.price
            ? `$${Number(product.price).toFixed(2)}`
            : '$0.00';

        productsTableBody.innerHTML += `
            <tr>

                <td>
                    <div class="table-product-image">
                        <img
                            src="${image}"
                            alt="${title}"
                        >
                    </div>
                </td>

                <td>
                    ${title}
                </td>

                <td>
                    ${data.brandName}
                </td>

                <td>
                    ${data.categoryName}
                </td>

                <td>
                    ${price}
                </td>

                <td>
                    <span class="product-status">
                        Active
                    </span>
                </td>

            </tr>
        `;
    });
}

document.addEventListener('DOMContentLoaded', () => {
    getRecentProducts();
});

const addImageBtn = document.getElementById('addImageBtn');
const imageModal = document.getElementById('imageModal');
const closeImageModal = document.getElementById('closeImageModal');
const cancelImage = document.getElementById('cancelImage');
const imageForm = document.getElementById('imageForm');
const imageProductId = document.getElementById('imageProductId');
const searchProductBtn2 = document.getElementById('searchProductBtn2');
const productFound = document.getElementById('productFound');
const foundProductTitle = document.getElementById('foundProductTitle');
const imagesUploadGroup = document.getElementById('imagesUploadGroup');
const productImages = document.getElementById('productImages');
const imagesPreviewGroup = document.getElementById('imagesPreviewGroup');
const productImagesPreview = document.getElementById('productImagesPreview');
let selectedProductImages = [];
if (addImageBtn) {
    addImageBtn.addEventListener('click', () => {
        imageModal.classList.add('active');
    });
}
function closeImageModalWindow() {
    imageModal.classList.remove('active');
    imageForm.reset();
    selectedProductImages = [];
    productImagesPreview.innerHTML = '';
    productFound.style.display = 'none';
    imagesUploadGroup.style.display = 'none';
    imagesPreviewGroup.style.display = 'none';
    foundProductTitle.textContent = 'Product title';
}

if (closeImageModal) {
    closeImageModal.addEventListener('click', closeImageModalWindow);
}
if (cancelImage) {
    cancelImage.addEventListener('click', closeImageModalWindow);
}
if (searchProductBtn2) {
    searchProductBtn2.addEventListener('click', async () => {
        const productId = imageProductId.value.trim();
        if (!productId) {
            alert('Enter product ID');
            return;
        }
        productFound.style.display = 'none';
        imagesUploadGroup.style.display = 'none';
        imagesPreviewGroup.style.display = 'none';
        selectedProductImages = [];
        productImagesPreview.innerHTML = '';
        try {
            const response = await fetch(`/products/${productId}`);
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Product not found');
            }
            const product = data.product || data;
            if (!product || !product.id) {
                throw new Error('Product not found');
            }
            foundProductTitle.textContent = product.title;
            productFound.style.display = 'flex';
            imagesUploadGroup.style.display = 'block';
        } catch (error) {
            console.error(error);
            productFound.style.display = 'none';
            imagesUploadGroup.style.display = 'none';
            imagesPreviewGroup.style.display = 'none';
            selectedProductImages = [];
            productImagesPreview.innerHTML = '';
            alert(error.message);
        }
    });
}

if (productImages) {
    productImages.addEventListener('change', (event) => {
        const newImages = Array.from(event.target.files);
        newImages.forEach((newImage) => {
            const alreadyExists = selectedProductImages.some((oldImage) => oldImage.name === newImage.name && oldImage.size === newImage.size);
            if (!alreadyExists) {
                selectedProductImages.push(newImage);
            }
        });
        productImages.value = '';
        renderImagePreview();
    });
}

function renderImagePreview() {
    productImagesPreview.innerHTML = '';
    if (selectedProductImages.length === 0) {
        imagesPreviewGroup.style.display = 'none';
        return;
    }
    imagesPreviewGroup.style.display = 'block';
    selectedProductImages.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const item = document.createElement('div');
            item.className = 'product-image-preview-item';
            item.innerHTML = ` <img src="${event.target.result}" alt="${file.name}" > <button type="button" class="product-image-remove" data-index="${index}" > <i class="fa-solid fa-xmark"></i> </button> `;
            productImagesPreview.appendChild(item);
            const removeBtn = item.querySelector('.product-image-remove');
            removeBtn.addEventListener('click', () => {
                selectedProductImages = selectedProductImages.filter((_, imageIndex) => imageIndex !== index);
                renderImagePreview();
            });
        };
        reader.readAsDataURL(file);
    });
}
if (imageForm) {
    imageForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const productId = imageProductId.value.trim();
        if (!productId) {
            alert('Enter product ID');
            return;
        }
        if (selectedProductImages.length === 0) {
            alert('Select at least one image');
            return;
        }
        const formData = new FormData();
        formData.append('productId', productId);
        selectedProductImages.forEach((image) => {
            formData.append('images', image);
        });
        try {
            const response = await fetch('/product-images', {method: 'POST', body: formData});
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Failed to add images');
            }
            alert('Product images added successfully');
            closeImageModalWindow();
        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    });
}

const addSpecificationBtn =
    document.getElementById('addSpecificationBtn');

const specificationModal =
    document.getElementById('specificationModal');

const closeSpecificationModal =
    document.getElementById('closeSpecificationModal');

const cancelSpecification =
    document.getElementById('cancelSpecification');

const specificationForm =
    document.getElementById('specificationForm');

const searchSpecificationProductBtn =
    document.getElementById('searchSpecificationProductBtn');

const specificationProductId =
    document.getElementById('specificationProductId');

const specificationProductFound =
    document.getElementById('specificationProductFound');

const specificationFoundProductTitle =
    document.getElementById('specificationFoundProductTitle');

const specificationFields =
    document.getElementById('specificationFields');

const specificationSearchError =
    document.getElementById('specificationSearchError');

const specificationSearchErrorText =
    document.getElementById('specificationSearchErrorText');

const createSpecification =
    document.getElementById('createSpecification');

let selectedSpecificationProductId = null;

if (addSpecificationBtn) {

    addSpecificationBtn.addEventListener('click', () => {

        specificationModal.classList.add('active');

    });

}

function closeSpecificationModalHandler() {

    specificationModal.classList.remove('active');

    resetSpecificationModal();

}


if (closeSpecificationModal) {

    closeSpecificationModal.addEventListener(
        'click',
        closeSpecificationModalHandler
    );

}


if (cancelSpecification) {

    cancelSpecification.addEventListener(
        'click',
        closeSpecificationModalHandler
    );

}

function resetSpecificationModal() {

    if (specificationForm) {
        specificationForm.reset();
    }


    selectedSpecificationProductId = null;


    specificationProductFound.style.display = 'none';

    specificationFields.style.display = 'none';


    specificationSearchError.classList.remove('show');


    specificationProductId.classList.remove(
        'search-success',
        'search-error'
    );


    createSpecification.disabled = true;

}

function showSpecificationSearchError(message) {

    specificationSearchErrorText.textContent = message;

    specificationSearchError.classList.add('show');

    specificationProductFound.style.display = 'none';

    specificationFields.style.display = 'none';


    selectedSpecificationProductId = null;

    createSpecification.disabled = true;


    specificationProductId.classList.remove(
        'search-success'
    );

    specificationProductId.classList.add(
        'search-error'
    );

}

if (searchSpecificationProductBtn) {

    searchSpecificationProductBtn.addEventListener(
        'click',
        async () => {

            const productId =
                specificationProductId.value.trim();


            if (!productId) {

                showSpecificationSearchError(
                    'Please enter a product ID.'
                );

                return;
            }


            if (Number(productId) < 1) {

                showSpecificationSearchError(
                    'Product ID must be greater than 0.'
                );

                return;
            }


            specificationSearchError.classList.remove('show');

            specificationProductFound.style.display = 'none';

            specificationFields.style.display = 'none';

            createSpecification.disabled = true;


            specificationProductId.classList.remove(
                'search-success',
                'search-error'
            );


            searchSpecificationProductBtn.disabled = true;

            searchSpecificationProductBtn.innerHTML = `
                <i class="fa-solid fa-spinner fa-spin"></i>
                Searching...
            `;


            try {
                const response = await fetch(
                    `/products/${productId}`
                );


                if (!response.ok) {

                    if (response.status === 404) {

                        throw new Error(
                            'Product not found.'
                        );

                    }

                    throw new Error(
                        'Failed to find product.'
                    );

                }


                const data = await response.json();

                const product =
                    data.product || data;


                if (!product || !product.id) {

                    throw new Error(
                        'Product not found.'
                    );

                }

                selectedSpecificationProductId =
                    product.id;


                specificationFoundProductTitle.textContent =
                    product.title || 'Untitled product';


                specificationProductFound.style.display =
                    'flex';


                specificationFields.style.display =
                    'block';


                createSpecification.disabled =
                    false;


                specificationProductId.classList.add(
                    'search-success'
                );


            } catch (error) {

                console.error(
                    'Search product error:',
                    error
                );


                showSpecificationSearchError(
                    error.message ||
                    'Product not found.'
                );

            } finally {

                searchSpecificationProductBtn.disabled =
                    false;

                searchSpecificationProductBtn.innerHTML = `
                    <i class="fa-solid fa-magnifying-glass"></i>
                    Search
                `;

            }

        }
    );

}

if (specificationProductId) {

    specificationProductId.addEventListener(
        'input',
        () => {

            selectedSpecificationProductId = null;


            specificationProductFound.style.display =
                'none';


            specificationFields.style.display =
                'none';


            specificationSearchError.classList.remove(
                'show'
            );


            createSpecification.disabled =
                true;


            specificationProductId.classList.remove(
                'search-success',
                'search-error'
            );

        }
    );

}

if (specificationForm) {

    specificationForm.addEventListener(
        'submit',
        async (event) => {

            event.preventDefault();

            if (!selectedSpecificationProductId) {

                showSpecificationSearchError(
                    'Please search and select an existing product first.'
                );

                return;
            }


            const specificationData = {

                productId:
                selectedSpecificationProductId,

                display:
                    document.getElementById(
                        'specDisplay'
                    ).value.trim(),

                processor:
                    document.getElementById(
                        'specProcessor'
                    ).value.trim(),

                ram:
                    document.getElementById(
                        'specRam'
                    ).value.trim(),

                storage:
                    document.getElementById(
                        'specStorage'
                    ).value.trim(),

                camera:
                    document.getElementById(
                        'specCamera'
                    ).value.trim(),

                battery:
                    document.getElementById(
                        'specBattery'
                    ).value.trim(),

                weight:
                    document.getElementById(
                        'specWeight'
                    ).value.trim(),

                os:
                    document.getElementById(
                        'specOs'
                    ).value.trim(),

                color:
                    document.getElementById(
                        'specColor'
                    ).value.trim()

            };

            const hasSpecification =
                Object.entries(specificationData)
                    .some(([key, value]) => {

                        if (key === 'productId') {
                            return false;
                        }

                        return value !== '';

                    });


            if (!hasSpecification) {

                alert(
                    'Please enter at least one specification.'
                );

                return;
            }


            createSpecification.disabled = true;

            createSpecification.innerHTML = `
                <i class="fa-solid fa-spinner fa-spin"></i>
                Adding...
            `;


            try {
                const response = await fetch(
                    '/specifications',
                    {
                        method: 'POST',

                        headers: {
                            'Content-Type':
                                'application/json'
                        },

                        body:
                            JSON.stringify(
                                specificationData
                            )
                    }
                );


                const data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        'Failed to add specification.'
                    );

                }


                alert(
                    'Specification added successfully!'
                );


                closeSpecificationModalHandler();


            } catch (error) {

                console.error(
                    'Create specification error:',
                    error
                );


                alert(
                    error.message ||
                    'Failed to add specification.'
                );


                createSpecification.disabled =
                    false;

            } finally {

                createSpecification.innerHTML = `
                    <i class="fa-solid fa-plus"></i>
                    Add Specification
                `;

            }

        }
    );

}

const viewSpecificationModal = document.getElementById('viewSpecificationModal');
const closeViewSpecificationModal = document.getElementById('closeViewSpecificationModal');
const cancelViewSpecification = document.getElementById('cancelViewSpecification');
const viewSpecificationProductTitle = document.getElementById('viewSpecificationProductTitle');
const viewSpecificationLoading = document.getElementById('viewSpecificationLoading');
const viewSpecificationEmpty = document.getElementById('viewSpecificationEmpty');
const viewSpecificationContent = document.getElementById('viewSpecificationContent');
function closeViewSpecificationModalWindow() {
    if (!viewSpecificationModal) {
        return;
    }
    viewSpecificationModal.classList.remove('active');
}
async function openViewSpecificationModal(productId) {
    if (!viewSpecificationModal) {
        return;
    }
    viewSpecificationModal.classList.add('active');
    viewSpecificationLoading.style.display = 'flex';
    viewSpecificationEmpty.style.display = 'none';
    viewSpecificationContent.style.display = 'none';
    viewSpecificationProductTitle.textContent = 'Loading...';
    try {
        const productResponse = await fetch(`/products/${productId}`);
        if (!productResponse.ok) {
            throw new Error('Product not found.');
        }
        const productData = await productResponse.json();
        const product = productData.product || productData;
        if (!product || !product.id) {
            throw new Error('Product not found.');
        }
        viewSpecificationProductTitle.textContent = product.title || 'Untitled product';
        const specificationResponse = await fetch(`/specifications/${productId}`);
        if (!specificationResponse.ok) {
            if (specificationResponse.status === 404) {
                viewSpecificationLoading.style.display = 'none';
                viewSpecificationEmpty.style.display = 'flex';
                return;
            }
            throw new Error('Failed to load specifications.');
        }
        const specificationData = await specificationResponse.json();
        const specification = specificationData.specifications || specificationData;
        if (!specification || Array.isArray(specification) && specification.length === 0) {
            viewSpecificationLoading.style.display = 'none';
            viewSpecificationEmpty.style.display = 'flex';
            return;
        }
        document.getElementById('viewSpecDisplay').textContent = specification.display || '—';
        document.getElementById('viewSpecProcessor').textContent = specification.processor || '—';
        document.getElementById('viewSpecRam').textContent = specification.ram || '—';
        document.getElementById('viewSpecStorage').textContent = specification.storage || '—';
        document.getElementById('viewSpecCamera').textContent = specification.camera || '—';
        document.getElementById('viewSpecBattery').textContent = specification.battery || '—';
        document.getElementById('viewSpecWeight').textContent = specification.weight || '—';
        document.getElementById('viewSpecOs').textContent = specification.os || '—';
        document.getElementById('viewSpecColor').textContent = specification.color || '—';
        viewSpecificationLoading.style.display = 'none';
        viewSpecificationContent.style.display = 'grid';
    } catch (error) {
        console.error('Error loading specification:', error);
        viewSpecificationLoading.style.display = 'none';
        viewSpecificationEmpty.style.display = 'flex';
        viewSpecificationProductTitle.textContent = 'Error';
    }
}
if (closeViewSpecificationModal) {
    closeViewSpecificationModal.addEventListener('click', closeViewSpecificationModalWindow);
}
if (cancelViewSpecification) {
    cancelViewSpecification.addEventListener('click', closeViewSpecificationModalWindow);
}
if (viewSpecificationModal) {
    viewSpecificationModal.addEventListener('click', (event) => {
        if (event.target === viewSpecificationModal) {
            closeViewSpecificationModalWindow();
        }
    });
}

const addProductStoreBtn = document.getElementById('addProductStoreBtn');
const productStoreModal = document.getElementById('productStoreModal');
const closeProductStoreModal = document.getElementById('closeProductStoreModal');
const cancelProductStore = document.getElementById('cancelProductStore');
const productStoreForm = document.getElementById('productStoreForm');
const productStoreProductId = document.getElementById('productStoreProductId');
const searchProductStoreProductBtn = document.getElementById('searchProductStoreProductBtn');
const productStoreProductError = document.getElementById('productStoreProductError');
const productStoreProductErrorText = document.getElementById('productStoreProductErrorText');
const productStoreProductFound = document.getElementById('productStoreProductFound');
const productStoreProductTitle = document.getElementById('productStoreProductTitle');
const productStoreFields = document.getElementById('productStoreFields');
const productStoreSelect = document.getElementById('productStoreSelect');
const selectedStorePreview = document.getElementById('selectedStorePreview');
const selectedStoreName = document.getElementById('selectedStoreName');
const productStoreStock = document.getElementById('productStoreStock');
const productStorePrice = document.getElementById('productStorePrice');
const productStoreUrl = document.getElementById('productStoreUrl');
const linkProductStore = document.getElementById('linkProductStore');
let productStoreSelectedProductId = null;
addProductStoreBtn.addEventListener('click', () => {
    resetProductStoreModal();
    productStoreModal.classList.add('active');
});
function closeProductStoreModalHandler() {
    productStoreModal.classList.remove('active');
    resetProductStoreModal();
}

closeProductStoreModal.addEventListener('click', closeProductStoreModalHandler);
cancelProductStore.addEventListener('click', closeProductStoreModalHandler);
function resetProductStoreModal() {
    productStoreForm.reset();
    productStoreSelectedProductId = null;
    productStoreProductError.style.display = 'none';
    productStoreProductFound.style.display = 'none';
    productStoreFields.style.display = 'none';
    selectedStorePreview.style.display = 'none';
    productStoreSelect.innerHTML = ` <option value=""> Select a store </option> `;
    linkProductStore.disabled = true;
    linkProductStore.innerHTML = ` <i class="fa-solid fa-link"></i> Link Store `;
}
searchProductStoreProductBtn.addEventListener('click', searchProductForStore);

async function searchProductForStore() {
    const productId = Number(productStoreProductId.value);
    productStoreProductError.style.display = 'none';
    productStoreProductFound.style.display = 'none';
    productStoreFields.style.display = 'none';
    selectedStorePreview.style.display = 'none';
    linkProductStore.disabled = true;
    if (!productId || productId < 1) {
        productStoreProductErrorText.textContent = 'Enter a valid product ID.';
        productStoreProductError.style.display = 'flex';
        return;
    }
    try {
        searchProductStoreProductBtn.disabled = true;
        searchProductStoreProductBtn.innerHTML = ` <i class="fa-solid fa-spinner fa-spin"></i> Searching... `;
        const response = await fetch(`/products/${productId}`);
        if (response.status === 404) {
            productStoreProductErrorText.textContent = 'Product not found.';
            productStoreProductError.style.display = 'flex';
            return;
        }
        if (!response.ok) {
            throw new Error('Failed to search for product.');
        }
        const data = await response.json();
        const product = data.product || data;
        if (!product || !product.id) {
            productStoreProductErrorText.textContent = 'Product not found.';
            productStoreProductError.style.display = 'flex';
            return;
        }
        productStoreSelectedProductId = product.id;
        productStoreProductTitle.textContent = product.title;
        productStoreProductFound.style.display = 'flex';
        productStoreFields.style.display = 'block';
        await loadStoress();
    } catch (error) {
        console.error('Product search error:', error);
        productStoreProductErrorText.textContent = 'Something went wrong while searching for the product.';
        productStoreProductError.style.display = 'flex';
    } finally {
        searchProductStoreProductBtn.disabled = false;
        searchProductStoreProductBtn.innerHTML = ` <i class="fa-solid fa-magnifying-glass"></i> Search `;
    }
}
productStoreProductId.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        event.preventDefault();
        searchProductForStore();
    }
});
async function loadStoress() {
    try {
        productStoreSelect.innerHTML = ` <option value=""> Loading stores... </option> `;
        const response = await fetch('/stores');
        if (!response.ok) {
            throw new Error('Failed to load stores.');
        }
        const data = await response.json();
        const stores = data.stores || data;
        productStoreSelect.innerHTML = ` <option value=""> Select a store </option> `;
        stores.forEach(store => {
            const option = document.createElement('option');
            option.value = store.id;
            option.textContent = store.name;
            productStoreSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Stores loading error:', error);
        productStoreSelect.innerHTML = ` <option value=""> Failed to load stores </option> `;
    }
}
productStoreSelect.addEventListener('change', () => {
    const storeId = productStoreSelect.value;
    if (!storeId) {
        selectedStorePreview.style.display = 'none';
    } else {
        const selectedOption = productStoreSelect.options[productStoreSelect.selectedIndex];
        selectedStoreName.textContent = selectedOption.textContent;
        selectedStorePreview.style.display = 'flex';
    }
    checkProductStoreForm();
});
productStoreStock.addEventListener('input', checkProductStoreForm);
productStoreUrl.addEventListener('input', checkProductStoreForm);
function checkProductStoreForm() {
    const storeId = productStoreSelect.value;
    const stock = productStoreStock.value;
    const url = productStoreUrl.value.trim();
    const valid = (productStoreSelectedProductId && storeId && stock !== '' && Number(stock) >= 0 && url);
    linkProductStore.disabled = !valid;
}
productStoreForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!productStoreSelectedProductId) {
        return;
    }
    const storeId = Number(productStoreSelect.value);
    const stock = Number(productStoreStock.value);
    const productPrice = productStorePrice.value;
    const url = productStoreUrl.value.trim();
    if (!storeId || stock < 0 || !url) {
        return;
    }
    try {
        linkProductStore.disabled = true;
        linkProductStore.innerHTML = ` <i class="fa-solid fa-spinner fa-spin"></i> Linking... `;
        const response = await fetch('/product-stores', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({productId: productStoreSelectedProductId, storeId, stock, url, productPrice})
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Failed to link product with store.');
        } /* SUCCESS */
        productStoreModal.classList.remove('active');
        resetProductStoreModal();
        console.log('Product successfully linked:', data);
    } catch (error) {
        console.error('Link store error:', error);
        alert(error.message);
    } finally {
        linkProductStore.innerHTML = ` <i class="fa-solid fa-link"></i> Link Store `;
        checkProductStoreForm();
    }
});


document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('ordersTableBody');
    const searchInput = document.getElementById('ordersSearch');
    const statusFilter = document.getElementById('ordersStatusFilter');
    const pageSizeSelect = document.getElementById('ordersPageSize');
    const pagination = document.getElementById('ordersPagination');
    const paginationInfo = document.getElementById('ordersPaginationInfo');
    const refreshButton = document.getElementById('refreshOrders');

    const modal = document.getElementById('orderDetailsModal');
    const modalBody = document.getElementById('orderDetailsBody');
    const modalTitle = document.getElementById('orderModalTitle');

    const requiredElements = {
        ordersTableBody: tableBody,
        ordersSearch: searchInput,
        ordersStatusFilter: statusFilter,
        ordersPageSize: pageSizeSelect,
        ordersPagination: pagination,
        ordersPaginationInfo: paginationInfo,
        refreshOrders: refreshButton,
        orderDetailsModal: modal,
        orderDetailsBody: modalBody,
        orderModalTitle: modalTitle
    };

    const missingElements = Object.entries(requiredElements)
        .filter(([, element]) => !element)
        .map(([id]) => id);

    if (missingElements.length > 0) {
        console.error(
            'Orders page: missing HTML elements:',
            missingElements
        );
        return;
    }

    let allOrders = [];
    let currentPage = 1;
    let pageSize = Number(pageSizeSelect.value) || 10;
    let isLoading = false;

    function escapeHTML(value) {
        return String(value ?? '').replace(/[&<>"']/g, char => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[char]);
    }

    function formatPrice(value) {
        if (value === null || value === undefined || value === '') {
            return '—';
        }

        const amount = Number(value);

        if (!Number.isFinite(amount)) {
            return '—';
        }

        return amount.toLocaleString('en-US', {
            maximumFractionDigits: 2
        }) + ' AMD';
    }

    function formatDate(value) {
        if (!value) return '—';

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return '—';
        }

        return date.toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function normalizeStatus(status) {
        const value = String(status ?? '').trim().toLowerCase();

        const allowedStatuses = [
            'pending',
            'processing',
            'shipped',
            'completed',
            'cancelled'
        ];

        return allowedStatuses.includes(value) ? value : 'unknown';
    }

    function displayStatus(status) {
        const normalized = normalizeStatus(status);

        const labels = {
            pending: 'Pending',
            processing: 'Processing',
            shipped: 'Shipped',
            completed: 'Completed',
            cancelled: 'Cancelled',
            unknown: status || 'Unknown'
        };

        return `
            <span class="order-status ${normalized}">
                ${escapeHTML(labels[normalized])}
            </span>
        `;
    }

    async function loadOrders() {
        if (isLoading) return;

        isLoading = true;
        refreshButton.disabled = true;

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="orders-message">
                    <i class="fa-solid fa-spinner fa-spin"></i>
                    Loading orders...
                </td>
            </tr>
        `;

        try {
            const response = await fetch('/orders', {
                method: 'GET',
                headers: {
                    Accept: 'application/json'
                },
                credentials: 'same-origin'
            });

            if (!response.ok) {
                throw new Error(
                    `Failed to load orders (${response.status})`
                );
            }

            const data = await response.json();

            console.log('Orders response:', data);

            if (!data || !Array.isArray(data.rows)) {
                throw new Error(
                    'The server response must contain a rows array.'
                );
            }

            allOrders = data.rows;

            const serverPagination = data.pagination || {};

            console.log('Orders count:', allOrders.length);
            console.log('Server pagination:', serverPagination);

            currentPage = 1;

            renderStatistics();
            renderOrders();

        } catch (error) {
            console.error('Loading orders failed:', error);

            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="orders-message">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                        <p>Could not load orders.</p>
                        <p>Check the server and try refreshing.</p>
                    </td>
                </tr>
            `;

            pagination.innerHTML = '';
            paginationInfo.textContent = 'Orders could not be loaded';

        } finally {
            isLoading = false;
            refreshButton.disabled = false;
        }
    }

    function renderStatistics() {
        const countStatus = status => {
            return allOrders.filter(order =>
                normalizeStatus(order.status) === status
            ).length;
        };

        const revenue = allOrders.reduce((sum, order) => {
            const amount = Number(order.totalPrice);

            if (
                normalizeStatus(order.status) === 'cancelled' ||
                !Number.isFinite(amount)
            ) {
                return sum;
            }

            return sum + amount;
        }, 0);

        const totalOrdersElement =
            document.getElementById('totalOrders');

        const pendingOrdersElement =
            document.getElementById('pendingOrders');

        const processingOrdersElement =
            document.getElementById('processingOrders');

        const completedOrdersElement =
            document.getElementById('completedOrders');

        const totalRevenueElement =
            document.getElementById('totalRevenue');

        if (totalOrdersElement) {
            totalOrdersElement.textContent =
                allOrders.length.toLocaleString('en-US');
        }

        if (pendingOrdersElement) {
            pendingOrdersElement.textContent = countStatus('pending');
        }

        if (processingOrdersElement) {
            processingOrdersElement.textContent = countStatus('processing');
        }

        if (completedOrdersElement) {
            completedOrdersElement.textContent = countStatus('completed');
        }

        if (totalRevenueElement) {
            totalRevenueElement.textContent = formatPrice(revenue);
        }
    }

    function getFilteredOrders() {
        const query = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value.toLowerCase();

        return allOrders.filter(order => {
            const searchableText = [
                order.id,
                order.userId,
                order.fullName,
                order.phone,
                order.email,
                order.address,
                order.city,
                order.postalCode
            ]
                .map(value => String(value ?? ''))
                .join(' ')
                .toLowerCase();

            const matchesSearch = searchableText.includes(query);

            const matchesStatus =
                !selectedStatus ||
                normalizeStatus(order.status) === selectedStatus;

            return matchesSearch && matchesStatus;
        });
    }

    function renderOrders() {
        const filteredOrders = getFilteredOrders();

        const total = filteredOrders.length;
        const totalPages = Math.ceil(total / pageSize);

        if (totalPages > 0 && currentPage > totalPages) {
            currentPage = totalPages;
        }

        if (currentPage < 1) {
            currentPage = 1;
        }

        const startIndex = (currentPage - 1) * pageSize;

        const pageOrders = filteredOrders.slice(
            startIndex,
            startIndex + pageSize
        );

        if (pageOrders.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="orders-message">
                        <i class="fa-solid fa-box-open"></i>
                        <p>No orders found.</p>
                    </td>
                </tr>
            `;
        } else {
            tableBody.innerHTML = pageOrders.map(order => {
                const address = [
                    order.address,
                    order.city,
                    order.postalCode
                ].filter(Boolean).join(', ');

                return `
                    <tr>
                        <td>
                            <span class="order-id">
                                #${escapeHTML(order.id)}
                            </span>
                        </td>

                        <td>
                            <div class="order-customer-name">
                                ${escapeHTML(order.fullName || '—')}
                            </div>

                            <div class="order-user-id">
                                User ID: ${escapeHTML(order.userId ?? '—')}
                            </div>
                        </td>

                        <td>
                            <span class="order-contact-email">
                                ${escapeHTML(order.email || '—')}
                            </span>

                            <span class="order-contact-phone">
                                ${escapeHTML(order.phone || '—')}
                            </span>
                        </td>

                        <td>
                            <div
                                class="order-address"
                                title="${escapeHTML(address)}"
                            >
                                ${escapeHTML(address || '—')}
                            </div>
                        </td>

                        <td>
                            <span class="order-date">
                                ${escapeHTML(formatDate(order.createdAt))}
                            </span>
                        </td>

                        <td>
                            ${displayStatus(order.status)}
                        </td>

                        <td>
                            <span class="order-total">
                                ${escapeHTML(formatPrice(order.totalPrice))}
                            </span>
                        </td>

                        <td>
                            <div class="order-actions">
                                <button
                                    type="button"
                                    class="order-action-btn"
                                    data-action="view"
                                    data-order-id="${escapeHTML(order.id)}"
                                    title="View order details"
                                    aria-label="View order details"
                                >
                                    <i class="fa-regular fa-eye"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        const from = total === 0 ? 0 : startIndex + 1;
        const to = Math.min(startIndex + pageSize, total);

        paginationInfo.textContent =
            `Showing ${from} to ${to} of ${total} orders`;

        renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
        pagination.innerHTML = '';

        if (totalPages <= 1) return;

        const prevButton = document.createElement('button');

        prevButton.type = 'button';
        prevButton.textContent = '‹';
        prevButton.disabled = currentPage === 1;
        prevButton.setAttribute('aria-label', 'Previous page');

        prevButton.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderOrders();
            }
        });

        pagination.appendChild(prevButton);

        let pages = [];

        if (totalPages <= 7) {
            pages = Array.from(
                { length: totalPages },
                (_, index) => index + 1
            );
        } else {
            pages = [1];

            if (currentPage > 3) {
                pages.push('...');
            }

            for (
                let page = Math.max(2, currentPage - 1);
                page <= Math.min(totalPages - 1, currentPage + 1);
                page++
            ) {
                pages.push(page);
            }

            if (currentPage < totalPages - 2) {
                pages.push('...');
            }

            pages.push(totalPages);
        }

        pages.forEach(page => {
            if (page === '...') {
                const dots = document.createElement('span');
                dots.textContent = '…';
                dots.style.padding = '0 5px';

                pagination.appendChild(dots);
                return;
            }

            const button = document.createElement('button');

            button.type = 'button';
            button.textContent = page;

            if (page === currentPage) {
                button.classList.add('active');
                button.setAttribute('aria-current', 'page');
            }

            button.addEventListener('click', () => {
                currentPage = page;
                renderOrders();
            });

            pagination.appendChild(button);
        });

        const nextButton = document.createElement('button');

        nextButton.type = 'button';
        nextButton.textContent = '›';
        nextButton.disabled = currentPage === totalPages;
        nextButton.setAttribute('aria-label', 'Next page');

        nextButton.addEventListener('click', () => {
            if (currentPage < totalPages) {
                currentPage++;
                renderOrders();
            }
        });

        pagination.appendChild(nextButton);
    }

    function showOrderDetails(orderId) {
        const order = allOrders.find(item =>
            String(item.id) === String(orderId)
        );

        if (!order) {
            console.warn('Order not found:', orderId);
            return;
        }

        modalTitle.textContent = `Order #${order.id}`;

        const details = [
            ['Order ID', order.id],
            ['User ID', order.userId],
            ['Full Name', order.fullName],
            ['Phone', order.phone],
            ['Email', order.email],
            ['Address', order.address],
            ['City', order.city],
            ['Postal Code', order.postalCode],
            ['Order Status', null],
            ['Total Price', formatPrice(order.totalPrice)],
            ['Created At', formatDate(order.createdAt)]
        ];

        modalBody.innerHTML = `
            <div class="order-details-grid">
                ${details.map(([label, value]) => `
                    <div class="order-detail-item ${
            label === 'Address' || label === 'Email'
                ? 'full-width'
                : ''
        }">
                        <span>${escapeHTML(label)}</span>

                        <strong>
                            ${
            label === 'Order Status'
                ? displayStatus(order.status)
                : escapeHTML(value ?? '—')
        }
                        </strong>
                    </div>
                `).join('')}
            </div>
        `;

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
    }

    function closeOrderModal() {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
    }

    tableBody.addEventListener('click', event => {
        const button = event.target.closest('[data-action="view"]');

        if (!button) return;

        showOrderDetails(button.dataset.orderId);
    });

    modal.querySelectorAll('[data-close-order-modal]').forEach(element => {
        element.addEventListener('click', closeOrderModal);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeOrderModal();
        }
    });

    searchInput.addEventListener('input', () => {
        currentPage = 1;
        renderOrders();
    });

    statusFilter.addEventListener('change', () => {
        currentPage = 1;
        renderOrders();
    });

    pageSizeSelect.addEventListener('change', () => {
        pageSize = Number(pageSizeSelect.value) || 10;
        currentPage = 1;
        renderOrders();
    });

    refreshButton.addEventListener('click', loadOrders);

    loadOrders();
});

const notificationBell = document.getElementById('notificationBell');
const notificationBadge = document.getElementById('notificationBadge');
const notificationDropdown = document.getElementById('notificationDropdown');
const notificationList = document.getElementById('notificationList');
const notificationCount = document.getElementById('notificationCount');

let adminNotifications = [];

const notificationSocket = window.techHubSocket || (window.techHubSocket = io());

function escapeNotificationText(value) {
    const element = document.createElement('span');

    element.textContent = value ?? '';

    return element.innerHTML;
}

async function loadAdminNotifications() {

    if (!notificationList) return;

    try {

        const response = await fetch('/notifications/admin', {
            credentials: 'same-origin'
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        adminNotifications = Array.isArray(data.notifications)
            ? data.notifications
            : [];

        renderNotifications(data.unreadCount);

    } catch (error) {

        console.error('Loading notifications error:', error);

        notificationList.innerHTML = `
            <p class="notification-empty">
                Failed to load notifications
            </p>
        `;
    }
}

function renderNotifications(count) {

    const unreadCount = Number(count) || 0;

    if (notificationBadge) {

        notificationBadge.textContent = unreadCount > 99
            ? '99+'
            : String(unreadCount);

        notificationBadge.classList.toggle(
            'hidden',
            unreadCount === 0
        );
    }

    if (notificationCount) {
        notificationCount.textContent = `${unreadCount} unread`;
    }

    if (!notificationList) return;

    if (!adminNotifications.length) {

        notificationList.innerHTML = `
            <p class="notification-empty">
                No notifications yet
            </p>
        `;

        return;
    }

    notificationList.innerHTML = adminNotifications.map(notification => `

        <div
            class="notification-item ${notification.isRead ? '' : 'unread'}"
            data-notification-id="${Number(notification.id)}"
            data-conversation-id="${Number(notification.conversationId)}"
            role="button"
            tabindex="0"
        >

            <button
                type="button"
                class="delete-notification"
                data-delete-id="${Number(notification.id)}"
                aria-label="Delete notification"
                title="Delete notification"
            >
                &times;
            </button>

            <strong>
                ${escapeNotificationText(notification.title)}
            </strong>

            <p>
                ${escapeNotificationText(notification.message)}
            </p>

            <small>
                ${new Date(notification.createdAt).toLocaleString()}
            </small>

        </div>

    `).join('');
}

async function deleteAdminNotification(notificationId, deleteButton) {

    if (!notificationId) return;

    deleteButton.disabled = true;

    try {

        const response = await fetch(
            `/notifications/admin/${encodeURIComponent(notificationId)}`,
            {
                method: 'DELETE',
                credentials: 'same-origin'
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Delete failed');
        }


        adminNotifications = adminNotifications.filter(
            notification =>
                String(notification.id) !== String(notificationId)
        );


        await loadAdminNotifications();

    } catch (error) {

        console.error('Delete notification error:', error);

        alert('Failed to delete notification');

        deleteButton.disabled = false;
    }
}

if (notificationBell && notificationDropdown) {

    notificationBell.addEventListener('click', async event => {

        event.preventDefault();
        event.stopPropagation();

        notificationDropdown.classList.toggle('hidden');

        if (!notificationDropdown.classList.contains('hidden')) {

            await loadAdminNotifications();
        }
    });

}

document.addEventListener('click', event => {

    if (!event.target.closest('.notification-nav-item')) {

        notificationDropdown?.classList.add('hidden');
    }

});

if (notificationList) {

    notificationList.addEventListener('click', async event => {

        const deleteButton = event.target.closest(
            '.delete-notification'
        );

        if (deleteButton) {

            event.preventDefault();
            event.stopPropagation();

            const notificationId = deleteButton.dataset.deleteId;

            await deleteAdminNotification(
                notificationId,
                deleteButton
            );

            return;
        }

        const item = event.target.closest('.notification-item');

        if (!item) return;

        const conversationId = item.dataset.conversationId;

        if (!conversationId || conversationId === '0') {

            console.error('Conversation ID not found');

            return;
        }

        window.location.href =
            `/conversations/page?conversationId=${encodeURIComponent(conversationId)}`;

    });


    notificationList.addEventListener('keydown', event => {

        if (event.key !== 'Enter' && event.key !== ' ') return;

        if (event.target.closest('.delete-notification')) return;

        const item = event.target.closest('.notification-item');

        if (!item) return;

        event.preventDefault();

        const conversationId = item.dataset.conversationId;

        if (!conversationId || conversationId === '0') return;

        window.location.href =
            `/conversations/page?conversationId=${encodeURIComponent(conversationId)}`;

    });

}

loadAdminNotifications();

if (typeof io === 'function') {

    const notificationSocket = io();

    notificationSocket.on('connect', () => {

        console.log(
            'Admin notification socket connected:',
            notificationSocket.id
        );


        loadAdminNotifications();
    });


    notificationSocket.on('chat:admin-notification', notification => {

        console.log(
            'New real-time notification:',
            notification
        );

        loadAdminNotifications();

    });

    notificationSocket.on('connect_error', error => {

        console.error(
            'Admin notification socket error:',
            error.message
        );

    });

}
