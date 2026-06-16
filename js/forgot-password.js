const step1Card = document.getElementById('step1Card');
const step2Card = document.getElementById('step2Card');
const pageTitle = document.getElementById('pageTitle');

const forgotForm = document.getElementById('forgotPasswordForm');
const resetForm = document.getElementById('resetPasswordForm');

const submitBtn = document.getElementById('submitBtn');
const resetBtn = document.getElementById('resetBtn');

forgotForm.addEventListener('submit', function (e) {
    e.preventDefault();

    // get email value
    const emailValue = document.getElementById('email').value;

    // pass email to hidden field
    document.getElementById('hiddenEmail').value = emailValue;

    submitBtn.innerText = "Sending...";
    submitBtn.disabled = true;

    setTimeout(() => {
        // hide first card
        step1Card.classList.add('hide');

        // show second card
        step2Card.classList.remove('hide');

        // change title
        pageTitle.innerText = "Reset Your Password";

        submitBtn.innerText = "Continue";
        submitBtn.disabled = false;
    }, 1000);
});

