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
  const LONGUEUR_MAX = 40;
  const SVG_NS = "http://www.w3.org/2000/svg";

  function limiterNom(valeur) {
    if (typeof valeur !== "string") return "";
    return Array.from(valeur.replace(/[\u0000-\u001f\u007f]/g, "").trim()).slice(0, LONGUEUR_MAX).join("");
  }
  function estPlaceholder(valeur) { return !valeur || /^\[.*\]$/.test(valeur); }
  function aleatoire(min, max) { return min + Math.random() * (max - min); }

  const MESSAGES = {
    famille: {
      label: "Famille",
      corps: "Que la chaleur du foyer et les rires partagés illuminent votre Noël. Que cette nuit douce vous réunisse autour de tout ce qui compte, et que l'année qui vient soit pleine de tendresse."
    },
    ami: {
      label: "Ami",
      corps: "Merci d'être là, de rendre les journées plus légères et les soirées plus lumineuses. Que ce Noël t'apporte de beaux moments, de grands éclats de rire et autant de joie que tu en donnes autour de toi."
    },
    amour: {
      label: "Amour",
      corps: "De tous les cadeaux de Noël, tu es mon préféré. Que cette nuit t'enveloppe de douceur, que nos moments ensemble restent les plus beaux, et que chaque jour près de toi ressemble un peu à la magie des fêtes."
    }
  };

  // --- Personnalisation (lien ?pour=&de=&msg= ou constantes) --
  const params = new URLSearchParams(window.location.search);
  const nomDuLien = limiterNom(params.get("pour"));
  const destinataire = nomDuLien || (estPlaceholder(DESTINATAIRE) ? DESTINATAIRE : limiterNom(DESTINATAIRE));
  const expediteur = limiterNom(params.get("de")) || (estPlaceholder(EXPEDITEUR) ? EXPEDITEUR : limiterNom(EXPEDITEUR));
  const messageChoisi = Object.prototype.hasOwnProperty.call(MESSAGES, params.get("msg")) ? params.get("msg") : "famille";

  const introNom = document.getElementById("intro-nom");
  const titreNoel = document.getElementById("titre-noel");
  const signatureNom = document.getElementById("signature-nom");
  const messageCarte = document.getElementById("message-carte");
  const carteVolanteTitre = document.getElementById("carte-volante-titre");

  introNom.textContent = nomDuLien ? `, ${nomDuLien}` : "";
  titreNoel.textContent = `Joyeux Noël ${destinataire} !`;
  signatureNom.textContent = expediteur;
  messageCarte.textContent = MESSAGES[messageChoisi].corps;
  carteVolanteTitre.textContent = `Joyeux Noël ${destinataire} !`;
  document.title = `Joyeux Noël ${destinataire} !`;

  // --- Ciel : étoiles, neige, confettis / étoiles / feux -----
  const canvases = {
    etoiles: document.getElementById("etoiles"),
    neige: document.getElementById("neige"),
    magie: document.getElementById("magie")
  };
  const ctx = {
    etoiles: canvases.etoiles.getContext("2d"),
    neige: canvases.neige.getContext("2d"),
    magie: canvases.magie.getContext("2d")
  };
  let etoiles = [];
  let flocons = [];
  let particules = [];
  let fusees = [];
  let feuxActifs = false;
  let prochainFeu = 0;
  let neigeActive = !reducedMotion.matches;
  let dernierTemps = 0;

  function creerEtoile(w, h) {
    return {
      x: Math.random() * w,
      y: Math.random() * h * 0.85,
      r: aleatoire(0.5, 1.6),
      base: aleatoire(0.2, 0.6),
      phase: Math.random() * Math.PI * 2,
      vitesse: aleatoire(0.5, 1.6)
    };
  }

  function creerFlocon(w, h) {
    const p = Math.random();
    const couche = p < 0.48 ? 0 : p < 0.83 ? 1 : 2;
    const cfg = [
      { minR: 0.7, maxR: 1.4, minVy: 9, maxVy: 18, minOp: 0.18, maxOp: 0.36, vent: 6 },
      { minR: 1.5, maxR: 2.5, minVy: 20, maxVy: 34, minOp: 0.4, maxOp: 0.65, vent: 12 },
      { minR: 2.7, maxR: 4.3, minVy: 36, maxVy: 56, minOp: 0.58, maxOp: 0.88, vent: 18 }
    ][couche];
    return {
      couche,
      x: Math.random() * w,
      y: Math.random() * h,
      r: aleatoire(cfg.minR, cfg.maxR),
      vy: aleatoire(cfg.minVy, cfg.maxVy),
      vx: aleatoire(-3, 3),
      vent: cfg.vent,
      opacite: aleatoire(cfg.minOp, cfg.maxOp),
      phase: Math.random() * Math.PI * 2
    };
  }

  function redimensionner() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (const cle of ["etoiles", "neige", "magie"]) {
      canvases[cle].width = Math.round(w * ratio);
      canvases[cle].height = Math.round(h * ratio);
      ctx[cle].setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    const surface = w * h;
    etoiles = Array.from({ length: Math.min(110, Math.max(50, Math.round(surface / 8500))) }, () => creerEtoile(w, h));
    flocons = Array.from({ length: Math.min(110, Math.max(45, Math.round(surface / 12000))) }, () => creerFlocon(w, h));
    dessinerEtoiles(0);
    dessinerNeige(0);
  }

  function dessinerEtoiles(temps) {
    const w = window.innerWidth, h = window.innerHeight;
    ctx.etoiles.clearRect(0, 0, w, h);
    for (const e of etoiles) {
      const a = neigeActive
        ? Math.min(1, Math.max(0.08, e.base + 0.28 * Math.sin(temps * e.vitesse + e.phase)))
        : e.base;
      ctx.etoiles.fillStyle = `rgba(255, 245, 214, ${a})`;
      ctx.etoiles.beginPath();
      ctx.etoiles.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.etoiles.fill();
      if (e.r > 1.4) {
        ctx.etoiles.strokeStyle = `rgba(255, 245, 214, ${a * 0.5})`;
        ctx.etoiles.lineWidth = 0.7;
        ctx.etoiles.beginPath();
        ctx.etoiles.moveTo(e.x - e.r * 3, e.y);
        ctx.etoiles.lineTo(e.x + e.r * 3, e.y);
        ctx.etoiles.moveTo(e.x, e.y - e.r * 3);
        ctx.etoiles.lineTo(e.x, e.y + e.r * 3);
        ctx.etoiles.stroke();
      }
    }
  }

  function dessinerNeige(dt) {
    const w = window.innerWidth, h = window.innerHeight;
    ctx.neige.clearRect(0, 0, w, h);
    for (const f of flocons) {
      if (dt > 0) {
        f.phase += dt * (0.7 + f.couche * 0.35);
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.phase) * f.vent) * dt;
        if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
        if (f.x > w + 8) f.x = -8;
        if (f.x < -8) f.x = w + 8;
      }
      if (f.couche === 2) {
        const g = ctx.neige.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.1);
        g.addColorStop(0, `rgba(255, 252, 240, ${f.opacite})`);
        g.addColorStop(0.45, `rgba(255, 250, 232, ${f.opacite * 0.4})`);
        g.addColorStop(1, "rgba(255, 250, 232, 0)");
        ctx.neige.fillStyle = g;
        ctx.neige.beginPath();
        ctx.neige.arc(f.x, f.y, f.r * 2.1, 0, Math.PI * 2);
        ctx.neige.fill();
      } else {
        ctx.neige.fillStyle = `rgba(255, 250, 235, ${f.opacite})`;
        ctx.neige.beginPath();
        ctx.neige.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.neige.fill();
      }
    }
  }

  function dessinerEtoile5(c, rayon) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? rayon : rayon * 0.44;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.closePath();
    c.fill();
  }

  function ajouterParticule(p) {
    if (particules.length < 260) particules.push(p);
  }

  function declencherExplosion(x, y) {
    if (reducedMotion.matches) return;
    const confetti = ["#f6d98a", "#e8c36a", "#fff3c9", "#c83248", "#2a7d54", "#ffffff"];
    for (let i = 0; i < 62; i++) {
      const a = aleatoire(-Math.PI, Math.PI);
      const v = aleatoire(110, 360);
      ajouterParticule({
        type: "confetti", x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 110,
        w: aleatoire(4, 8), h: aleatoire(6, 12),
        rot: Math.random() * Math.PI * 2, vrot: aleatoire(-9, 9),
        couleur: confetti[i % confetti.length],
        vie: 0, duree: aleatoire(1.5, 2.6), gravite: 430
      });
    }
    for (let i = 0; i < 22; i++) {
      const a = aleatoire(-Math.PI, Math.PI);
      const v = aleatoire(90, 290);
      ajouterParticule({
        type: "etoile", x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90,
        r: aleatoire(5, 10), rot: 0, vrot: aleatoire(-4, 4),
        couleur: i % 3 === 0 ? "#fff6d8" : "#f6d98a",
        vie: 0, duree: aleatoire(1.4, 2.3), gravite: 240
      });
    }
    for (let i = 0; i < 24; i++) {
      const a = aleatoire(-Math.PI, Math.PI);
      const v = aleatoire(60, 210);
      ajouterParticule({
        type: "flocon", x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
        r: aleatoire(2.5, 5), couleur: "#fffdf2",
        vie: 0, duree: aleatoire(1.8, 2.8), gravite: 120
      });
    }
  }

  function lancerFusee() {
    const w = window.innerWidth, h = window.innerHeight;
    fusees.push({
      x: aleatoire(w * 0.12, w * 0.88),
      y: h + 10,
      vx: aleatoire(-25, 25),
      vy: aleatoire(-360, -280),
      vie: 0,
      couleur: ["#f6d98a", "#c83248", "#5ee0a8", "#fff4c4"][Math.floor(Math.random() * 4)]
    });
  }

  function exploderFusee(f) {
    const couleurs = [f.couleur, "#f6d98a", "#fff6d8", "#e8c36a"];
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 + aleatoire(-0.08, 0.08);
      const v = aleatoire(60, 165);
      ajouterParticule({
        type: "feu", x: f.x, y: f.y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        r: aleatoire(1.8, 3.4),
        couleur: couleurs[i % couleurs.length],
        vie: 0, duree: aleatoire(0.9, 1.6), gravite: 90
      });
    }
  }

  function dessinerMagie(dt, temps) {
    const w = window.innerWidth, h = window.innerHeight;
    ctx.magie.clearRect(0, 0, w, h);

    if (feuxActifs && !reducedMotion.matches && temps >= prochainFeu) {
      lancerFusee();
      prochainFeu = temps + aleatoire(3.2, 5.2);
    }

    const fuseesRestantes = [];
    for (const f of fusees) {
      if (dt > 0) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vy += 120 * dt;
        f.vie += dt;
      }
      if (f.vy > -45 || f.vie > 1.1) exploderFusee(f);
      else {
        ctx.magie.fillStyle = "#fff6d8";
        ctx.magie.beginPath();
        ctx.magie.arc(f.x, f.y, 2.4, 0, Math.PI * 2);
        ctx.magie.fill();
        fuseesRestantes.push(f);
      }
    }
    fusees = fuseesRestantes;

    const restants = [];
    for (const p of particules) {
      if (dt > 0) {
        p.vy += p.gravite * dt;
        p.vx *= (1 - 0.5 * dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.vrot) p.rot += p.vrot * dt;
        p.vie += dt;
      }
      if (p.vie >= p.duree || p.y > h + 40) continue;
      const alpha = Math.max(0, 1 - p.vie / p.duree);
      ctx.magie.save();
      ctx.magie.globalAlpha = alpha;
      ctx.magie.translate(p.x, p.y);
      ctx.magie.fillStyle = p.couleur;
      if (p.type === "confetti") {
        ctx.magie.rotate(p.rot);
        ctx.magie.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else if (p.type === "etoile") {
        ctx.magie.rotate(p.rot);
        ctx.magie.shadowColor = "#f6d98a";
        ctx.magie.shadowBlur = 8;
        dessinerEtoile5(ctx.magie, p.r);
      } else {
        ctx.magie.beginPath();
        ctx.magie.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.magie.fill();
        if (p.type === "feu") {
          ctx.magie.shadowColor = p.couleur;
          ctx.magie.shadowBlur = 10;
        }
      }
      ctx.magie.restore();
      restants.push(p);
    }
    particules = restants;
  }

  function boucle(t) {
    if (!neigeActive) { dernierTemps = 0; return; }
    const dt = dernierTemps ? Math.min((t - dernierTemps) / 1000, 0.05) : 0;
    dernierTemps = t;
    dessinerEtoiles(t / 1000);
    dessinerNeige(dt);
    dessinerMagie(dt, t / 1000);
    requestAnimationFrame(boucle);
  }

  function appliquerMouvement() {
    neigeActive = !reducedMotion.matches;
    if (neigeActive) {
      dernierTemps = 0;
      requestAnimationFrame(boucle);
    } else {
      feuxActifs = false;
      particules = [];
      fusees = [];
      ctx.magie.clearRect(0, 0, window.innerWidth, window.innerHeight);
      dessinerEtoiles(0);
      dessinerNeige(0);
    }
  }

  window.addEventListener("resize", redimensionner);
  if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", appliquerMouvement);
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

  // --- Audio : effet d'ouverture, mélodie, interrupteur ------
  const boutonSon = document.getElementById("son");
  const sonIcone = document.getElementById("son-icone");
  const sonTexte = document.getElementById("son-texte");
  const entreeSon = document.getElementById("entree-son");
  const entreeSonIcone = document.getElementById("entree-son-icone");
  const entreeSonTexte = document.getElementById("entree-son-texte");
  const boutonMusique = document.getElementById("musique");
  const musiqueIcone = document.getElementById("musique-icone");
  const musiqueTexte = document.getElementById("musique-texte");

  let sonActive = true;
  let audio = null, master = null;
  let enLecture = false, minuteur = null, prochaineBoucle = 0, oscillateurs = [];

  const BPM = 88, BEAT = 60 / BPM, BOUCLE = 16 * BEAT;
  const MELODIE = [
    [0, 659.25, 1], [1, 783.99, 1], [2, 1046.50, 1.5], [3.5, 987.77, 0.5],
    [4, 880.00, 1], [5, 783.99, 1], [6, 659.25, 2],
    [8, 587.33, 1], [9, 698.46, 1], [10, 880.00, 1.5], [11.5, 783.99, 0.5],
    [12, 659.25, 1], [13, 587.33, 1], [14, 523.25, 2]
  ];
  const ACCORDS = [
    [0, [261.63, 329.63, 392.00], 4], [4, [220.00, 261.63, 329.63], 4],
    [8, [174.61, 220.00, 261.63], 4], [12, [196.00, 246.94, 293.66], 2],
    [14, [261.63, 329.63, 392.00], 2]
  ];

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

  function jouerCloche(t, freq, duree, volume = 0.26) {
    const d = duree * BEAT;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.4);
    gain.connect(master);

    const fond = audio.createOscillator();
    fond.type = "sine";
    fond.frequency.value = freq;
    fond.connect(gain);
    const harm = audio.createOscillator();
    harm.type = "sine";
    harm.frequency.value = freq * 2;
    const gHarm = audio.createGain();
    gHarm.gain.value = 0.22;
    harm.connect(gHarm);
    gHarm.connect(gain);

    fond.start(t); harm.start(t);
    fond.stop(t + d + 0.45); harm.stop(t + d + 0.45);
    oscillateurs.push(fond, harm);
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

  function jouerEffetSonore() {
    if (!sonActive) return;
    if (!audio && !initialiserAudio()) return;
    audio.resume().catch(() => {});
    const debut = audio.currentTime + 0.04;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      jouerCloche(debut + i * 0.1, freq, 0.35, 0.2);
    });
  }

  function jouerTinyNote(index) {
    if (!sonActive) return;
    if (!audio && !initialiserAudio()) return;
    audio.resume().catch(() => {});
    const notes = [659.25, 783.99, 880, 1046.5, 1174.66];
    jouerCloche(audio.currentTime + 0.01, notes[index % notes.length], 0.25, 0.12);
  }

  function jouerCoupPorte(t) {
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(58, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.55, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + 0.18);

    const n = Math.floor(audio.sampleRate * 0.05);
    const buf = audio.createBuffer(1, n, audio.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = audio.createBufferSource();
    src.buffer = buf;
    const filtre = audio.createBiquadFilter();
    filtre.type = "bandpass";
    filtre.frequency.value = 430;
    filtre.Q.value = 1.1;
    const gn = audio.createGain();
    gn.gain.value = 0.24;
    src.connect(filtre);
    filtre.connect(gn);
    gn.connect(master);
    src.start(t);
    src.stop(t + 0.05);
  }

  // Appelé uniquement après le premier toucher (« Toquez à la porte »)
  function jouerCoups() {
    if (!sonActive) return;
    if (!audio && !initialiserAudio()) return;
    audio.resume().catch(() => {});
    const debut = audio.currentTime + 0.02;
    jouerCoupPorte(debut);
    jouerCoupPorte(debut + 0.42);
  }

  function jouerToucher(n) {
    if (!sonActive) return;
    if (!audio && !initialiserAudio()) return;
    audio.resume().catch(() => {});
    const t = audio.currentTime + 0.02;
    jouerCoupPorte(t);
    jouerCloche(t, [523.25, 659.25, 783.99][Math.min(n, 3) - 1], 0.3, 0.18);
  }

  function ajouterBoucle(debut) {
    for (const [temps, freq, duree] of MELODIE) jouerCloche(debut + temps * BEAT, freq, duree);
    for (const [temps, freqs, duree] of ACCORDS) jouerAccord(debut + temps * BEAT, freqs, duree);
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
    for (const osc of oscillateurs) { try { osc.stop(); } catch (_) {} }
    oscillateurs = [];
    if (audio && audio.state === "running") audio.suspend().catch(() => {});
    boutonMusique.setAttribute("aria-pressed", "false");
    musiqueIcone.textContent = "♪";
    musiqueTexte.textContent = "Activer la mélodie";
  }

  function mettreAJourSon() {
    for (const bouton of [boutonSon, entreeSon]) {
      bouton.setAttribute("aria-pressed", String(sonActive));
      bouton.setAttribute("aria-label", sonActive ? "Couper le son" : "Activer le son");
    }
    sonIcone.textContent = entreeSonIcone.textContent = sonActive ? "🔊" : "🔇";
    sonTexte.textContent = entreeSonTexte.textContent = sonActive ? "Couper le son" : "Activer le son";
  }

  boutonMusique.addEventListener("click", () => {
    if (enLecture) { arreterMusique(); return; }
    if (!sonActive) { sonActive = true; mettreAJourSon(); }
    if (!audio && !initialiserAudio()) {
      musiqueTexte.textContent = "Audio non disponible";
      boutonMusique.disabled = true;
      return;
    }
    audio.resume().catch(() => {});
    oscillateurs = [];
    enLecture = true;
    prochaineBoucle = audio.currentTime + 0.08;
    planifier();
    minuteur = setInterval(planifier, 150);
    boutonMusique.setAttribute("aria-pressed", "true");
    musiqueIcone.textContent = "♫";
    musiqueTexte.textContent = "Couper la mélodie";
  });

  function basculerSon() {
    sonActive = !sonActive;
    mettreAJourSon();
    if (!sonActive) arreterMusique();
  }
  boutonSon.addEventListener("click", basculerSon);
  entreeSon.addEventListener("click", basculerSon);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) mettreAJourCompte();
    if (document.hidden && enLecture) arreterMusique();
  });

  // --- Séquence d'ouverture (~4 secondes) --------------------
  const boutonOuvrir = document.getElementById("ouvrir");
  const cadeauBouton = document.getElementById("cadeau-bouton");
  const cadeau = document.getElementById("cadeau");
  const carteVolante = document.getElementById("carte-volante");
  const intro = document.getElementById("intro");
  const revele = document.getElementById("revele");
  const boutonRevoir = document.getElementById("revoir");

  let ouvertureEnCours = false;
  let minuteurs = [];
  let minuteurSaisie = null;

  function programmer(fn, ms) { minuteurs.push(window.setTimeout(fn, reducedMotion.matches ? 0 : ms)); }
  function effacerProgrammation() {
    minuteurs.forEach(clearTimeout);
    minuteurs = [];
    if (minuteurSaisie) { clearInterval(minuteurSaisie); minuteurSaisie = null; }
    messageCarte.classList.remove("message--ecriture");
  }

  function demarrerSaisie() {
    const texte = MESSAGES[messageChoisi].corps;
    if (reducedMotion.matches) {
      messageCarte.textContent = texte;
      return;
    }
    messageCarte.textContent = "";
    messageCarte.classList.add("message--ecriture");
    let i = 0;
    minuteurSaisie = setInterval(() => {
      i += 3;
      messageCarte.textContent = texte.slice(0, i);
      if (i >= texte.length) {
        clearInterval(minuteurSaisie);
        minuteurSaisie = null;
        messageCarte.classList.remove("message--ecriture");
      }
    }, 25);
  }

  function terminerOuverture() {
    intro.hidden = true;
    carteVolante.hidden = true;
    revele.hidden = false;
    demarrerSaisie();
    titreNoel.setAttribute("tabindex", "-1");
    titreNoel.focus({ preventScroll: true });
    ouvertureEnCours = false;
  }

  function demarrerOuverture(rapide = false) {
    if (ouvertureEnCours) return;
    ouvertureEnCours = true;
    effacerProgrammation();
    feuxActifs = false;
    particules = [];
    fusees = [];
    ctx.magie.clearRect(0, 0, window.innerWidth, window.innerHeight);
    boutonOuvrir.disabled = true;
    cadeauBouton.disabled = true;
    boutonRevoir.hidden = true;
    carteVolante.hidden = false;
    carteVolanteTitre.textContent = `Joyeux Noël ${destinataire} !`;

    jouerEffetSonore();
    document.body.classList.remove("ouverture", "ouverture--rapide", "toucher-1", "toucher-2", "toucher-3");
    void document.body.offsetWidth;
    document.body.classList.add("ouverture");
    if (rapide) document.body.classList.add("ouverture--rapide");

    if (reducedMotion.matches) { terminerOuverture(); return; }

    const r = cadeau.getBoundingClientRect();
    const origineX = r.left + r.width / 2;
    const origineY = r.top + r.height * 0.42;

    if (rapide) {
      programmer(() => declencherExplosion(origineX, origineY), 550);
      programmer(() => { terminerOuverture(); }, 2050);
      programmer(() => { feuxActifs = true; prochainFeu = 0; boutonRevoir.hidden = false; }, 2450);
    } else {
      programmer(() => declencherExplosion(origineX, origineY), 1900);
      programmer(() => { terminerOuverture(); }, 3550);
      programmer(() => { feuxActifs = true; prochainFeu = 0; boutonRevoir.hidden = false; }, 3950);
    }
  }

  boutonOuvrir.addEventListener("click", () => demarrerOuverture(false));

  // --- Entrée : porte du chalet -> salon -> 3 touchers --------
  const entree = document.getElementById("entree");
  const toquer = document.getElementById("toquer");
  const passer = document.getElementById("passer");
  const jauge = document.getElementById("jauge");
  const jaugeLabel = document.getElementById("jauge-label");
  const jaugeRemplissage = document.getElementById("jauge-remplissage");

  let modeSalon = false;
  let gateActif = false;
  let touches = 0;
  let minuteursEntree = [];

  function programmerEntree(fn, ms) {
    minuteursEntree.push(window.setTimeout(fn, reducedMotion.matches ? 0 : ms));
  }
  function effacerProgrammationEntree() {
    minuteursEntree.forEach(clearTimeout);
    minuteursEntree = [];
  }
  function reinitialiserToucher() {
    touches = 0;
    jaugeRemplissage.style.width = "0%";
    jaugeLabel.textContent = "Touchez le cadeau — 0 / 3";
    document.body.classList.remove("toucher-1", "toucher-2", "toucher-3");
  }
  function activerPorteCadeau() {
    modeSalon = true;
    gateActif = true;
    reinitialiserToucher();
    jauge.hidden = false;
    boutonOuvrir.hidden = true;
    cadeauBouton.disabled = false;
    cadeauBouton.setAttribute("aria-label", "Toucher le cadeau trois fois pour l'ouvrir");
  }
  function quitterEntree() {
    effacerProgrammationEntree();
    entree.hidden = true;
    document.body.classList.remove("entree-active", "entree--frapper", "entree--ouverte", "entree--zoom");
    intro.removeAttribute("aria-hidden");
    toquer.disabled = false;
  }

  cadeauBouton.addEventListener("click", () => {
    if (!modeSalon || !gateActif) { demarrerOuverture(false); return; }
    touches++;
    document.body.classList.remove("toucher-1", "toucher-2", "toucher-3");
    void document.body.offsetWidth;
    document.body.classList.add(`toucher-${touches}`);
    jaugeRemplissage.style.width = `${Math.round((touches / 3) * 100)}%`;
    jaugeLabel.textContent = `Touchez le cadeau — ${touches} / 3`;
    jouerToucher(touches);
    if (touches >= 3) {
      gateActif = false;
      programmer(() => demarrerOuverture(true), reducedMotion.matches ? 0 : 260);
    }
  });

  passer.addEventListener("click", () => {
    quitterEntree();
    document.body.classList.remove("salon-active", "salon-chute", "secousse-piece", "traineau-passe");
    modeSalon = false;
    gateActif = false;
    jauge.hidden = true;
    boutonOuvrir.hidden = false;
    cadeauBouton.setAttribute("aria-label", "Toucher le cadeau pour découvrir la surprise");
  });

  toquer.addEventListener("click", () => {
    toquer.disabled = true;
    jouerCoups(); // Web Audio créé uniquement ici, après le premier toucher

    if (reducedMotion.matches) {
      entree.classList.add("entree--ouverte");
      programmerEntree(() => {
        quitterEntree();
        document.body.classList.add("salon-active");
        activerPorteCadeau();
      }, 220);
      return;
    }

    entree.classList.add("entree--frapper");
    programmerEntree(() => entree.classList.add("entree--ouverte"), 700);
    programmerEntree(() => entree.classList.add("entree--zoom"), 1450);
    programmerEntree(() => {
      document.body.classList.add("salon-active");
      entree.hidden = true;
      document.body.classList.remove("entree-active", "entree--frapper", "entree--ouverte", "entree--zoom");
      intro.removeAttribute("aria-hidden");
      toquer.disabled = false;
    }, 2150);
    programmerEntree(() => document.body.classList.add("traineau-passe"), 2250);
    programmerEntree(() => document.body.classList.add("salon-chute"), 2750);
    programmerEntree(() => document.body.classList.add("secousse-piece"), 3450);
    programmerEntree(() => {
      document.body.classList.remove("secousse-piece", "salon-chute");
      effacerProgrammationEntree();
      activerPorteCadeau();
    }, 4100);
  });

  boutonRevoir.addEventListener("click", () => {
    document.body.classList.remove("ouverture", "ouverture--rapide", "toucher-1", "toucher-2", "toucher-3");
    intro.hidden = false;
    revele.hidden = true;
    boutonOuvrir.disabled = false;
    cadeauBouton.disabled = false;
    ouvertureEnCours = false;
    effacerProgrammation();
    messageCarte.textContent = MESSAGES[messageChoisi].corps;
    if (modeSalon) activerPorteCadeau();
    else demarrerOuverture(false);
  });

  // --- Sapin à décorer au toucher ----------------------------
  const POSITIONS_BOULES = [
    [116, 128], [148, 140], [100, 172], [130, 186], [162, 176],
    [84, 224], [116, 236], [150, 238], [180, 224],
    [70, 276], [112, 282], [164, 282]
  ];
  const COULEURS_BOULES = ["url(#boule-rouge)", "url(#boule-or)", "url(#boule-bleue)"];
  const sapinBoules = document.getElementById("sapin-boules");
  const sapinIndice = document.getElementById("sapin-indice");
  let indexBoules = 0;

  document.getElementById("sapin-interactif").addEventListener("click", () => {
    if (indexBoules >= POSITIONS_BOULES.length) {
      sapinIndice.textContent = "Votre sapin est magnifique ! ✨";
      return;
    }
    const [cx, cy] = POSITIONS_BOULES[indexBoules];
    const boule = document.createElementNS(SVG_NS, "circle");
    boule.setAttribute("cx", String(cx));
    boule.setAttribute("cy", String(cy));
    boule.setAttribute("r", "6.5");
    boule.setAttribute("fill", COULEURS_BOULES[indexBoules % COULEURS_BOULES.length]);
    boule.setAttribute("stroke", "rgba(255,246,216,0.45)");
    boule.setAttribute("stroke-width", "0.8");
    boule.setAttribute("class", "boule-ajoutee");
    sapinBoules.appendChild(boule);

    const reflet = document.createElementNS(SVG_NS, "circle");
    reflet.setAttribute("cx", String(cx - 2));
    reflet.setAttribute("cy", String(cy - 2));
    reflet.setAttribute("r", "1.7");
    reflet.setAttribute("fill", "#fff9e6");
    reflet.setAttribute("opacity", "0.85");
    sapinBoules.appendChild(reflet);

    indexBoules++;
    sapinIndice.textContent = `Décoré : ${indexBoules} / ${POSITIONS_BOULES.length} ✨`;
    jouerTinyNote(indexBoules);
  });

  // --- Partage de vœux (pour, de, msg) -----------------------
  const dialog = document.getElementById("partage");
  const ouvrirPartage = document.getElementById("ouvrir-partage");
  const partageFermer = document.getElementById("partage-fermer");
  const formPartage = document.getElementById("form-partage");
  const champPour = document.getElementById("champ-pour");
  const champDe = document.getElementById("champ-de");
  const choixMsg = Array.from(document.querySelectorAll('input[name="msg"]'));
  const apercuTitre = document.getElementById("apercu-titre");
  const apercuMessage = document.getElementById("apercu-message");
  const apercuSignature = document.getElementById("apercu-signature");
  const lienGenere = document.getElementById("lien-genere");
  const statut = document.getElementById("partage-statut");
  const aide = document.getElementById("partage-aide");
  const boutonCopier = document.getElementById("copier");
  const optionCopier = document.getElementById("part-copier");
  const optionNatif = document.getElementById("part-natif");
  const options = {
    whatsapp: document.getElementById("part-whatsapp"),
    sms: document.getElementById("part-sms"),
    facebook: document.getElementById("part-facebook"),
    telegram: document.getElementById("part-telegram"),
    x: document.getElementById("part-x"),
    email: document.getElementById("part-email")
  };

  let minuteurStatut = null;
  function afficherStatut(texte) {
    statut.textContent = texte;
    if (minuteurStatut) clearTimeout(minuteurStatut);
    if (texte) minuteurStatut = window.setTimeout(() => { statut.textContent = ""; }, 2800);
  }

  function messageSelectionne() {
    const coche = choixMsg.find((r) => r.checked);
    return coche && MESSAGES[coche.value] ? coche.value : "famille";
  }

  function construireLien(pour, de, msg) {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    const query = new URLSearchParams();
    query.set("pour", pour);
    if (de) query.set("de", de);
    query.set("msg", msg);
    url.search = query.toString();
    return url.toString();
  }

  function construireTexte(pour, de, msg) {
    const base = `Joyeux Noël ${pour} !\n\n${MESSAGES[msg].corps}`;
    return de ? `${base}\n\nAvec toute mon affection,\n${de}` : base;
  }

  function fixerLien(element, href) {
    if (href) {
      element.setAttribute("href", href);
      element.removeAttribute("aria-disabled");
    } else {
      element.removeAttribute("href");
      element.setAttribute("aria-disabled", "true");
    }
  }

  function mettreAJourPartage() {
    const pour = limiterNom(champPour.value);
    const de = limiterNom(champDe.value);
    const msg = messageSelectionne();
    const valide = pour.length > 0;
    const lien = valide ? construireLien(pour, de, msg) : "";
    const texte = valide ? construireTexte(pour, de, msg) : "";

    apercuTitre.textContent = valide ? `Joyeux Noël ${pour} !` : "Joyeux Noël !";
    apercuMessage.textContent = MESSAGES[msg].corps;
    apercuSignature.textContent = de ? `Avec toute mon affection, ${de}` : "Avec toute mon affection, …";
    lienGenere.value = lien;
    boutonCopier.disabled = !valide;
    optionCopier.disabled = !valide;
    optionNatif.disabled = !valide;
    aide.hidden = valide;

    fixerLien(options.whatsapp, valide ? `https://wa.me/?text=${encodeURIComponent(`${texte}\n\n${lien}`)}` : "");
    fixerLien(options.sms, valide ? `sms:?body=${encodeURIComponent(`${texte} ${lien}`)}` : "");
    fixerLien(options.facebook, valide ? `https://www.facebook.com/sharer.php?u=${encodeURIComponent(lien)}` : "");
    fixerLien(options.telegram, valide ? `https://t.me/share/url?url=${encodeURIComponent(lien)}&text=${encodeURIComponent(texte)}` : "");
    fixerLien(options.x, valide ? `https://x.com/intent/tweet?text=${encodeURIComponent(texte)}&url=${encodeURIComponent(lien)}` : "");
    fixerLien(options.email, valide ? `mailto:?subject=${encodeURIComponent(`Joyeux Noël ${pour} !`)}&body=${encodeURIComponent(`${texte}\n\n${lien}`)}` : "");
  }

  async function copierLien() {
    const lien = lienGenere.value;
    if (!lien) { champPour.focus(); return; }
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error("presse-papiers indisponible");
      await navigator.clipboard.writeText(lien);
    } catch (_) {
      const zone = document.createElement("textarea");
      zone.value = lien;
      zone.setAttribute("readonly", "");
      zone.style.position = "fixed";
      zone.style.opacity = "0";
      document.body.appendChild(zone);
      zone.select();
      try { document.execCommand("copy"); } catch (__) {}
      zone.remove();
    }
    afficherStatut("Lien copié ! 🎄");
  }

  for (const champ of [champPour, champDe]) {
    champ.addEventListener("input", () => {
      champ.value = Array.from(champ.value.replace(/[\u0000-\u001f\u007f]/g, "")).slice(0, LONGUEUR_MAX).join("");
      mettreAJourPartage();
    });
  }
  for (const radio of choixMsg) radio.addEventListener("change", mettreAJourPartage);

  formPartage.addEventListener("submit", (e) => e.preventDefault());
  boutonCopier.addEventListener("click", copierLien);
  optionCopier.addEventListener("click", copierLien);

  if (typeof navigator.share === "function") optionNatif.hidden = false;
  optionNatif.addEventListener("click", async () => {
    const pour = limiterNom(champPour.value);
    if (!pour) return;
    try {
      await navigator.share({
        title: `Joyeux Noël ${pour} !`,
        text: construireTexte(pour, limiterNom(champDe.value), messageSelectionne()),
        url: lienGenere.value
      });
    } catch (e) {
      if (e && e.name !== "AbortError") afficherStatut("Partage non disponible sur cet appareil.");
    }
  });

  ouvrirPartage.addEventListener("click", () => {
    champPour.value = estPlaceholder(destinataire) ? "" : destinataire;
    champDe.value = estPlaceholder(expediteur) ? "" : expediteur;
    const coche = choixMsg.find((r) => r.value === messageChoisi);
    if (coche) coche.checked = true;
    afficherStatut("");
    mettreAJourPartage();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    window.setTimeout(() => champPour.focus(), 40);
  });
  partageFermer.addEventListener("click", () => {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog && typeof dialog.close === "function") dialog.close();
  });
})();
