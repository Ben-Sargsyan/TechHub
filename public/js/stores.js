async function getStores() {
  try {
    const response = await fetch('/stores');
    const data = await response.json();

    const storesList = document.querySelector('.stores-list');

    storesList.innerHTML = '';

    data.stores.forEach(store => {
      const storeLink = document.createElement('a');
      storeLink.classList.add('store-card');
      storeLink.href = `/stores/${store.id}`;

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
