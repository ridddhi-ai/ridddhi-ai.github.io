/* ===================== FFG AUTH CLIENT (MySQL API-backed) ===================== */
const FFG_AUTH = (() => {
  const SESSION_KEY = 'ffg_session';
  const API_BASE = window.FFG_API_BASE || 'http://localhost:3000/api';

  const setSession = (session) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  };

  const clearSession = () => {
    localStorage.removeItem(SESSION_KEY);
  };

  const getSession = () => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  };

  const isLoggedIn = () => !!getSession();

  const request = async (path, payload) => {
    let response;

    try {
      response = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      return {
        ok: false,
        msg: 'Unable to reach the MySQL auth server. Start the backend and try again.',
      };
    }

    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok) {
      return { ok: false, msg: data.msg || 'Request failed. Please try again.' };
    }

    return data;
  };

  const register = async (name, email, password) => request('/auth/register', { name, email, password });

  const login = async (email, password) => {
    const result = await request('/auth/login', { email, password });
    if (!result.ok || !result.user) return result;

    const session = {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
      token: btoa(`${result.user.email}:${Date.now()}`),
      loginTime: Date.now(),
    };

    setSession(session);
    return { ok: true, user: session };
  };

  const logout = () => {
    clearSession();
    window.location.href = 'login.html';
  };

  const requireLogin = (redirect = 'login.html') => {
    if (!isLoggedIn()) {
      sessionStorage.setItem('ffg_intended', window.location.href);
      window.location.href = redirect;
      return false;
    }
    return true;
  };

  const guardAction = (callback) => {
    if (!isLoggedIn()) {
      showLoginAlert();
      return;
    }
    callback();
  };

  const showLoginAlert = () => {
    const old = document.getElementById('ffg-login-alert');
    if (old) old.remove();

    const el = document.createElement('div');
    el.id = 'ffg-login-alert';
    el.innerHTML = `
      <div style="display:flex;align-items:center;gap:14px;">
        <div style="font-size:1.6rem;">Login</div>
        <div>
          <div style="font-weight:700;font-size:0.95rem;margin-bottom:2px;color:#e8edf5;">Login Required</div>
          <div style="font-size:0.83rem;color:#7a8fa8;">Please sign in to use this feature.</div>
        </div>
        <a href="login.html" style="margin-left:auto;background:linear-gradient(135deg,#1a6bff,#00b894);color:#fff;padding:8px 18px;border-radius:100px;text-decoration:none;font-size:0.82rem;font-weight:600;white-space:nowrap;flex-shrink:0;">Sign In</a>
      </div>
    `;
    Object.assign(el.style, {
      position: 'fixed',
      bottom: '28px',
      left: '50%',
      transform: 'translateX(-50%) translateY(80px)',
      background: '#1a2d4a',
      border: '1px solid rgba(26,107,255,0.35)',
      borderRadius: '16px',
      padding: '18px 24px',
      zIndex: '9999',
      boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
      minWidth: '340px',
      maxWidth: '420px',
      transition: 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.4s',
      opacity: '0',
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

  return {
    register,
    login,
    logout,
    getSession,
    isLoggedIn,
    requireLogin,
    guardAction,
    showLoginAlert,
    renderNavUser,
  };
})();
