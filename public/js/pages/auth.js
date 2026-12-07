import { login, signup } from '../api.js';

const form = document.getElementById('auth-form');
const errorEl = document.getElementById('error');
const nameField = document.getElementById('name-field');
const submitBtn = document.getElementById('submit-btn');
const toggleBtn = document.getElementById('toggle-btn');

let mode = 'login'; // or 'signup'

toggleBtn.addEventListener('click', () => {
  mode = mode === 'login' ? 'signup' : 'login';
  nameField.style.display = mode === 'signup' ? 'block' : 'none';
  submitBtn.textContent = mode === 'login' ? 'Log in' : 'Sign up';
  toggleBtn.textContent = mode === 'login' ? 'Need an account? Sign up' : 'Already have an account? Log in';
  errorEl.textContent = '';
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorEl.textContent = '';
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const name = document.getElementById('name').value.trim();
  const role = document.getElementById('role').value;

  try {
    if (mode === 'login') {
      await login({ email, password });
    } else {
      await signup({ name, email, password, role });
    }
    window.location.href = '/';
  } catch (err) {
    errorEl.textContent = err.message || 'Something went wrong';
  }
});
