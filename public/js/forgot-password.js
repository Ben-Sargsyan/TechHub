const forgotPasswordForm = document.getElementById('forgotPasswordForm');
console.log(forgotPasswordForm);

if (forgotPasswordForm) {
  forgotPasswordForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(forgotPasswordForm);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('/users/sendCode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      console.log(result);

      if (!response.ok) {
        alert('Failed to send code');
        return;
      }

      window.location.href = '/users/reset-password';
    } catch (e) {
      console.error(e);
    }
  });
}

console.log('Hello World');