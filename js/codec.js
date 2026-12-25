// Malaysian WhatsApp normalizer, reference code generator, and local draft store

window.HarithCodec = (function () {
  const STORAGE_KEY = 'harith_letters_v1';

  function normalizeWhatsapp(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('60')) return digits;
    if (digits.startsWith('0')) return '6' + digits;
    return digits;
  }

  function generateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let suffix = '';
    for (let i = 0; i < 4; i += 1) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    return 'HRT-' + suffix;
  }

  function saveLetter(letter) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const next = Array.isArray(list) ? [letter, ...list].slice(0, 20) : [letter];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    return letter;
  }

  return {
    normalizeWhatsapp,
    generateCode,
    saveLetter,
  };
})();
