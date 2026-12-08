console.log('Login SCRIPT initialized');

function togglePassword() {

  const password = document.getElementById('password');
  const eye = document.getElementById('eye');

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


const loginForm = document.querySelector('#loginForm');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(loginForm);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      console.log(result);

      if (!response.ok) {
        alert('Failed to login')
        return;
      }

      window.location.href = '/';

    } catch (error) {
      console.error('Login error:', error);
    }
  });
}