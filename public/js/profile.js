function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  });
}

async function getProfile() {
  try {
    const response = await fetch('/users/api/profile');

    const data = await response.json();

    const orders = document.getElementById('orders');

    orders.href = `/orders/${data.userData.id}`;

    const avatar = document.querySelector('.profile-avatar');

    if (data.userData.avatar) {
      avatar.src = data.userData.avatar;
    } else {
      avatar.src = '/image/avatar.png';
    }


    const fullName = document.querySelector('.fullName');

    fullName.textContent = data.userData.name;

    const email = document.querySelector('.userEmail');

    email.textContent = data.userData.email;

    const role = document.querySelector('.userRole');

    role.textContent = data.userData.role;

    const nameFull = document.querySelector('.nameFull');

    nameFull.textContent = data.userData.name;

    const emailUser = document.querySelector('.emailUser');

    emailUser.textContent = data.userData.email;

    const birthDate = document.querySelector('.birthDate');

    birthDate.textContent = formatDate(data.userData.birthDate);

    const dateBirth = document.querySelector('.dateBirth');

    dateBirth.textContent = formatDate(data.userData.birthDate);

    const phone = document.querySelector('.phone');

    if (data.userData.phoneNumber) {
      phone.textContent = data.userData.phoneNumber;
    } else {
      phone.innerHTML = `
        <div class="phone-add">
            <input 
                type="tel" 
                class="phone-input" 
                placeholder="+374 XX XX XX XX"
            >
            <button class="save-phone-btn">
                Save
            </button>
        </div>
    `;

      const input = phone.querySelector('.phone-input');
      const button = phone.querySelector('.save-phone-btn');

      button.addEventListener('click', async () => {
        const phoneNumber = input.value.trim();

        if (!phoneNumber) {
          input.focus();
          return;
        }

        try {
          const response = await fetch('/users/profile/phone', {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              phoneNumber
            })
          });

          const result = await response.json();

          if (!response.ok) {
            alert(result.message || 'Failed to save phone number');
            return;
          }

          phone.textContent = phoneNumber;

        } catch (error) {
          console.error(error);
          alert('Something went wrong');
        }
      });
    }
  } catch (e) {
    console.error(e);
  }
}

getProfile();

const changeAvatarBtn = document.querySelector('.change-avatar-btn');
const avatarModal = document.querySelector('#avatarModal');
const closeAvatarModal = document.querySelector('#closeAvatarModal');
const avatarOverlay = document.querySelector('.avatar-modal-overlay');

const avatarInput = document.querySelector('#avatarInput');
const avatarPreview = document.querySelector('#avatarPreview');
const profileAvatar = document.querySelector('.profile-avatar');

const uploadBtn = document.querySelector('#uploadAvatarBtn');
const avatarFileName = document.querySelector('#avatarFileName');
const avatarPlaceholder = document.querySelector('#avatarPlaceholder');

let selectedAvatar = null;

changeAvatarBtn.addEventListener('click', () => {
  avatarModal.classList.add('active');
});

function closeModal() {

  avatarModal.classList.remove('active');

  avatarInput.value = '';

  avatarPreview.src = '';
  avatarPreview.classList.remove('show');

  avatarPlaceholder.classList.remove('hidden');

  avatarFileName.textContent = 'No image selected';

  uploadBtn.disabled = true;

  selectedAvatar = null;
}


closeAvatarModal.addEventListener('click', closeModal);

avatarOverlay.addEventListener('click', closeModal);

avatarInput.addEventListener('change', () => {

  const file = avatarInput.files[0];

  if (!file) {
    return;
  }

  if (!file.type.startsWith('image/')) {

    alert('Please select an image.');

    avatarInput.value = '';

    return;
  }

  const maxSize = 5 * 1024 * 1024;

  if (file.size > maxSize) {

    alert('Image size must be less than 5 MB.');

    avatarInput.value = '';

    return;
  }

  selectedAvatar = file;

  avatarFileName.textContent = file.name;

  const reader = new FileReader();

  reader.onload = (event) => {

    avatarPreview.src = event.target.result;

    avatarPreview.classList.add('show');

    avatarPlaceholder.classList.add('hidden');

  };

  reader.readAsDataURL(file);

  uploadBtn.disabled = false;

});

uploadBtn.addEventListener('click', async () => {

  if (!selectedAvatar) {

    alert('Please select an image first.');

    return;
  }


  try {
    const formData = new FormData();

    formData.append('avatar', selectedAvatar);

    uploadBtn.disabled = true;

    uploadBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Uploading...
        `;


    const response = await fetch('/users/avatar', {

      method: 'POST',

      body: formData

    });


    const data = await response.json();


    if (!response.ok) {

      throw new Error(
        data.message || 'Failed to upload avatar'
      );

    }


    console.log('Avatar uploaded:', data);

    if (data.avatar) {

      profileAvatar.src = data.avatar;

    }

    if (data.user?.avatar) {

      profileAvatar.src = data.user.avatar;

    }

    closeModal();


  } catch (error) {

    console.error('Avatar upload error:', error);

    alert(error.message || 'Failed to upload avatar');


  } finally {

    uploadBtn.disabled = false;

    uploadBtn.innerHTML = `
            <i class="fa-solid fa-upload"></i>
            Upload
        `;

  }

});


async function modal() {
  try {
    const response = await fetch('/users/api/profile');

    const data = await response.json();

    const editProfileBtn = document.querySelector('.edit-profile-btn');

    const editProfileModal = document.querySelector('#editProfileModal');

    const closeEditProfileModal =
      document.querySelector('#closeEditProfileModal');

    const cancelEditProfile =
      document.querySelector('#cancelEditProfile');

    const editProfileOverlay =
      document.querySelector('.edit-profile-overlay');

    const editFullName =
      document.querySelector('#editFullName');

    editFullName.value = data.userData.name;

    const editEmail =
      document.querySelector('#editEmail');

    editEmail.value = data.userData.email;

    const editPhone =
      document.querySelector('#editPhone');

    editPhone.value = data.userData.phoneNumber;

    const editBirthDate =
      document.querySelector('#editBirthDate');

    editBirthDate.value = data.userData.birthDate;

    editProfileBtn.addEventListener('click', () => {

      editProfileModal.classList.add('active');

    });

    function closeEditModal() {

      editProfileModal.classList.remove('active');

    }

    closeEditProfileModal.addEventListener(
      'click',
      closeEditModal
    );

    cancelEditProfile.addEventListener(
      'click',
      closeEditModal
    );

    editProfileOverlay.addEventListener(
      'click',
      closeEditModal
    );

    document.addEventListener('keydown', (event) => {

      if (
        event.key === 'Escape' &&
        editProfileModal.classList.contains('active')
      ) {

        closeEditModal();

      }

    });
  } catch (e) {
    console.error(e);
  }
}

modal();

const logoutBtn = document.querySelector('.logout-btn');

console.log(logoutBtn);

if (logoutBtn) {
  logoutBtn.addEventListener('click', async(e) => {
    console.log('Logout');
    e.preventDefault();

    try {
      const response = await fetch('/users/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
      });

      const data = await response.json();

      console.log(data);

      if (!response.ok) {
        alert('Failed');
      }

      window.location.href = '/users/login';
    } catch (e) {
      console.error(e);
    }
  })
}

const editProfileForm = document.getElementById('editProfileForm');

if (editProfileForm) {
  editProfileForm.addEventListener('submit', async(e) => {
    e.preventDefault();

    const formData = new FormData(editProfileForm);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('/users/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      console.log(result);

      if (!response.ok) {
        alert('Failed');
        return;
      }

      window.location.reload();
    } catch (e) {
      console.error(e);
    }
  })
}
