const PotadelAPI = {
  async call(action, payload = {}) {
    const res = await fetch(POTADEL_CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        token: POTADEL_CONFIG.API_TOKEN,
        action: action,
        payload: payload
      })
    });

    if (!res.ok) {
      throw new Error(`HTTP Error ${res.status}`);
    }

    const json = await res.json();
    if (json.status !== 'success') {
      throw new Error(json.message || 'Terjadi kesalahan pada server.');
    }
    return json.data;
  },

  // Helper khusus simpan transaksi POS dengan fallback antrean offline otomatis
  async submitPosWithFallback(tx) {
    if (!navigator.onLine) {
      this.enqueueOfflinePos(tx);
      return { offline: true };
    }
    try {
      await this.call('submitPosTx', tx);
      return { offline: false };
    } catch (err) {
      this.enqueueOfflinePos(tx);
      return { offline: true };
    }
  },

  getOfflineQueue() {
    try {
      return JSON.parse(localStorage.getItem(POTADEL_CONFIG.OFFLINE_QUEUE_KEY) || '[]');
    } catch (e) {
      return [];
    }
  },

  enqueueOfflinePos(tx) {
    const q = this.getOfflineQueue();
    if (!q.some(item => item.receiptNo === tx.receiptNo)) {
      q.push(tx);
      localStorage.setItem(POTADEL_CONFIG.OFFLINE_QUEUE_KEY, JSON.stringify(q));
    }
  },

  async flushOfflineQueue() {
    const q = this.getOfflineQueue();
    if (q.length === 0 || !navigator.onLine) return { synced: 0 };
    const res = await this.call('syncOfflinePosBatch', { transactions: q });
    localStorage.setItem(POTADEL_CONFIG.OFFLINE_QUEUE_KEY, '[]');
    return res;
  }
};