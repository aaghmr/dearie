window.Dearie = window.Dearie || {};

// Lightweight client-side AES-256-GCM End-to-End Encryption
window.Dearie.E2EE = {
  VERIFIER_TOKEN: 'dearie-valid',
  generateSalt() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return btoa(String.fromCharCode(...bytes));
  },
  async deriveKey(password, saltB64) {
    const enc = new TextEncoder();
    const salt = Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0));
    const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  },
  // Domain-separated proof for cloud writes (cannot be used to derive the AES encryption key)
  async deriveAuthHash(password, saltB64) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: enc.encode('dearie-auth-v1:' + saltB64), iterations: 100000, hash: 'SHA-256' },
      baseKey,
      256
    );
    return btoa(String.fromCharCode(...new Uint8Array(bits)));
  },
  async encryptJson(data, key) {
    const iv = new Uint8Array(12);
    crypto.getRandomValues(iv);
    const enc = new TextEncoder();
    const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(data)));
    return JSON.stringify({
      __e2ee: true,
      iv: btoa(String.fromCharCode(...iv)),
      ct: btoa(String.fromCharCode(...new Uint8Array(cipher)))
    });
  },
  async decryptJson(raw, key) {
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.__e2ee) return parsed;
    const iv = Uint8Array.from(atob(parsed.iv), (c) => c.charCodeAt(0));
    const ct = Uint8Array.from(atob(parsed.ct), (c) => c.charCodeAt(0));
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    return JSON.parse(new TextDecoder().decode(plain));
  },
  async createVerifier(key) {
    return this.encryptJson({ token: this.VERIFIER_TOKEN }, key);
  },
  async verifyKey(verifier, key) {
    try {
      const decoded = await this.decryptJson(verifier, key);
      return decoded && decoded.token === this.VERIFIER_TOKEN;
    } catch {
      return false;
    }
  }
};


