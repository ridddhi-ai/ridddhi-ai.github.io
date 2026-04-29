/* ===================== FFG AUTH BACKEND (localStorage-based) ===================== */
const FFG_AUTH = (() => {
  const USERS_KEY = 'ffg_users';
  const SESSION_KEY = 'ffg_session';

  // Seed a demo user on first load
  const _seed = () => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    if (!users.find(u => u.email === 'demo@ffg.com')) {
      users.push({ name: 'Demo User', email: 'demo@ffg.com', password: 'demo1234', joined: Date.now() });
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  };

  const register = (name, email, password) => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    if (users.find(u => u.email === email)) return { ok: false, msg: 'Email already registered.' };
    users.push({ name, email, password, joined: Date.now() });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return { ok: true };
  };

  const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return { ok: false, msg: 'Invalid email or password.' };
    const session = { name: user.name, email: user.email, token: btoa(email + Date.now()), loginTime: Date.now() };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { ok: true, user: session };
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'login.html';
  };

  const getSession = () => {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
  };

  const isLoggedIn = () => !!getSession();

  // Guard: redirect to login if not authenticated
  const requireLogin = (redirect = 'login.html') => {
    if (!isLoggedIn()) {
      sessionStorage.setItem('ffg_intended', window.location.href);
      window.location.href = redirect;
      return false;
    }
    return true;
  };

  // Show login-required toast and block action
  const guardAction = (callback) => {
    if (!isLoggedIn()) {
      showLoginAlert();
      return;
    }
    callback();
  };

  const showLoginAlert = () => {
    // Remove existing
    const old = document.getElementById('ffg-login-alert');
    if (old) old.remove();

    const el = document.createElement('div');
    el.id = 'ffg-login-alert';
    el.innerHTML = `
      <div style="display:flex;align-items:center;gap:14px;">
        <div style="font-size:1.6rem;">🔒</div>
        <div>
          <div style="font-weight:700;font-size:0.95rem;margin-bottom:2px;color:#e8edf5;">Login Required</div>
          <div style="font-size:0.83rem;color:#7a8fa8;">Please sign in to use this feature.</div>
        </div>
        <a href="login.html" style="margin-left:auto;background:linear-gradient(135deg,#1a6bff,#00b894);color:#fff;padding:8px 18px;border-radius:100px;text-decoration:none;font-size:0.82rem;font-weight:600;white-space:nowrap;flex-shrink:0;">Sign In →</a>
      </div>
    `;
    Object.assign(el.style, {
      position:'fixed', bottom:'28px', left:'50%', transform:'translateX(-50%) translateY(80px)',
      background:'#1a2d4a', border:'1px solid rgba(26,107,255,0.35)',
      borderRadius:'16px', padding:'18px 24px', zIndex:'9999',
      boxShadow:'0 20px 60px rgba(0,0,0,0.5)', minWidth:'340px', maxWidth:'420px',
      transition:'transform 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.4s',
      opacity:'0'
    });
    document.body.appendChild(el);
    requestAnimationFrame(() => {
      el.style.transform = 'translateX(-50%) translateY(0)';
      el.style.opacity = '1';
    });
    setTimeout(() => {
      el.style.transform = 'translateX(-50%) translateY(80px)';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 400);
    }, 3500);
  };

  // Render nav user state
  const renderNavUser = () => {
    const session = getSession();
    const loginBtn = document.getElementById('nav-login-btn');
    const userArea = document.getElementById('nav-user-area');
    if (!loginBtn && !userArea) return;
    if (session) {
      if (loginBtn) loginBtn.style.display = 'none';
      if (userArea) {
        userArea.style.display = 'flex';
        const nameEl = document.getElementById('nav-user-name');
        if (nameEl) nameEl.textContent = session.name.split(' ')[0];
      }
    } else {
      if (loginBtn) loginBtn.style.display = '';
      if (userArea) userArea.style.display = 'none';
    }
  };

  _seed();
  return { register, login, logout, getSession, isLoggedIn, requireLogin, guardAction, showLoginAlert, renderNavUser };
})();
