# Site de Noël

Site statique (HTML / CSS / JavaScript pur, sans framework ni ressource externe).

## Personnaliser

Ouvrez `script.js` et modifiez les deux premières constantes :

```js
const DESTINATAIRE = "[NOM DU DESTINATAIRE]";
const EXPEDITEUR = "[MON NOM]";
```

Ou utilisez directement un lien personnalisé : `?pour=Prénom&de=VotreNom` (noms limités à 40 caractères, affichés avec `textContent`).

Puis rechargez la page, ou redéployez avec `npx vercel --prod --yes` et `git push`.

## Contenu

- Écran d'accueil avec cadeau animé et bouton « Ouvrir mon cadeau » (confettis dorés à l'ouverture)
- Message de Noël personnalisé, signature et sapin illuminé
- Ciel étoilé, neige sur trois profondeurs et compte à rebours jusqu'au 25 décembre à minuit
- Mélodie originale générée par la Web Audio API, activable uniquement au clic
- Bouton « Envoyer mes vœux » : formulaire avec aperçu, lien personnalisé et partage WhatsApp, SMS, Facebook, Telegram, X, e-mail, copie du lien et partage natif (`navigator.share`)
- Image Open Graph `og-image.png` (1200 × 630)
- Prise en compte de `prefers-reduced-motion`
