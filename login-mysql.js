async function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    return showError('login-error', 'Please fill in all fields.');
  }

  const res = await FFG_AUTH.login(email, password);
  if (!res.ok) return showError('login-error', res.msg);

  const intended = sessionStorage.getItem('ffg_intended') || 'index.html';
  sessionStorage.removeItem('ffg_intended');
  window.location.href = intended;
}

async function doRegister() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;

  if (!name || !email || !password) {
    return showError('reg-error', 'Please fill in all fields.');
  }

  if (password.length < 6) {
    return showError('reg-error', 'Password must be at least 6 characters.');
  }

  const res = await FFG_AUTH.register(name, email, password);
  if (!res.ok) return showError('reg-error', res.msg);

  const success = document.getElementById('reg-success');
  success.textContent = 'Account created! Signing you in...';
  success.style.display = 'block';

  setTimeout(async () => {
    const loginRes = await FFG_AUTH.login(email, password);
    if (!loginRes.ok) return showError('reg-error', loginRes.msg);
    window.location.href = 'index.html';
  }, 1200);
}
