const PotadelAuth = {
  getSession() {
    try {
      return JSON.parse(localStorage.getItem(POTADEL_CONFIG.SESSION_KEY) || 'null');
    } catch (e) {
      return null;
    }
  },

  setSession(sessionObj) {
    localStorage.setItem(POTADEL_CONFIG.SESSION_KEY, JSON.stringify(sessionObj));
  },

  logout(redirectUrl = '../index.html') {
    localStorage.removeItem(POTADEL_CONFIG.SESSION_KEY);
    window.location.href = redirectUrl;
  },

  // Guard halaman Management: memastikan user sudah login & role-nya diizinkan
  requireManagementRole(allowedRoles, loginPath = '../index.html') {
    const sess = this.getSession();
    if (!sess || !sess.nama || !sess.role) {
      window.location.href = loginPath;
      return null;
    }
    if (sess.role !== 'OWNER' && !allowedRoles.includes(sess.role)) {
      alert(`Akses ditolak! Role ${sess.role} tidak diizinkan membuka halaman ini.`);
      this.redirectByRole(sess, './');
      return null;
    }
    return sess;
  },

  // Guard halaman POS Lapak
  requirePosSession(loginPath = './index.html') {
    const sess = this.getSession();
    if (!sess || !sess.nama || !sess.lapak) {
      window.location.href = loginPath;
      return null;
    }
    return sess;
  },

  redirectByRole(sess, pagesPrefix = './pages/') {
    const map = {
      OWNER: 'dashboard.html',
      FINANCE: 'finance.html',
      WAREHOUSE: 'warehouse.html',
      SELTER: 'selter.html'
    };
    const target = map[sess.role] || 'dashboard.html';
    window.location.href = pagesPrefix + target;
  }
};