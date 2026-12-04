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

  isSuperAdmin(sess) {
    if (!sess) return false;
    const role = String(sess.role || '').toUpperCase();
    const app = String(sess.appAccess || '').toUpperCase();
    return role === 'ADMIN' || role === 'OWNER' || app === 'ALL' || sess.isAdmin === true;
  },

  requireManagementRole(allowedRoles, loginPath = '../index.html') {
    const sess = this.getSession();
    if (!sess || !sess.nama || !sess.role) {
      window.location.href = loginPath;
      return null;
    }
    const role = String(sess.role).toUpperCase();
    if (!this.isSuperAdmin(sess) && !allowedRoles.map(r => r.toUpperCase()).includes(role)) {
      alert(`Akses ditolak! Role ${role} tidak memiliki izin membuka halaman ini.`);
      this.redirectByRole(sess, './');
      return null;
    }
    return sess;
  },

  requirePosSession(loginPath = './index.html') {
    const sess = this.getSession();
    const role = sess ? String(sess.role || '').toUpperCase() : '';
    const app = sess ? String(sess.appAccess || '').toUpperCase() : '';

    if (!sess || !sess.nama || !sess.lapak) {
      window.location.href = loginPath;
      return null;
    }
    if (!this.isSuperAdmin(sess) && role !== 'CREW' && role !== 'POS' && app !== 'POS') {
      alert(`Akun ${sess.nama} (${role}) tidak memiliki akses ke aplikasi POS.`);
      this.logout(loginPath);
      return null;
    }
    return sess;
  },

  redirectByRole(sess, pagesPrefix = './pages/') {
    const role = String(sess.role || '').toUpperCase();
    const map = {
      ADMIN: 'dashboard.html',
      OWNER: 'dashboard.html',
      FINANCE: 'finance.html',
      WAREHOUSE: 'warehouse.html',
      SELTER: 'selter.html'
    };
    const target = map[role] || 'dashboard.html';
    window.location.href = pagesPrefix + target;
  }
};