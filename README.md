# La magie de Noël

Site statique (HTML / CSS / JavaScript pur, sans framework, sans bibliothèque ni ressource externe).

## Personnaliser

Ouvrez `script.js` et modifiez les deux premières constantes :

```js
const DESTINATAIRE = "[NOM DU DESTINATAIRE]";
const EXPEDITEUR = "[MON NOM]";
```

Ou utilisez directement un lien personnalisé : `?pour=Prénom&de=VotreNom&msg=famille|ami|amour`
(noms limités à 40 caractères, affichés avec `textContent`).

Puis rechargez la page, ou redéployez avec `npx vercel --prod --yes` et `git push`.

## Contenu

- Écran d'accueil : cadeau 3D, aurore boréale, ciel étoilé, neige sur trois profondeurs, traîneau du Père Noël et village enneigé
- Compte à rebours jusqu'au 25 décembre à minuit, puis « C'est Noël ! »
- Ouverture en séquence (~4 s) : tremblement et lumière dorée, ruban dénoué et couvercle qui s'envole, éclair + confettis/étoiles/flocons, carte qui sort et se retourne, message écrit lettre par lettre, feux d'artifice et bouton « Revoir la magie »
- Sapin à décorer au toucher (12 boules)
- Effet sonore à l'ouverture, mélodie originale Web Audio activable au clic et bouton pour couper le son
- Bouton « Envoyer mes vœux » : nom du destinataire obligatoire, expéditeur, 3 messages au choix conservés dans le lien, aperçu et partage WhatsApp, SMS, Facebook, Telegram, X, e-mail, copie du lien et partage natif (`navigator.share`)
- Image Open Graph `og-image.png` (1200 × 630)
- Prise en compte de `prefers-reduced-motion`
