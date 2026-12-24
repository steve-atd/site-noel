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

- Entrée du chalet (< 5 s, « Passer ») : porte en bois avec couronne et neige, deux coups à la porte, ouverture 3D et lumière chaude, caméra dans le salon, traîneau derrière la fenêtre puis cadeau qui tombe et fait trembler la pièce
- Cadeau à toucher trois fois avec jauge de magie et secousses croissantes avant l'ouverture
- Écran d'accueil : cadeau 3D, aurore boréale, ciel étoilé, neige sur trois profondeurs, traîneau du Père Noël et village enneigé
- Compte à rebours jusqu'au 25 décembre à minuit, puis « C'est Noël ! »
- Ouverture en séquence (~4 s) : tremblement et lumière dorée, ruban dénoué et couvercle qui s'envole, éclair + confettis/étoiles/flocons, carte qui sort et se retourne, message écrit lettre par lettre, feux d'artifice et bouton « Revoir la magie »
- Sapin à décorer au toucher (12 boules)
- Sons Web Audio créés uniquement après le premier toucher (coups, chute, touchers, ouverture), mélodie originale activable au clic et bouton pour couper le son
- Bouton « Envoyer mes vœux » : nom du destinataire obligatoire, expéditeur, 3 messages au choix conservés dans le lien, aperçu et partage WhatsApp, SMS, Facebook, Telegram, X, e-mail, copie du lien et partage natif (`navigator.share`)
- Image Open Graph `og-image.png` (1200 × 630)
- Prise en compte de `prefers-reduced-motion`
