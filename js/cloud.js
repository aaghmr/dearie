(() => {
  window.Dearie = window.Dearie || {};

  // 👇 KEEP YOUR EXISTING 2 SUPABASE DETAILS BETWEEN THE SINGLE QUOTES 👇
  const SUPABASE_URL = 'https://zoeltunmkqyeybtzmzci.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_rv-oFrMpJzE2QuzR4MjvqA_0O6FBBAF';

  const isConfigured =
    typeof SUPABASE_URL === 'string' &&
    typeof SUPABASE_KEY === 'string' &&
    SUPABASE_URL.startsWith('https://') &&
    !SUPABASE_URL.includes('PASTE_YOUR_') &&
    SUPABASE_KEY.length > 20 &&
    !SUPABASE_KEY.includes('PASTE_YOUR_');

  let client = null;
  const getClient = () => {
    if (!isConfigured || !window.supabase || !window.supabase.createClient) return null;
    if (!client) {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false }
      });
    }
    return client;
  };

  window.Dearie.Cloud = {
    isEnabled() {
      return !!getClient();
    },

    async checkUsername(username) {
      const sb = getClient();
      if (!sb) return { ok: false, error: 'disabled' };
      try {
        const { data, error } = await sb.rpc('dearie_check_username', { p_username: username });
        if (error) return { ok: false, error: error.message };
        return { ok: true, taken: !!data };
      } catch {
        return { ok: false, error: 'network' };
      }
    },

    async signup({ username, name, salt, verifier, authHash, encryptedEntries }) {
      const sb = getClient();
      if (!sb) return { ok: false, error: 'disabled' };
      try {
        const { data, error } = await sb.rpc('dearie_signup', {
          p_username: username,
          p_name: name,
          p_salt: salt,
          p_verifier: verifier,
          p_auth_hash: authHash,
          p_encrypted_entries: encryptedEntries
        });
        if (error) return { ok: false, error: error.message };
        return data || { ok: false, error: 'unknown' };
      } catch {
        return { ok: false, error: 'network' };
      }
    },

    // Step 1 of secure login: fetch only the salt
    async getSalt(username) {
      const sb = getClient();
      if (!sb) return { ok: false, error: 'disabled' };
      try {
        const { data, error } = await sb.rpc('dearie_get_salt', { p_username: username });
        if (error) return { ok: false, error: error.message };
        return data || { ok: false, error: 'not_found' };
      } catch {
        return { ok: false, error: 'network' };
      }
    },

    // Step 2 of secure login: verify authHash on the server before returning encrypted vault
    async login({ username, authHash }) {
      const sb = getClient();
      if (!sb) return { ok: false, error: 'disabled' };
      try {
        const { data, error } = await sb.rpc('dearie_login', {
          p_username: username,
          p_auth_hash: authHash
        });
        if (error) return { ok: false, error: error.message };
        return data || { ok: false, error: 'unauthorized' };
      } catch {
        return { ok: false, error: 'network' };
      }
    },

    async saveEntries({ username, authHash, encryptedEntries }) {
      const sb = getClient();
      if (!sb) return { ok: false, error: 'disabled' };
      try {
        const { data, error } = await sb.rpc('dearie_save_entries', {
          p_username: username,
          p_auth_hash: authHash,
          p_encrypted_entries: encryptedEntries
        });
        if (error) return { ok: false, error: error.message };
        return data || { ok: false, error: 'unknown' };
      } catch {
        return { ok: false, error: 'network' };
      }
    },

    async updateProfile({ username, authHash, newName = null, newUsername = null }) {
      const sb = getClient();
      if (!sb) return { ok: false, error: 'disabled' };
      try {
        const { data, error } = await sb.rpc('dearie_update_profile', {
          p_username: username,
          p_auth_hash: authHash,
          p_new_name: newName,
          p_new_username: newUsername
        });
        if (error) return { ok: false, error: error.message };
        return data || { ok: false, error: 'unknown' };
      } catch {
        return { ok: false, error: 'network' };
      }
    },

    async deleteAccount({ username, authHash }) {
      const sb = getClient();
      if (!sb) return { ok: false, error: 'disabled' };
      try {
        const { data, error } = await sb.rpc('dearie_delete_account', {
          p_username: username,
          p_auth_hash: authHash
        });
        if (error) return { ok: false, error: error.message };
        return data || { ok: false, error: 'unknown' };
      } catch {
        return { ok: false, error: 'network' };
      }
    }
  };
})();
