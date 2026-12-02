/* Encuesta CUIDANDROGA, guardada con Supabase Auth y Postgres. */
(function () {
  "use strict";

  const FORM = {
    id: "1FAIpQLSfKsduixCEtCXuFseIxkYZkkuKTGp_a1aw-3vIVcgkvMxZ0tw",
    title: "Encuesta sobre estrés académico y uso de medicamentos en estudiantes de Derecho",
    description: "Esta encuesta tiene fines exclusivamente académicos. Su objetivo es conocer la percepción del estrés académico y el posible uso de medicamentos entre estudiantes de Derecho.\nLa respuesta se asocia a tu cuenta para evitar respuestas duplicadas y permitir su revisión por el equipo administrador. No es anónima. La encuesta es realizada por estudiantes de la carrera de Periodismo UNAB.",
    sections: [
      {
        title: "",
        questions: [
          { entry: "663892157", type: "radio", required: true, title: "¿En qué año de la carrera te encuentras?", options: ["Primer año", "Segundo año", "Tercer año", "Cuarto año", "Quinto año"] },
          { entry: "1122977302", type: "scale", required: true, title: "¿Qué tan estresante consideras la carga académica de la carrera de Derecho?", min: 1, max: 5, minLabel: "Nada estresante", maxLabel: "Extremadamente estresante" },
          { entry: "2024390528", type: "radio", required: true, title: "Durante este semestre ¿con qué frecuencia has sentido estrés debido a la carga académica?", options: ["Nunca", "Rara vez", "A veces", "Casi siempre", "Siempre"] },
          { entry: "1307345166", type: "checkbox", required: true, title: "¿Has sentido que el estrés académico ha afectado alguno de los siguientes aspectos", options: ["Sueño", "Concentración", "Estado de ánimo", "Rendimiento académico", "Relaciones personales", "Ninguno de los anteriores"] }
        ]
      },
      {
        title: "Uso de medicamentos estimulantes",
        questions: [
          { entry: "467654025", type: "radio", required: true, title: "¿Alguna vez has utilizado medicamentos estimulantes (como modafinili, Samexid/lisdexanfetamina, metilfenidato/ritalin/concerta u otros) para mejorar tu rendimiento académico?", options: ["Sí, con indicación médica.", "Sí, sin indicación médica.", "No, nunca los he utilizado."] },
          { entry: "322954065", type: "checkbox", required: true, title: "Solo si la respuesta fue \"Sí\"\n¿Para qué tipo de situaciones utilizaste estos medicamentos?", options: ["Estudiar para una prueba", "Leer un libro", "Para rendir un exámen", "Para exponer una presentación", { other: true }] },
          { entry: "1657757197", type: "radio", required: true, title: "Solo si la respuesta fue \"Sí\"\n¿Cuál fue el principal motivo?", options: ["Mantenerme despierto(a)", "Mejorar mi concentración", "Estudiar durante más horas", "Preparar un examen", "Presión académica", { other: true }] },
          { entry: "1200956711", type: "radio", required: true, title: "¿Con qué frecuencia los has utilizado?", options: ["Una sola vez", "Menos de una vez al mes", "Una vez al mes", "Varias veces al mes", "Una vez por semana o más"] },
          { entry: "2112973292", type: "radio", required: true, title: "¿Quién te facilitó o recomendó el medicamento?", options: ["Un médico", "Un familiar", "Amigo o compañero", "Lo conseguí por mi cuenta", "Lo encontré por RRSS", "Se habla en el campus", { other: true }] }
        ]
      },
      {
        title: "Percepción.",
        questions: [
          { entry: "73554057", type: "radio", required: true, title: "¿Crees que el uso de medicamentos para mejorar el rendimiento académico es un problema entre estudiantes de Derecho?  ", options: ["Sí, muy frecuente.", "Sí, pero poco frecuente.", "No."] },
          { entry: "669465436", type: "radio", required: true, title: "¿Conoces personalmente a algún estudiante que haya utilizado medicamentos estimulantes sin receta para estudiar?  ", options: ["Sí", "No"] },
          { entry: "529258113", type: "radio", required: true, title: "¿Cuáles crees que son las principales causas de este fenómeno?  ", options: ["Exceso de carga académica", "Presión por obtener buenas notas", "Competencia entre compañeros", "Falta de sueño", "Fácil acceso a medicamentos", "Estrés o ansiedad", "Recomendación de amigos", { other: true }] },
          { entry: "334006379", type: "radio", required: true, title: "¿Consideras que la universidad debería ofrecer más apoyo para manejar el estrés académico?  ", options: ["Sí", "No"] }
        ]
      },
      {
        title: "Efectos percibidos",
        questions: [
          { entry: "1944008448", type: "checkbox", required: true, title: "AL CONSUMIR: ¿Experimentaste alguno de los siguientes efectos mientras utilizabas estos medicamentos? Elige 1 o más", options: ["Mayor concentración.", "Mayor tiempo de estudio.", "Insomnio.", "Ansiedad.", "Palpitaciones o aumento del ritmo cardíaco.", "Disminución del apetito.", "Dolor de cabeza.", "Irritabilidad.", "Ningún efecto.", { other: true }] },
          { entry: "822678299", type: "checkbox", required: true, title: "Después de dejar de consumir: \n¿Has experimentado alguno de los siguientes efectos al dejar de utilizar estos medicamentos?", options: ["Cansancio o fatiga.", "Dificultad para concentrarme.", "Somnolencia.", "Desmotivación.", "Cambios en el estado de ánimo.", "Ansiedad.", "Necesidad de volver a consumir para estudiar.", "No he experimentado efectos.", "Nunca he dejado de utilizarlos.", { other: true }] },
          { entry: "1437429164", type: "radio", required: true, title: "  ¿Alguna vez has sentido que necesitabas estos medicamentos para rendir académicamente?  ", options: ["Sí.", "No."] },
          { entry: "278174304", type: "radio", required: true, title: "  En periodos de alta carga académica (pruebas, exámenes o entregas), ¿con qué frecuencia has utilizado estos medicamentos?  ", options: ["Nunca.", "Una vez.", "Ocasionalmente.", "Frecuentemente.", "Casi siempre."] },
          { entry: "820055079", type: "radio", required: true, title: "¿Recomendarías el uso de estos medicamentos para mejorar el rendimiento académico?", options: ["Sí.", "No."] }
        ]
      }
    ]
  };

  const SUPABASE_URL = "https://lbikxnybdpmegvyuvzgf.supabase.co";
  const SUPABASE_KEY = "sb_publishable_Clp90myn97JtNM0KJehvaw_ybwPIbFX";
  const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const root = document.getElementById("encuestaContenido");
  const html = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lineas = value => html(value).replace(/\n/g, "<br>");
  let user = null, profile = null, config = { id: 1, title: FORM.title, description: FORM.description, sections: FORM.sections };

  function authView(note) {
    document.getElementById("estadoCuenta").textContent = "Sin sesión";
    root.innerHTML = '<div class="encuesta-intro"><h2>' + html(FORM.title) + '</h2><p>Inicia sesión para responder. Tu respuesta quedará asociada a tu cuenta para evitar duplicados y permitir que el equipo administrador la revise. No es anónima; solo podrás enviarla una vez.</p></div>' +
      '<form id="authForm" class="encuesta-auth"><label>Correo<input type="email" name="email" autocomplete="email" required></label>' +
      '<label>Contraseña<input type="password" name="password" minlength="6" autocomplete="current-password" required></label>' +
      '<label id="usernameWrap" hidden>Nombre de usuario<input type="text" name="username" maxlength="24" autocomplete="username"></label>' +
      '<p id="authError" class="error" role="alert" ' + (note ? '' : 'hidden') + '>' + html(note || "") + '</p>' +
      '<div class="encuesta-acciones"><button class="btn-aero grande" id="authSubmit">Iniciar sesión</button><button class="btn-vista" type="button" id="authToggle">Crear cuenta</button><a class="btn-vista" href="index.html">Volver al foro</a></div></form>';
    const form = document.getElementById("authForm"), toggle = document.getElementById("authToggle"), username = document.getElementById("usernameWrap");
    let signup = false;
    toggle.onclick = () => { signup = !signup; username.hidden = !signup; form.elements.password.autocomplete = signup ? "new-password" : "current-password"; document.getElementById("authSubmit").textContent = signup ? "Crear cuenta" : "Iniciar sesión"; toggle.textContent = signup ? "Ya tengo cuenta" : "Crear cuenta"; };
    form.onsubmit = async e => {
      e.preventDefault(); const submit = document.getElementById("authSubmit"); submit.disabled = true;
      const email = form.elements.email.value.trim().toLowerCase(), password = form.elements.password.value;
      const result = signup ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.href, data: { username: form.elements.username.value.trim() || email.split("@")[0] } } }) : await supabase.auth.signInWithPassword({ email, password });
      submit.disabled = false;
      if (result.error) { const er = document.getElementById("authError"); er.textContent = result.error.message; er.hidden = false; return; }
      if (signup && !result.data.session) { authView("Cuenta creada. Revisa tu correo para confirmar la cuenta y luego inicia sesión."); return; }
      await start(result.data.user);
    };
  }

  async function start(current) {
    user = current;
    const p = await supabase.from("survey_profiles").select("username,is_admin").eq("id", user.id).single();
    if (p.error) { authView("No se pudo cargar el perfil. Actualiza la página e inténtalo otra vez."); return; }
    profile = p.data;
    const c = await supabase.from("survey_config").select("title,description,sections").eq("id", 1).single();
    if (!c.error) config = { ...config, ...c.data, sections: c.data.sections && c.data.sections.length ? c.data.sections : FORM.sections };
    document.getElementById("estadoCuenta").innerHTML = '<span>' + html(profile.username) + '</span> <button type="button" class="link" id="salir">Salir</button>';
    document.getElementById("salir").onclick = async () => { await supabase.auth.signOut(); user = null; profile = null; authView(); };
    document.title = config.title + " · CUIDANDROGA"; const title = document.querySelector(".banda-titulo"); if (title) title.textContent = config.title;
    const resp = await supabase.from("survey_responses").select("id").eq("user_id", user.id).maybeSingle();
    if (resp.data) thanks(); else renderForm();
    if (profile.is_admin) renderAdmin();
  }

  function thanks() {
    root.innerHTML = '<div class="encuesta-gracias"><div class="cap-ico">✓</div><h2>¡Gracias por responder!</h2><p>Tu respuesta quedó guardada en tu cuenta. Ya registramos una respuesta.</p><a class="btn-aero grande" href="index.html">Volver al foro</a></div>';
  }

  function renderOption(q, option, index) {
    const other = typeof option === "object" && option.other, value = other ? "__other_option__" : String(option), label = other ? "Otro" : String(option), control = q.type === "checkbox" ? "checkbox" : "radio";
    return '<label class="encuesta-op"><input type="' + control + '" name="q' + q.entry + '" value="' + html(value) + '" data-other="' + (other ? "1" : "0") + '"><span>' + html(label) + '</span></label>' + (other ? '<label class="encuesta-otro" hidden>Escribe tu respuesta<input type="text" data-other-response autocomplete="off"></label>' : "");
  }
  function renderQuestion(q) {
    const title = '<legend>' + lineas(q.title) + (q.required ? ' <span class="encuesta-obligatoria" aria-label="obligatoria">*</span>' : "") + '</legend>'; let fields = "";
    if (q.type === "radio" || q.type === "checkbox") fields = q.options.map((o, i) => renderOption(q, o, i)).join("");
    else if (q.type === "scale") fields = '<div class="encuesta-escala"><span>' + html(q.minLabel || "") + '</span><div class="encuesta-escala-op">' + Array.from({length:q.max-q.min+1},(_,i)=>q.min+i).map(n=>'<label><input type="radio" name="q' + q.entry + '" value="' + n + '"><span>' + n + '</span></label>').join("") + '</div><span>' + html(q.maxLabel || "") + '</span></div>';
    else if (q.type === "short" || q.type === "paragraph") fields = q.type === "paragraph" ? '<textarea rows="4"></textarea>' : '<input type="text">';
    return '<fieldset class="encuesta-pregunta" data-question="' + html(q.entry) + '" data-type="' + html(q.type) + '" data-required="' + (q.required ? "1" : "0") + '">' + title + '<div class="encuesta-campos">' + fields + '</div><p class="error encuesta-error" role="alert" hidden></p></fieldset>';
  }
  function renderForm() {
    const sections = config.sections.map(s => '<section class="encuesta-seccion">' + (s.title ? '<h2>' + html(s.title) + '</h2>' : '') + s.questions.map(renderQuestion).join('') + '</section>').join('');
    root.innerHTML = '<div class="encuesta-intro"><p class="encuesta-descripcion">' + lineas(config.description) + '</p></div><form id="formularioCompleto" novalidate><div class="encuesta-trampa" aria-hidden="true"><label>Deja este campo vacío<input name="website" tabindex="-1" autocomplete="off"></label></div>' + sections + '<p class="error" id="errorGeneral" role="alert" hidden></p><div class="encuesta-acciones"><button class="btn-aero grande" id="enviarEncuesta">Enviar respuestas</button><a class="btn-vista" href="index.html">Volver al foro</a></div></form>';
    const form = document.getElementById("formularioCompleto");
    form.addEventListener("change", e => { const q = e.target.closest("[data-question]"); if (!q) return; const other = q.querySelector("[data-other-response]"); if (other) { const on = !!q.querySelector('[data-other="1"]:checked'); other.closest(".encuesta-otro").hidden = !on; other.required = on; if (!on) other.value = ""; } q.querySelector(".encuesta-error").hidden = true; });
    form.onsubmit = async e => {
      e.preventDefault(); const qs = Array.from(form.querySelectorAll("[data-question]")); let first = null, answers = {};
      qs.forEach(q => { const type = q.dataset.type, required = q.dataset.required === "1"; let vals = [];
        if (type === "checkbox") vals = [...q.querySelectorAll('input[type=checkbox]:checked')].map(x => x.dataset.other === "1" ? "Otro: " + q.querySelector("[data-other-response]").value.trim() : x.value);
        else if (type === "radio" || type === "scale") { const x = q.querySelector("input:checked"); if (x) vals = [x.value]; }
        else { const x = q.querySelector("input,textarea"); if (x && x.value.trim()) vals = [x.value.trim()]; }
        if (required && (!vals.length || vals.some(v => v.startsWith("Otro: ") && v.length < 7))) { const err = q.querySelector(".encuesta-error"); err.textContent = "Completa esta respuesta para continuar."; err.hidden = false; if (!first) first = q; }
        answers[q.dataset.question] = type === "checkbox" ? vals : (vals[0] || null);
      });
      if (form.elements.website.value) return;
      if (first) { first.scrollIntoView({behavior:"smooth",block:"center"}); return; }
      const btn = document.getElementById("enviarEncuesta"), err = document.getElementById("errorGeneral"); btn.disabled = true; btn.textContent = "Guardando…"; err.hidden = true;
      const saved = await supabase.from("survey_responses").insert({user_id:user.id,answers}).select("id").single();
      if (saved.error) { err.textContent = saved.error.code === "23505" ? "Esta cuenta ya tiene una respuesta registrada." : "No se pudo guardar. Revisa tu conexión e inténtalo otra vez."; err.hidden = false; btn.disabled = false; btn.textContent = "Reintentar envío"; return; }
      thanks();
    };
  }

  function renderAdmin() {
    const panel = document.createElement("section"); panel.className = "encuesta-admin ventana simple"; panel.innerHTML = '<div class="cap"><span class="cap-titulo">ADMINISTRACIÓN DE ENCUESTA</span></div><div class="frag"><label>Título<input id="adminTitle"></label><label>Descripción<textarea id="adminDescription" rows="3"></textarea></label><h2>Preguntas</h2><div id="adminQuestions"></div><div class="encuesta-acciones"><button class="btn-vista" id="agregarSeccion">Añadir sección</button><button class="btn-vista" id="agregarPregunta">Añadir pregunta</button><button class="btn-aero" id="guardarEncuesta">Guardar cambios</button></div><p id="adminMessage" role="status"></p><h2>Respuestas recibidas</h2><div id="adminResponses">Cargando…</div></div>';
    document.querySelector("main").append(panel);
    document.getElementById("adminTitle").value = config.title;
    document.getElementById("adminDescription").value = config.description;
    function paintQuestions() { document.getElementById("adminQuestions").innerHTML = config.sections.map((s,si)=>'<section><label>Sección<input data-section="' + si + '" value="' + html(s.title) + '"></label>' + s.questions.map((q,qi)=>'<fieldset class="encuesta-pregunta"><label>Pregunta<input data-title="' + si + ':' + qi + '" value="' + html(q.title) + '"></label><label>Tipo<select data-type="' + si + ':' + qi + '">' + ['radio','checkbox','scale','short','paragraph'].map(t=>'<option' + (q.type===t?' selected':'') + ' value="' + t + '">' + t + '</option>').join('') + '</select></label><label>Opciones (una por línea)<textarea data-options="' + si + ':' + qi + '" rows="3">' + html((q.options||[]).map(o=>typeof o==='object'?'Otro':o).join('\n')) + '</textarea></label><label class="check"><input type="checkbox" data-required="' + si + ':' + qi + '"' + (q.required?' checked':'') + '>Obligatoria</label><button class="btn-vista" data-delete="' + si + ':' + qi + '">Eliminar pregunta</button></fieldset>').join('') + '</section>').join(''); }
    paintQuestions();
    document.getElementById("adminQuestions").addEventListener("change", e => { const t=e.target; if(t.dataset.section!==undefined) config.sections[+t.dataset.section].title=t.value; else if(t.dataset.title||t.dataset.type||t.dataset.options||t.dataset.required!==undefined){const key=(t.dataset.title||t.dataset.type||t.dataset.options||t.dataset.required).split(':').map(Number),q=config.sections[key[0]].questions[key[1]];if(t.dataset.title)q.title=t.value;if(t.dataset.type){q.type=t.value;if(q.type==='scale'){q.min=q.min||1;q.max=q.max||5;q.minLabel=q.minLabel||'Nada';q.maxLabel=q.maxLabel||'Mucho';}}if(t.dataset.options)q.options=t.value.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>x.toLowerCase()==='otro'?{other:true}:x);if(t.dataset.required!==undefined)q.required=t.checked;} });
    document.getElementById("adminQuestions").addEventListener("click", e => { if(e.target.dataset.delete){const [s,q]=e.target.dataset.delete.split(':').map(Number);config.sections[s].questions.splice(q,1);paintQuestions();} });
    document.getElementById("agregarPregunta").onclick = () => { const si=config.sections.length-1;config.sections[si].questions.push({entry:"q_"+crypto.randomUUID(),type:"radio",required:true,title:"Nueva pregunta",options:["Opción 1","Opción 2"]});paintQuestions(); };
    document.getElementById("agregarSeccion").onclick = () => { config.sections.push({title:"Nueva sección",questions:[]});paintQuestions(); };
    document.getElementById("guardarEncuesta").onclick = async () => { config.title=document.getElementById("adminTitle").value.trim()||FORM.title;config.description=document.getElementById("adminDescription").value.trim();const result=await supabase.from("survey_config").update({title:config.title,description:config.description,sections:config.sections,updated_by:user.id,updated_at:new Date().toISOString()}).eq("id",1);document.getElementById("adminMessage").textContent=result.error?"No se pudieron guardar los cambios.":"Cambios guardados."; if(!result.error){document.title=config.title+" · CUIDANDROGA";renderForm();} };
    supabase.from("survey_responses").select("user_id,answers,created_at").order("created_at",{ascending:false}).then(({data,error})=>{const out=document.getElementById("adminResponses");out.innerHTML=error?"No se pudieron cargar las respuestas.":data.length?data.map((r,i)=>'<details><summary>Respuesta ' + (i+1) + ' · cuenta ' + html(r.user_id) + ' · ' + new Date(r.created_at).toLocaleString('es-CL') + '</summary><pre>' + html(JSON.stringify(r.answers,null,2)) + '</pre></details>').join(''):'Todavía no hay respuestas.';});
  }

  CD.botonTema(CD.$("#btnTema"));
  const pageTitle = document.querySelector(".banda-titulo"); if (pageTitle) pageTitle.textContent = FORM.title;
  supabase.auth.getSession().then(({data,error}) => error ? authView("No se pudo conectar con el acceso. Recarga la página.") : data.session ? start(data.session.user) : authView());
})();
