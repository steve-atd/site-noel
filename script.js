/* ============================================================
   PERSONNALISATION — modifiez simplement ces deux lignes :
   ============================================================ */
const DESTINATAIRE = "[NOM DU DESTINATAIRE]";
const EXPEDITEUR = "[MON NOM]";

/* ============================================================
   Application
   ============================================================ */
(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // --- Personnalisation des textes ----------------------------
  document.getElementById("titre-noel").textContent = `Joyeux Noël ${DESTINATAIRE} !`;
  document.getElementById("signature-nom").textContent = EXPEDITEUR;
  document.title = `Joyeux Noël ${DESTINATAIRE} !`;

  // --- Neige (canvas, sans image externe) ---------------------
  const canvas = document.getElementById("neige");
  const ctx2d = canvas.getContext("2d");
  let flocons = [];
  let neigeActive = !reducedMotion.matches;
  let dernierTemps = 0;

  function creerFlocon(largeur, hauteur) {
    return {
      x: Math.random() * largeur,
      y: Math.random() * hauteur,
      r: 1 + Math.random() * 2.6,
      vy: 14 + Math.random() * 30,
      vx: -8 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      opacite: 0.35 + Math.random() * 0.55
    };
  }

  function redimensionner() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx2d.setTransform(ratio, 0, 0, ratio, 0, 0);

    const nombre = Math.min(130, Math.max(45, Math.round((w * h) / 12000)));
    flocons = Array.from({ length: nombre }, () => creerFlocon(w, h));
    dessiner(0);
  }

  function dessiner(dt) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx2d.clearRect(0, 0, w, h);
    for (const f of flocons) {
      if (dt > 0) {
        f.phase += dt * 1.2;
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.phase) * 10) * dt;
        if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
        if (f.x > w + 6) f.x = -6;
        if (f.x < -6) f.x = w + 6;
      }
      ctx2d.beginPath();
      ctx2d.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx2d.fillStyle = `rgba(255, 250, 235, ${f.opacite})`;
      ctx2d.fill();
    }
  }

  function boucleNeige(t) {
    if (!neigeActive) { dernierTemps = 0; return; }
    const dt = dernierTemps ? Math.min((t - dernierTemps) / 1000, 0.05) : 0;
    dernierTemps = t;
    dessiner(dt);
    requestAnimationFrame(boucleNeige);
  }

  function appliquerMouvement() {
    neigeActive = !reducedMotion.matches;
    if (neigeActive) {
      dernierTemps = 0;
      requestAnimationFrame(boucleNeige);
    } else {
      dessiner(0);
    }
  }

  window.addEventListener("resize", redimensionner);
  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener("change", appliquerMouvement);
  }
  redimensionner();
  appliquerMouvement();

  // --- Compte à rebours jusqu'au 25 décembre à minuit --------
  const els = {
    titre: document.getElementById("compte-titre"),
    unites: document.getElementById("compte-unites"),
    festif: document.getElementById("compte-festif"),
    jours: document.getElementById("jours"),
    heures: document.getElementById("heures"),
    minutes: document.getElementById("minutes"),
    secondes: document.getElementById("secondes")
  };

  function deuxChiffres(n) { return String(n).padStart(2, "0"); }

  function mettreAJourCompte() {
    const maintenant = new Date();
    const annee = maintenant.getFullYear();
    const noel = new Date(annee, 11, 25, 0, 0, 0, 0);
    const lendemain = new Date(annee, 11, 26, 0, 0, 0, 0);

    // Le 25 décembre : « C'est Noël ! », sinon compte à rebours vers le prochain 25 décembre.
    if (maintenant >= noel && maintenant < lendemain) {
      els.unites.hidden = true;
      els.titre.hidden = true;
      els.festif.hidden = false;
      return;
    }

    const cible = maintenant < noel ? noel : new Date(annee + 1, 11, 25, 0, 0, 0, 0);
    const reste = Math.max(0, Math.floor((cible - maintenant) / 1000));
    els.unites.hidden = false;
    els.titre.hidden = false;
    els.festif.hidden = true;
    els.jours.textContent = String(Math.floor(reste / 86400));
    els.heures.textContent = deuxChiffres(Math.floor((reste % 86400) / 3600));
    els.minutes.textContent = deuxChiffres(Math.floor((reste % 3600) / 60));
    els.secondes.textContent = deuxChiffres(reste % 60);
  }

  mettreAJourCompte();
  setInterval(mettreAJourCompte, 1000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) mettreAJourCompte();
  });

  // --- Ouverture du cadeau ------------------------------------
  const boutonOuvrir = document.getElementById("ouvrir");
  const cadeau = document.getElementById("cadeau");
  const intro = document.getElementById("intro");
  const revele = document.getElementById("revele");
  const titreNoel = document.getElementById("titre-noel");

  boutonOuvrir.addEventListener("click", () => {
    boutonOuvrir.disabled = true;
    cadeau.classList.add("cadeau--ouvert");
    const delai = reducedMotion.matches ? 0 : 850;
    window.setTimeout(() => {
      intro.hidden = true;
      revele.hidden = false;
      titreNoel.setAttribute("tabindex", "-1");
      titreNoel.focus({ preventScroll: true });
    }, delai);
  });

  // --- Mélodie originale (Web Audio API, uniquement au clic) --
  const boutonMusique = document.getElementById("musique");
  const musiqueIcone = document.getElementById("musique-icone");
  const musiqueTexte = document.getElementById("musique-texte");

  const BPM = 88;
  const BEAT = 60 / BPM;
  const BOUCLE = 16 * BEAT;

  // Mélodie originale en do majeur : [temps en temps, fréquence Hz, durée en temps]
  const MELODIE = [
    [0,   659.25, 1],    // E5
    [1,   783.99, 1],    // G5
    [2,  1046.50, 1.5],  // C6
    [3.5, 987.77, 0.5],  // B5
    [4,   880.00, 1],    // A5
    [5,   783.99, 1],    // G5
    [6,   659.25, 2],    // E5
    [8,   587.33, 1],    // D5
    [9,   698.46, 1],    // F5
    [10,  880.00, 1.5],  // A5
    [11.5, 783.99, 0.5], // G5
    [12,  659.25, 1],    // E5
    [13,  587.33, 1],    // D5
    [14,  523.25, 2]     // C5
  ];

  // Accords d'accompagnement : [temps, fréquences, durée]
  const ACCORDS = [
    [0,  [261.63, 329.63, 392.00], 4],  // C
    [4,  [220.00, 261.63, 329.63], 4],  // Am
    [8,  [174.61, 220.00, 261.63], 4],  // F
    [12, [196.00, 246.94, 293.66], 2],  // G
    [14, [261.63, 329.63, 392.00], 2]   // C
  ];

  let audio = null;
  let master = null;
  let enLecture = false;
  let minuteur = null;
  let prochaineBoucle = 0;
  let oscillateurs = [];

  function initialiserAudio() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    audio = new AudioCtx();
    master = audio.createGain();
    master.gain.value = 0.24;

    const delai = audio.createDelay(1);
    delai.delayTime.value = 0.3;
    const retroaction = audio.createGain();
    retroaction.gain.value = 0.16;
    const humide = audio.createGain();
    humide.gain.value = 0.14;

    master.connect(audio.destination);
    master.connect(delai);
    delai.connect(retroaction);
    retroaction.connect(delai);
    delai.connect(humide);
    humide.connect(audio.destination);
    return true;
  }

  function jouerCloche(t, freq, duree) {
    const d = duree * BEAT;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.26, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.45);
    gain.connect(master);

    const fond = audio.createOscillator();
    fond.type = "sine";
    fond.frequency.value = freq;
    fond.connect(gain);

    const harmonique = audio.createOscillator();
    harmonique.type = "sine";
    harmonique.frequency.value = freq * 2;
    const gHarm = audio.createGain();
    gHarm.gain.value = 0.22;
    harmonique.connect(gHarm);
    gHarm.connect(gain);

    fond.start(t);
    harmonique.start(t);
    fond.stop(t + d + 0.5);
    harmonique.stop(t + d + 0.5);
    oscillateurs.push(fond, harmonique);
  }

  function jouerAccord(t, freqs, duree) {
    const d = duree * BEAT;
    const filtre = audio.createBiquadFilter();
    filtre.type = "lowpass";
    filtre.frequency.value = 1000;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.055, t + 0.12);
    gain.gain.setValueAtTime(0.055, t + Math.max(0.13, d - 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.2);
    filtre.connect(gain);
    gain.connect(master);

    for (const freq of freqs) {
      const osc = audio.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq;
      osc.connect(filtre);
      osc.start(t);
      osc.stop(t + d + 0.25);
      oscillateurs.push(osc);
    }
  }

  function ajouterBoucle(debut) {
    for (const [temps, freq, duree] of MELODIE) {
      jouerCloche(debut + temps * BEAT, freq, duree);
    }
    for (const [temps, freqs, duree] of ACCORDS) {
      jouerAccord(debut + temps * BEAT, freqs, duree);
    }
  }

  function planifier() {
    if (!enLecture || !audio) return;
    while (prochaineBoucle < audio.currentTime + 0.65) {
      ajouterBoucle(prochaineBoucle);
      prochaineBoucle += BOUCLE;
    }
  }

  function arreterMusique() {
    enLecture = false;
    if (minuteur) { clearInterval(minuteur); minuteur = null; }
    for (const osc of oscillateurs) {
      try { osc.stop(); } catch (_) { /* déjà arrêté */ }
    }
    oscillateurs = [];
    if (audio && audio.state === "running") audio.suspend().catch(() => {});
    boutonMusique.setAttribute("aria-pressed", "false");
    musiqueIcone.textContent = "♪";
    musiqueTexte.textContent = "Activer la mélodie";
  }

  boutonMusique.addEventListener("click", () => {
    if (enLecture) { arreterMusique(); return; }
    if (!audio && !initialiserAudio()) {
      musiqueTexte.textContent = "Audio non disponible";
      boutonMusique.disabled = true;
      return;
    }
    audio.resume().then(() => {
      oscillateurs = [];
      enLecture = true;
      prochaineBoucle = audio.currentTime + 0.08;
      planifier();
      minuteur = setInterval(planifier, 150);
      boutonMusique.setAttribute("aria-pressed", "true");
      musiqueIcone.textContent = "♫";
      musiqueTexte.textContent = "Couper la mélodie";
    }).catch(() => {
      musiqueTexte.textContent = "Réessayer la mélodie";
    });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && enLecture) arreterMusique();
  });
})();
