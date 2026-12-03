/* Auth compartida entre el foro y la encuesta. */
(function () {
  "use strict";
  const CD = window.CD;
  const URL = "https://lbikxnybdpmegvyuvzgf.supabase.co";
  const KEY = "sb_publishable_Clp90myn97JtNM0KJehvaw_ybwPIbFX";
  const ENDPOINT = URL + "/functions/v1/login-username";
  const SITE_URL = "https://nekrooslkkk.github.io/Cuidandroga-FORO/encuesta.html";
  const client = window.supabase.createClient(URL, KEY);
  const headers = { "Content-Type": "application/json", apikey: KEY };

  async function post(body, token) {
    const h = Object.assign({}, headers);
    if (token) h.Authorization = "Bearer " + token;
    const response = await fetch(ENDPOINT, { method: "POST", headers: h, body: JSON.stringify(body) });
    const data = await response.json();
    return response.ok ? { data } : { error: new Error(data.error || "No se pudo completar la solicitud.") };
  }

  async function setSession(data) {
    const { data: sessionData, error } = await client.auth.setSession({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
    });
    return error ? { error } : { data: Object.assign({}, data, { user: sessionData.user }) };
  }

  CD.Auth = {
    client,
    siteUrl: SITE_URL,
    async signIn(identifier, password) {
      try {
        const result = await post({ action: "login", identifier, password });
        if (result.error) return result;
        return await setSession(result.data);
      } catch (_) { return { error: new Error("No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.") }; }
    },
    async signUp({ email, username, password }) {
      try {
        const result = await post({ action: "signup", email, username, password });
        if (result.error) return result;
        return await setSession(result.data);
      } catch (_) { return { error: new Error("No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.") }; }
    },
    async setVerification(enabled) {
      try {
        const { data: sessionData, error: sessionError } = await client.auth.getSession();
        const token = sessionData.session && sessionData.session.access_token;
        if (sessionError || !token) return { error: new Error("Inicia sesión con tu cuenta para cambiar esta opción.") };
        return await post({ action: "verification", enabled: !!enabled }, token);
      } catch (_) { return { error: new Error("No se pudo conectar. Inténtalo de nuevo.") }; }
    },
    async signOut() { await client.auth.signOut(); },
    async session() { return client.auth.getSession(); },
  };
})();
