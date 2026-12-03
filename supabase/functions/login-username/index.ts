import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.58.0";

const url = Deno.env.get("SUPABASE_URL")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const siteUrl = "https://nekrooslkkk.github.io/Cuidandroga-FORO/encuesta.html";
const allowedOrigins = new Set([
  "https://nekrooslkkk.github.io",
  "http://localhost:8000",
  "http://127.0.0.1:8000",
]);
const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const auth = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const headers = {
    "Access-Control-Allow-Origin": allowedOrigins.has(origin) ? origin : "https://nekrooslkkk.github.io",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
    "Content-Type": "application/json",
  };
  const reply = (body: Record<string, unknown>, status = 200) =>
    new Response(JSON.stringify(body), { status, headers });

  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST" || !allowedOrigins.has(origin)) return reply({ error: "Solicitud no válida." }, 403);

  try {
    const body = await req.json();

    if (body.action === "signup") {
      const email = String(body.email || "").trim().toLowerCase();
      const username = String(body.username || "").trim().replace(/^@/, "");
      const password = String(body.password || "");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[A-Za-zÁÉÍÓÚÑáéíóúñ0-9._]{3,20}$/.test(username) || password.length < 6 || password.length > 128) {
        return reply({ error: "Revisa el correo, el nombre de usuario y la contraseña." }, 400);
      }
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { username },
      });
      if (createError || !created.user) return reply({ error: "No se pudo crear la cuenta. Revisa si el correo o el usuario ya existen." }, 409);
      const { data: signedIn, error: signInError } = await auth.auth.signInWithPassword({ email, password });
      if (signInError || !signedIn.session) return reply({ error: "La cuenta se creó; vuelve a iniciar sesión." }, 401);
      return reply({ access_token: signedIn.session.access_token, refresh_token: signedIn.session.refresh_token });
    }

    if (body.action === "verification") {
      const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
      if (!token) return reply({ error: "Inicia sesión para cambiar esta opción." }, 401);
      const { data: current, error: currentError } = await auth.auth.getUser(token);
      if (currentError || !current.user?.id || !current.user.email) return reply({ error: "La sesión venció. Inicia sesión otra vez." }, 401);
      const enabled = body.enabled === true;
      const { data: profile, error: profileError } = await admin.from("survey_profiles")
        .select("id,email_verification_required").eq("id", current.user.id).single();
      if (profileError || !profile) return reply({ error: "No encontramos la configuración de tu cuenta." }, 404);

      if (enabled) {
        const { error: updateError } = await admin.auth.admin.updateUserById(current.user.id, { email_confirm: false });
        if (updateError) return reply({ error: "No se pudo activar la verificación." }, 400);
        const { error: resendError } = await auth.auth.resend({
          type: "signup",
          email: current.user.email,
          options: { emailRedirectTo: siteUrl },
        });
        if (resendError) {
          await admin.auth.admin.updateUserById(current.user.id, { email_confirm: true });
          return reply({ error: "No se pudo enviar el correo. Revisa la URL de retorno permitida en Supabase." }, 400);
        }
      } else {
        const { error: updateError } = await admin.auth.admin.updateUserById(current.user.id, { email_confirm: true });
        if (updateError) return reply({ error: "No se pudo desactivar la verificación." }, 400);
      }

      const { error: saveError } = await admin.from("survey_profiles")
        .update({ email_verification_required: enabled }).eq("id", current.user.id);
      if (saveError) return reply({ error: "No se pudo guardar la preferencia." }, 500);
      return reply({ enabled, email_sent: enabled });
    }

    if (body.action !== "login") return reply({ error: "Solicitud no válida." }, 400);
    const identifier = String(body.identifier || "").trim();
    const password = String(body.password || "");
    if (!identifier || password.length < 6 || password.length > 128) return reply({ error: "El usuario o la contraseña no coinciden." }, 401);

    let email = identifier.toLowerCase();
    let accountId: string | null = null;
    let verificationRequired = false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const username = identifier.replace(/^@/, "");
      if (!/^[A-Za-zÁÉÍÓÚÑáéíóúñ0-9._]{3,20}$/.test(username)) return reply({ error: "El usuario o la contraseña no coinciden." }, 401);
      const { data: profile, error: profileError } = await admin.from("survey_profiles")
        .select("id,email,email_verification_required").ilike("username", username).maybeSingle();
      if (profileError || !profile) return reply({ error: "El usuario o la contraseña no coinciden." }, 401);
      accountId = profile.id;
      verificationRequired = profile.email_verification_required;
      if (!profile.email) return reply({ error: "El usuario o la contraseña no coinciden." }, 401);
      email = profile.email;
    } else {
      const { data: profile } = await admin.from("survey_profiles").select("id,email_verification_required").eq("email", email).maybeSingle();
      if (profile) { accountId = profile.id; verificationRequired = profile.email_verification_required; }
    }

    const { data: signedIn, error: signInError } = await auth.auth.signInWithPassword({ email, password });
    if (signInError || !signedIn.session) {
      if (signInError?.message === "Email not confirmed" && verificationRequired) {
        return reply({ error: "Confirma tu correo desde el enlace que te enviamos." }, 401);
      }
      return reply({ error: "El usuario o la contraseña no coinciden." }, 401);
    }
    accountId = accountId || signedIn.user?.id || null;
    if (!accountId) return reply({ error: "No se pudo cargar tu cuenta." }, 401);
    const { data: profile } = await admin.from("survey_profiles").select("username,is_admin,email_verification_required").eq("id", accountId).single();
    return reply({
      access_token: signedIn.session.access_token,
      refresh_token: signedIn.session.refresh_token,
      profile,
      email: signedIn.user?.email,
      email_confirmed: !!signedIn.user?.email_confirmed_at,
    });
  } catch (_) {
    return reply({ error: "No se pudo completar la solicitud. Inténtalo de nuevo." }, 400);
  }
});
