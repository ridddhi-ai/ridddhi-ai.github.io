/* ===================== SHARED NAV BUILDER ===================== */
function buildNav(activePage) {
  const pages = [
    { href: 'index.html', label: 'Home', id: 'home' },
    { href: 'stocks.html', label: 'Stocks', id: 'stocks' },
    { href: 'mutual-funds.html', label: 'Mutual Funds', id: 'mutual-funds' },
    { href: 'crypto.html', label: 'Crypto', id: 'crypto' },
    { href: 'gold.html', label: 'Gold', id: 'gold' },
    { href: 'real-estate.html', label: 'Real Estate', id: 'real-estate' },
    { href: 'fixed-deposit.html', label: 'Fixed Deposit', id: 'fixed-deposit' },
    { href: 'advisor.html', label: 'Advisor', id: 'advisor' },
  ];

  const links = pages.map(p =>
    `<li><a href="${p.href}" class="${p.id === activePage ? 'active' : ''}">${p.label}</a></li>`
  ).join('');

  const mobileLinks = pages.map(p =>
    `<a href="${p.href}" onclick="closeMenu()">${p.label}</a>`
  ).join('');

  const navHTML = `
<nav id="navbar">
  <a href="index.html" class="nav-logo">FutureFund Guide</a>
  <ul class="nav-links">
    ${links}
    <li id="nav-login-btn"><a href="login.html" class="nav-login">Login</a></li>
    <li id="nav-user-area" style="display:none;">
      <span class="nav-user-chip">
        <span class="nav-user-dot">●</span>
        <span id="nav-user-name"></span>
        <button onclick="FFG_AUTH.logout()" class="nav-logout-btn">Sign out</button>
      </span>
    </li>
  </ul>
  <div class="hamburger" onclick="toggleMenu()">
    <span></span><span></span><span></span>
  </div>
</nav>
<div class="mobile-menu" id="mobileMenu">
  ${mobileLinks}
  <div id="mob-login-btn"><a href="login.html" onclick="closeMenu()">🔒 Login</a></div>
  <div id="mob-user-area" style="display:none;">
    <span style="color:var(--teal);font-size:0.9rem;padding:10px 16px;display:block;" id="mob-user-name"></span>
    <a href="#" onclick="FFG_AUTH.logout()">Sign Out</a>
  </div>
</div>
`;
  document.getElementById('nav-placeholder').innerHTML = navHTML;

  // Mobile menu logic
  window.toggleMenu = () => {
    document.getElementById('mobileMenu').classList.toggle('open');
  };
  window.closeMenu = () => {
    document.getElementById('mobileMenu').classList.remove('open');
  };

  // Render user state
  FFG_AUTH.renderNavUser();
  // Also update mobile nav
  const session = FFG_AUTH.getSession();
  const mobLogin = document.getElementById('mob-login-btn');
  const mobUser = document.getElementById('mob-user-area');
  if (session && mobLogin && mobUser) {
    mobLogin.style.display = 'none';
    mobUser.style.display = 'block';
    const mn = document.getElementById('mob-user-name');
    if (mn) mn.textContent = '👤 ' + session.name;
  }
}
