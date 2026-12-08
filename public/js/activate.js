const inputs = document.querySelectorAll('.digit');

console.log(inputs);

inputs.forEach((input, index) => {
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '');

    if (input.value && index < inputs.length - 1) {
      inputs[index + 1].focus();
    }

  });

  input.addEventListener('keydown', (event) => {

    if (
      event.key === 'Backspace' &&
      !input.value &&
      index > 0
    ) {
      inputs[index - 1].focus();
    }

  });

  input.addEventListener('paste', (event) => {

    event.preventDefault();

    const pastedCode = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, inputs.length);

    pastedCode.split('').forEach((digit, i) => {
      inputs[i].value = digit;
    });

    if (pastedCode.length === inputs.length) {
      inputs[inputs.length - 1].focus();
    } else {
      inputs[pastedCode.length].focus();
    }

  });

});

const resendButton = document.getElementById('resendCode');
const timer = document.getElementById('timer');

let seconds = 50;
let countdown;


function startTimer() {

  seconds = 50;

  resendButton.disabled = true;

  resendButton.classList.add('disabled');

  timer.textContent = `(${seconds}s)`;


  countdown = setInterval(() => {

    seconds--;

    timer.textContent = `(${seconds}s)`;


    if (seconds <= 0) {

      clearInterval(countdown);

      timer.textContent = '';

      resendButton.disabled = false;

      resendButton.classList.remove('disabled');

    }

  }, 1000);
}


resendButton.addEventListener('click', async () => {

  if (resendButton.disabled) {
    return;
  }


  try {

    resendButton.disabled = true;

    resendButton.textContent = 'Sending...';


    const response = await fetch('/users/resend-code', {

      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      }

    });


    const result = await response.json();


    if (!response.ok) {

      alert(result.message || 'Failed to resend code');

      resendButton.disabled = false;

      resendButton.textContent = 'Resend code';

      return;
    }


    resendButton.textContent = 'Resend code';

    startTimer();


    console.log(result);

  } catch (error) {

    console.log(error);

    resendButton.disabled = false;

    resendButton.textContent = 'Resend code';

    alert('Something went wrong');

  }

});


const activateForm = document.getElementById('activateForm');


if (activateForm) {
  activateForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const activationToken = Array.from(inputs).map(input => input.value).join('');

    if (activationToken.length !== 6) {
      alert('Code this is 6-digit');
    }

    try {
      const response = await fetch('/users/activate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({activationToken}),
      });

      const result = await response.json();

      console.log(result);

      if (!response.ok) {
        alert('Failed to activate');
      }

      window.location.href = '/users/login';
    } catch (e) {
      console.error(e);
    }
  })
}

