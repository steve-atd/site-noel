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

  function limiterNom(valeur) {
    if (typeof valeur !== "string") return "";
    return Array.from(valeur.replace(/[\u0000-\u001f\u007f]/g, "").trim()).slice(0, LONGUEUR_MAX).join("");
  }
  function estPlaceholder(valeur) {
    return !valeur || /^\[.*\]$/.test(valeur);
  }
  function aleatoire(min, max) { return min + Math.random() * (max - min); }

  // --- Personnalisation (lien ?pour=...&de=... ou constantes) --
  const params = new URLSearchParams(window.location.search);
  const destinataire = limiterNom(params.get("pour")) ||
    (estPlaceholder(DESTINATAIRE) ? DESTINATAIRE : limiterNom(DESTINATAIRE));
  const expediteur = limiterNom(params.get("de")) ||
    (estPlaceholder(EXPEDITEUR) ? EXPEDITEUR : limiterNom(EXPEDITEUR));

  const titreNoel = document.getElementById("titre-noel");
  const signatureNom = document.getElementById("signature-nom");
  titreNoel.textContent = `Joyeux Noël ${destinataire} !`;
  signatureNom.textContent = expediteur;
  document.title = `Joyeux Noël ${destinataire} !`;

  // --- Ciel étoilé, neige sur 3 profondeurs, confettis --------
  const ciels = {
    etoiles: document.getElementById("etoiles"),
    neige: document.getElementById("neige"),
    confettis: document.getElementById("confettis")
  };
  const cx = {
    etoiles: ciels.etoiles.getContext("2d"),
    neige: ciels.neige.getContext("2d"),
    confettis: ciels.confettis.getContext("2d")
  };
  let etoiles = [];
  let flocons = [];
  let confettis = [];
  let neigeActive = !reducedMotion.matches;
  let dernierTemps = 0;

  function creerEtoile(w, h) {
    return {
      x: Math.random() * w,
      y: Math.random() * h * 0.88,
      r: aleatoire(0.5, 1.7),
      base: aleatoire(0.2, 0.6),
      phase: Math.random() * Math.PI * 2,
      vitesse: aleatoire(0.5, 1.8)
    };
  }

  function creerFlocon(w, h) {
    const hasard = Math.random();
    const couche = hasard < 0.45 ? 0 : hasard < 0.8 ? 1 : 2;
    const config = [
      { minR: 0.7, maxR: 1.5, minVy: 9,  maxVy: 18, minOp: 0.18, maxOp: 0.38, vent: 6 },
      { minR: 1.5, maxR: 2.6, minVy: 20, maxVy: 34, minOp: 0.42, maxOp: 0.68, vent: 12 },
      { minR: 2.8, maxR: 4.6, minVy: 36, maxVy: 58, minOp: 0.62, maxOp: 0.92, vent: 20 }
    ][couche];
    return {
      couche,
      x: Math.random() * w,
      y: Math.random() * h,
      r: aleatoire(config.minR, config.maxR),
      vy: aleatoire(config.minVy, config.maxVy),
      vx: aleatoire(-3, 3),
      vent: config.vent,
      opacite: aleatoire(config.minOp, config.maxOp),
      phase: Math.random() * Math.PI * 2
    };
  }

  function redimensionner() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (const cle of ["etoiles", "neige", "confettis"]) {
      ciels[cle].width = Math.round(w * ratio);
      ciels[cle].height = Math.round(h * ratio);
      cx[cle].setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    const surface = w * h;
    etoiles = Array.from({ length: Math.min(150, Math.max(60, Math.round(surface / 6500))) }, () => creerEtoile(w, h));
    flocons = Array.from({ length: Math.min(160, Math.max(55, Math.round(surface / 9500))) }, () => creerFlocon(w, h));
    dessinerEtoiles(0);
    dessinerNeige(0);
  }

  function dessinerEtoiles(temps) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    cx.etoiles.clearRect(0, 0, w, h);
    for (const e of etoiles) {
      const a = neigeActive
        ? Math.min(1, Math.max(0.08, e.base + 0.28 * Math.sin(temps * e.vitesse + e.phase)))
        : e.base;
      cx.etoiles.fillStyle = `rgba(255, 245, 214, ${a})`;
      cx.etoiles.beginPath();
      cx.etoiles.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      cx.etoiles.fill();
      if (e.r > 1.45) {
        cx.etoiles.strokeStyle = `rgba(255, 245, 214, ${a * 0.55})`;
        cx.etoiles.lineWidth = 0.7;
        cx.etoiles.beginPath();
        cx.etoiles.moveTo(e.x - e.r * 3, e.y);
        cx.etoiles.lineTo(e.x + e.r * 3, e.y);
        cx.etoiles.moveTo(e.x, e.y - e.r * 3);
        cx.etoiles.lineTo(e.x, e.y + e.r * 3);
        cx.etoiles.stroke();
      }
    }
  }

  function dessinerNeige(dt) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    cx.neige.clearRect(0, 0, w, h);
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
        const g = cx.neige.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.2);
        g.addColorStop(0, `rgba(255, 252, 240, ${f.opacite})`);
        g.addColorStop(0.45, `rgba(255, 250, 232, ${f.opacite * 0.42})`);
        g.addColorStop(1, "rgba(255, 250, 232, 0)");
        cx.neige.fillStyle = g;
        cx.neige.beginPath();
        cx.neige.arc(f.x, f.y, f.r * 2.2, 0, Math.PI * 2);
        cx.neige.fill();
      } else {
        cx.neige.fillStyle = `rgba(255, 250, 235, ${f.opacite})`;
        cx.neige.beginPath();
        cx.neige.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        cx.neige.fill();
      }
    }
  }

  function declencherConfettis(x, y) {
    if (reducedMotion.matches) return;
    const couleurs = ["#f6d98a", "#e8c36a", "#fff3c9", "#f6d98a", "#c83248", "#2a7d54", "#ffffff"];
    for (let i = 0; i < 95; i++) {
      const angle = -Math.PI / 2 + aleatoire(-Math.PI * 0.68, Math.PI * 0.68);
      const vitesse = aleatoire(150, 430);
      confettis.push({
        x: x + aleatoire(-12, 12),
        y: y + aleatoire(-8, 8),
        vx: Math.cos(angle) * vitesse,
        vy: Math.sin(angle) * vitesse - 35,
        w: aleatoire(4, 8),
        h: aleatoire(6, 12),
        rot: Math.random() * Math.PI * 2,
        vrot: aleatoire(-9, 9),
        couleur: couleurs[i % couleurs.length],
        rond: Math.random() < 0.22,
        vie: 0,
        duree: aleatoire(1.6, 2.8)
      });
    }
  }

  function dessinerConfettis(dt) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    cx.confettis.clearRect(0, 0, w, h);
    if (!confettis.length) return;
    const restants = [];
    for (const p of confettis) {
      if (dt > 0) {
        p.vy += 430 * dt;
        p.vx *= (1 - 0.55 * dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        p.vie += dt;
      }
      if (p.vie >= p.duree || p.y > h + 40) continue;
      cx.confettis.save();
      cx.confettis.globalAlpha = Math.max(0, 1 - p.vie / p.duree);
      cx.confettis.translate(p.x, p.y);
      cx.confettis.rotate(p.rot);
      cx.confettis.fillStyle = p.couleur;
      if (p.rond) {
        cx.confettis.beginPath();
        cx.confettis.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        cx.confettis.fill();
      } else {
        cx.confettis.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      cx.confettis.restore();
      restants.push(p);
    }
    confettis = restants;
  }

  function boucle(t) {
    if (!neigeActive) { dernierTemps = 0; return; }
    const dt = dernierTemps ? Math.min((t - dernierTemps) / 1000, 0.05) : 0;
    dernierTemps = t;
    dessinerEtoiles(t / 1000);
    dessinerNeige(dt);
    dessinerConfettis(dt);
    requestAnimationFrame(boucle);
  }

  function appliquerMouvement() {
    neigeActive = !reducedMotion.matches;
    if (neigeActive) {
      dernierTemps = 0;
      requestAnimationFrame(boucle);
    } else {
      confettis = [];
      cx.confettis.clearRect(0, 0, window.innerWidth, window.innerHeight);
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
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) mettreAJourCompte();
  });

  // --- Ouverture du cadeau + confettis dorés ------------------
  const boutonOuvrir = document.getElementById("ouvrir");
  const cadeau = document.getElementById("cadeau");
  const intro = document.getElementById("intro");
  const revele = document.getElementById("revele");

  boutonOuvrir.addEventListener("click", () => {
    boutonOuvrir.disabled = true;
    const r = cadeau.getBoundingClientRect();
    declencherConfettis(r.left + r.width / 2, r.top + r.height * 0.42);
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

  const MELODIE = [
    [0,   659.25, 1], [1,   783.99, 1], [2,  1046.50, 1.5], [3.5, 987.77, 0.5],
    [4,   880.00, 1], [5,   783.99, 1], [6,   659.25, 2],
    [8,   587.33, 1], [9,   698.46, 1], [10,  880.00, 1.5], [11.5, 783.99, 0.5],
    [12,  659.25, 1], [13,  587.33, 1], [14,  523.25, 2]
  ];
  const ACCORDS = [
    [0,  [261.63, 329.63, 392.00], 4],
    [4,  [220.00, 261.63, 329.63], 4],
    [8,  [174.61, 220.00, 261.63], 4],
    [12, [196.00, 246.94, 293.66], 2],
    [14, [261.63, 329.63, 392.00], 2]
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

  // --- Partage de vœux ---------------------------------------
  const dialog = document.getElementById("partage");
  const ouvrirPartage = document.getElementById("ouvrir-partage");
  const partageFermer = document.getElementById("partage-fermer");
  const formPartage = document.getElementById("form-partage");
  const champPour = document.getElementById("champ-pour");
  const champDe = document.getElementById("champ-de");
  const apercuTitre = document.getElementById("apercu-titre");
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

  function construireLien(pour, de) {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    const query = new URLSearchParams();
    query.set("pour", pour);
    if (de) query.set("de", de);
    url.search = query.toString();
    return url.toString();
  }

  function construireTexte(pour, de) {
    const base = `Joyeux Noël ${pour} !\n\nQue cette nuit de Noël t'apporte douceur, lumière et de beaux moments à partager.`;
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
    const valide = pour.length > 0;
    const lien = valide ? construireLien(pour, de) : "";
    const texte = valide ? construireTexte(pour, de) : "";

    apercuTitre.textContent = valide ? `Joyeux Noël ${pour} !` : "Joyeux Noël !";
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
      try { document.execCommand("copy"); } catch (__) { /* ignoré */ }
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
        text: construireTexte(pour, limiterNom(champDe.value)),
        url: lienGenere.value
      });
    } catch (e) {
      if (e && e.name !== "AbortError") afficherStatut("Partage non disponible sur cet appareil.");
    }
  });

  ouvrirPartage.addEventListener("click", () => {
    champPour.value = estPlaceholder(destinataire) ? "" : destinataire;
    champDe.value = estPlaceholder(expediteur) ? "" : expediteur;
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
