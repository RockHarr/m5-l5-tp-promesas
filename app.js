/**
 * =========================================================
 * Promise Lab — Promesas ES6+
 * Enunciado (PDF):
 * 1) Promesa con setTimeout simulando “petición a BD”.
 *    El resolve entrega un objeto de la clase Persona con todos sus datos.
 * 2) Promesa que retorna la hora del sistema o un error
 *    según el valor de los segundos actuales y paridad.
 * 3) Promesa que ejecuta un bloque pesado que enlentece el navegador,
 *    explicando el delay en los mensajes por consola.
 *
 * Extras portafolio:
 * - Toasts in-house (sin alert())
 * - Validaciones + mensajes claros en UI
 * - Reset por sección + reset total
 * =========================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  /* -------------------------------------------------------
     Helpers DOM
  -------------------------------------------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);

  const setStatus = (text) => {
    const pill = $("#statusPill");
    if (pill) pill.textContent = text;
  };

  const setError = (inputEl, errEl, msg) => {
    inputEl.setAttribute("aria-invalid", "true");
    errEl.textContent = msg;
  };

  const clearError = (inputEl, errEl) => {
    inputEl.setAttribute("aria-invalid", "false");
    errEl.textContent = "";
  };

  const write = (el, text) => {
    el.textContent = text;
  };

  /* -------------------------------------------------------
     Toast bonito (sin librerías)
     - role="status" y contenedor aria-live en HTML
  -------------------------------------------------------- */
  function toast({
    title = "Aviso",
    message = "",
    type = "info",
    timeout = 2600,
  }) {
    const wrap = document.getElementById("toasts");
    if (!wrap) return;

    const el = document.createElement("div");
    el.className = `toast toast--${type}`;
    el.setAttribute("role", "status");

    const row = document.createElement("div");
    row.className = "toast__row";

    const left = document.createElement("div");

    const t = document.createElement("p");
    t.className = "toast__title";
    t.textContent = title;

    const m = document.createElement("p");
    m.className = "toast__msg";
    m.textContent = message;

    left.appendChild(t);
    left.appendChild(m);

    const btn = document.createElement("button");
    btn.className = "toast__btn";
    btn.type = "button";
    btn.setAttribute("aria-label", "Cerrar alerta");
    btn.textContent = "Cerrar";

    row.appendChild(left);
    row.appendChild(btn);
    el.appendChild(row);

    const close = () => {
      el.style.animation = "toastOut .16s ease forwards";
      window.setTimeout(() => el.remove(), 160);
    };

    btn.addEventListener("click", close);
    wrap.appendChild(el);
    window.setTimeout(close, timeout);
  }

  /* =======================================================
     1) PROMESA “DB” + resolve(Persona)
  ======================================================== */

  /**
   * Clase Persona:
   * - “Todos sus datos”: aquí modelamos nombre, edad, email, saldo y timestamp
   */
  class Persona {
    constructor({ nombre, edad, email, saldo }) {
      this.nombre = nombre;
      this.edad = edad;
      this.email = email;
      this.saldo = saldo;
      this.creadoEn = new Date().toISOString();
    }

    get resumen() {
      return `Persona: ${this.nombre} | Edad: ${this.edad} | Email: ${this.email} | Saldo: $${this.saldo}`;
    }
  }

  /**
   * promesaDbSimulada:
   * - Simula una petición a BD con setTimeout
   * - resolve entrega un objeto Persona con sus datos
   */
  function promesaDbSimulada(datosPersona, ms) {
    return new Promise((resolve) => {
      window.setTimeout(() => {
        const persona = new Persona(datosPersona);
        resolve(persona);
      }, ms);
    });
  }

  // UI refs (card 1)
  const formDb = $("#formDb");
  const pNombre = $("#pNombre");
  const pEdad = $("#pEdad");
  const pEmail = $("#pEmail");
  const pSaldo = $("#pSaldo");
  const dbLatency = $("#dbLatency");
  const errNombre = $("#errNombre");
  const errEdad = $("#errEdad");
  const errEmail = $("#errEmail");
  const outDb = $("#outDb");
  const btnDbReset = $("#btnDbReset");
  const dbBar = $("#dbBar");
  const dbMeterText = $("#dbMeterText");

  let dbInterval = null;

  const stopDbMeter = () => {
    if (dbInterval) window.clearInterval(dbInterval);
    dbInterval = null;
  };

  /**
   * Inicia un “medidor” visual: barra + countdown
   * - requisito visual: ver el tiempo transcurrir/contar
   */
  const startDbMeter = (ms) => {
    stopDbMeter();
    dbBar.style.width = "0%";

    const start = performance.now();
    const total = ms;

    dbInterval = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, Math.round((elapsed / total) * 100));
      dbBar.style.width = `${pct}%`;

      const remainMs = Math.max(0, total - elapsed);
      const remain = Math.ceil(remainMs / 1000);
      dbMeterText.textContent =
        remainMs > 0 ? `Cargando… ~${remain}s` : "Listo";

      if (elapsed >= total) {
        stopDbMeter();
      }
    }, 120);
  };

  const resetDb = () => {
    formDb.reset();
    clearError(pNombre, errNombre);
    clearError(pEdad, errEdad);
    clearError(pEmail, errEmail);
    write(outDb, "—");
    stopDbMeter();
    dbBar.style.width = "0%";
    dbMeterText.textContent = "—";
  };

  formDb.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Limpia errores previos
    clearError(pNombre, errNombre);
    clearError(pEdad, errEdad);
    clearError(pEmail, errEmail);

    // Lee datos
    const nombre = pNombre.value.trim();
    const edad = Number(pEdad.value);
    const email = pEmail.value.trim();
    const saldo = Number(pSaldo.value || 0);
    const ms = Number(dbLatency.value);

    // Validación básica
    let ok = true;

    if (!nombre) {
      ok = false;
      setError(pNombre, errNombre, "Ingresa un nombre (no vacío).");
    }

    if (!Number.isInteger(edad) || edad <= 0) {
      ok = false;
      setError(pEdad, errEdad, "Ingresa una edad válida (entero > 0).");
    }

    // Validación simple de email (para clase)
    if (!email || !email.includes("@") || !email.includes(".")) {
      ok = false;
      setError(pEmail, errEmail, "Ingresa un email válido (mínimo @ y punto).");
    }

    if (!ok) {
      toast({
        title: "Datos inválidos",
        message: "Revisa los campos marcados.",
        type: "bad",
      });
      setStatus("Revisa 1)");
      return;
    }

    // UI “cargando”
    setStatus("Cargando 1) …");
    toast({
      title: "Simulando BD",
      message: `Latencia: ${Math.round(ms / 100) / 10}s`,
      type: "info",
    });
    startDbMeter(ms);
    write(outDb, "Consultando base de datos…");

    // Ejecuta la promesa (await para “esperar” el resolve)
    const persona = await promesaDbSimulada({ nombre, edad, email, saldo }, ms);

    // Muestra resultado
    const payload = {
      clase: "Persona",
      datos: persona,
      resumen: persona.resumen,
    };

    write(outDb, JSON.stringify(payload, null, 2));
    toast({
      title: "Resolve",
      message: "Persona recibida desde la “BD”.",
      type: "ok",
    });
    setStatus("Listo 1)");
  });

  btnDbReset.addEventListener("click", () => {
    resetDb();
    toast({
      title: "Reiniciado",
      message: "Se limpió el ejercicio 1.",
      type: "info",
    });
    setStatus("Listo");
  });

  /* =======================================================
     2) PROMESA: hora del sistema / error según segundos
     Reglas del enunciado:
     - Si segundos > 30:
         PAR  -> resolve(hora)
         IMPAR-> reject(error)
     - Si segundos <= 30:
         IMPAR-> resolve(hora)
         PAR  -> reject(error)
  ======================================================== */

  function promesaHoraCondicional() {
    return new Promise((resolve, reject) => {
      const now = new Date();
      const s = now.getSeconds();
      const isPar = s % 2 === 0;

      const hora = now.toLocaleTimeString("es-CL", { hour12: false });

      const mayor30 = s > 30;

      // Aplica reglas
      if (mayor30) {
        if (isPar)
          resolve({ hora, segundos: s, regla: ">30 y PAR -> resolve" });
        else reject(new Error(`>30 e IMPAR -> error (segundos=${s})`));
      } else {
        if (!isPar)
          resolve({ hora, segundos: s, regla: "≤30 e IMPAR -> resolve" });
        else reject(new Error(`≤30 y PAR -> error (segundos=${s})`));
      }
    });
  }

  // UI refs (card 2)
  const btnHora = $("#btnHora");
  const btnHoraReset = $("#btnHoraReset");
  const outHora = $("#outHora");
  const secNow = $("#secNow");
  const secParity = $("#secParity");
  const secRule = $("#secRule");

  const resetHora = () => {
    write(outHora, "—");
    write(secNow, "—");
    write(secParity, "—");
    write(secRule, "—");
  };

  btnHora.addEventListener("click", async () => {
    setStatus("Evaluando 2) …");

    // Mostrar “estado actual” aunque luego falle
    const now = new Date();
    const s = now.getSeconds();
    const isPar = s % 2 === 0;

    write(secNow, String(s));
    write(secParity, isPar ? "PAR" : "IMPAR");
    write(secRule, s > 30 ? "> 30" : "≤ 30");

    try {
      const res = await promesaHoraCondicional();
      const msg = `RESUELTO ✅\nHora: ${res.hora}\nSegundos: ${res.segundos}\nRegla: ${res.regla}`;
      write(outHora, msg);
      toast({
        title: "Resolve",
        message: `Hora entregada (${res.hora}).`,
        type: "ok",
      });
      setStatus("Listo 2)");
    } catch (err) {
      const msg = `RECHAZADO ❌\n${err.message}\nHora actual: ${now.toLocaleTimeString("es-CL", { hour12: false })}`;
      write(outHora, msg);
      toast({
        title: "Reject",
        message: "La regla actual produjo error.",
        type: "bad",
      });
      setStatus("Error 2)");
    }
  });

  btnHoraReset.addEventListener("click", () => {
    resetHora();
    toast({
      title: "Reiniciado",
      message: "Se limpió el ejercicio 2.",
      type: "info",
    });
    setStatus("Listo");
  });

  /* =======================================================
     3) PROMESA: bloque pesado que enlentece el navegador
     - Idea: ejecutar un loop sincrónico por N ms
     - Esto bloquea el hilo principal -> se “atrasan” logs y render
  ======================================================== */

  /**
   * heavyBlock(ms):
   * - Bloquea el hilo principal por aproximadamente ms milisegundos.
   * - Hace cálculo inútil para quemar CPU (sincrónico).
   */
  function heavyBlock(ms) {
    const end = performance.now() + ms;
    let x = 0;

    while (performance.now() < end) {
      // Cálculo “ruidoso” (evita que el motor lo optimice demasiado)
      x = Math.sin(x + 1) * Math.cos(x + 2) + Math.sqrt(Math.abs(x) + 1);
    }
    return x;
  }

  /**
   * promesaBloquePesado(ms):
   * - Crea una promesa y dentro ejecuta heavyBlock(ms)
   * - OJO: esto corre inmediatamente en el executor, bloqueando el hilo.
   * - El resolve ocurre después del bloqueo, por eso se ven delays.
   */
  function promesaBloquePesado(ms) {
    return new Promise((resolve) => {
      // Bloque sincrónico aquí
      const junk = heavyBlock(ms);
      resolve({ ok: true, junk });
    });
  }

  // UI refs (card 3)
  const formHeavy = $("#formHeavy");
  const heavyMs = $("#heavyMs");
  const outHeavy = $("#outHeavy");
  const btnHeavyReset = $("#btnHeavyReset");

  const logHeavy = (line) => {
    const current =
      outHeavy.textContent === "—" ? "" : outHeavy.textContent + "\n";
    outHeavy.textContent = current + line;
  };

  const resetHeavy = () => {
    formHeavy.reset();
    write(outHeavy, "—");
  };

  formHeavy.addEventListener("submit", async (e) => {
    e.preventDefault();

    const ms = Number(heavyMs.value);

    if (!Number.isFinite(ms) || ms < 200) {
      toast({
        title: "Valor inválido",
        message: "Usa un número ≥ 200 ms.",
        type: "bad",
      });
      setStatus("Revisa 3)");
      return;
    }

    setStatus("Ejecutando 3) …");
    write(outHeavy, "—");

    // Logs “tipo screenshot del enunciado” + DevTools
    console.log("creando promesa");
    logHeavy("creando promesa");

    console.log("registrando promesa (then/catch)");
    logHeavy("registrando promesa (then/catch)");

    // Un timer para demostrar que también se atrasa si bloqueamos
    setTimeout(() => {
      console.log("TIMER (setTimeout 0) ejecutado");
      logHeavy("TIMER (setTimeout 0) ejecutado");
    }, 0);

    console.log("esperando respuesta…");
    logHeavy("esperando respuesta…");

    toast({
      title: "Stress test",
      message: `Bloqueando ~${ms}ms…`,
      type: "info",
    });

    // Aquí ocurre el “freeze”
    const res = await promesaBloquePesado(ms);

    console.log("RESPUESTA: Listo");
    logHeavy("RESPUESTA: Listo");

    // Explicación breve (en salida)
    logHeavy("");
    logHeavy("Explicación:");
    logHeavy("- JavaScript usa un hilo principal para ejecutar JS + render.");
    logHeavy(
      "- heavyBlock() bloquea ese hilo por eso se retrasa todo (UI, timers, logs).",
    );
    logHeavy(
      "- Los callbacks de setTimeout/then quedan en cola hasta que el hilo se libere.",
    );

    toast({
      title: "Listo",
      message: "Terminó el bloqueo. Revisa el orden y delay de logs.",
      type: "ok",
    });
    setStatus("Listo 3)");
  });

  btnHeavyReset.addEventListener("click", () => {
    resetHeavy();
    toast({
      title: "Reiniciado",
      message: "Se limpió el ejercicio 3.",
      type: "info",
    });
    setStatus("Listo");
  });

  /* =======================================================
     Reset ALL
     - Importante: un solo toast (no spam)
  ======================================================== */
  $("#btnResetAll").addEventListener("click", () => {
    resetDb();
    resetHora();
    resetHeavy();
    toast({
      title: "Todo reiniciado",
      message: "Estado inicial restaurado.",
      type: "info",
    });
    setStatus("Listo");
  });

  /* Init (sin toasts) */
  resetDb();
  resetHora();
  resetHeavy();
  setStatus("Listo");
});
