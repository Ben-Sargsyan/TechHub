function togglePassword(inputId, eyeId) {

  const password = document.getElementById(inputId);
  const eye = document.getElementById(eyeId);

  if (password.type === 'password') {

    password.type = 'text';

    eye.classList.remove('fa-eye');
    eye.classList.add('fa-eye-slash');

  } else {

    password.type = 'password';

    eye.classList.remove('fa-eye-slash');
    eye.classList.add('fa-eye');

  }
}

const form = document.querySelector('form');

const password = document.getElementById('password');
const confirmPassword = document.getElementById('confirmPassword');

const message = document.getElementById('passwordMessage');
const wrapper = document.getElementById('confirmPasswordWrapper');


function checkPasswords() {

  const passwordValue = password.value;
  const confirmValue = confirmPassword.value;

  if (confirmValue === '') {

    message.textContent = '';

    message.className = 'password-message';

    wrapper.classList.remove('error');
    wrapper.classList.remove('success');

    return;
  }

  if (passwordValue !== confirmValue) {

    message.textContent = 'Passwords do not match';
    message.className = 'password-message error';

    wrapper.classList.remove('success');
    wrapper.classList.add('error');

    return;
  }

  message.textContent = 'Passwords match';
  message.className = 'password-message success';

  wrapper.classList.remove('error');
  wrapper.classList.add('success');
}


password.addEventListener('input', checkPasswords);

confirmPassword.addEventListener('input', checkPasswords);

form.addEventListener('submit', function (event) {

  if (password.value !== confirmPassword.value) {

    event.preventDefault();

    checkPasswords();

    confirmPassword.focus();
  }

});

const registerForm = document.getElementById('registerForm');

if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(registerForm);
        const data = Object.fromEntries(formData.entries());

        delete data.terms;
        delete data.confirmPassword;

        console.log(data);

        try {
            const response = await fetch('/users/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            console.log(result);

            if (!response.ok) {
                alert('Failed to register');
                return;
            }

            window.location.href = '/users/activate';

        } catch (e) {
            console.log(e);
        }
    });
}