// URL-safe UTF-8 Base64 codec, Malaysian WhatsApp normalizer, and localStorage store

window.HarithCodec = (function () {
  const STORAGE_KEY = 'harith_letters_v1';

  function encodePayload(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodePayload(token) {
    if (!token || typeof token !== 'string') return null;
    try {
      let b64 = token.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4 !== 0) b64 += '=';
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return null;
    }
  }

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

  function readAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeAll(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 30)));
    } catch {
      // Ignore storage quota errors
    }
  }

  function saveLetter(letter) {
    const list = readAll();
    const idx = list.findIndex((item) => item.id === letter.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...letter };
    } else {
      list.unshift(letter);
    }
    writeAll(list);
    return letter;
  }

  function getLetter(id) {
    const target = String(id || '').trim().toUpperCase();
    return readAll().find((item) => item.id.toUpperCase() === target) || null;
  }

  function listLetters() {
    return readAll();
  }

  function saveReply(id, replyText) {
    const list = readAll();
    const idx = list.findIndex((item) => item.id.toUpperCase() === String(id).toUpperCase());
    if (idx < 0) return null;
    list[idx] = {
      ...list[idx],
      reply: replyText,
      repliedAt: new Date().toISOString(),
    };
    writeAll(list);
    return list[idx];
  }

  return {
    encodePayload,
    decodePayload,
    normalizeWhatsapp,
    generateCode,
    saveLetter,
    getLetter,
    listLetters,
    saveReply,
  };
})();
