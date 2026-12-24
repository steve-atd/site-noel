# Site de Noël

Site statique (HTML / CSS / JavaScript pur, sans dépendance ni image externe).

## Personnaliser

Ouvrez `script.js` et modifiez les deux premières constantes :

```js
const DESTINATAIRE = "[NOM DU DESTINATAIRE]";
const EXPEDITEUR = "[MON NOM]";
```

Puis rechargez la page (ou redéployez sur Vercel avec `npx vercel --prod --yes`).

## Contenu

- Écran d'accueil avec cadeau et bouton « Ouvrir mon cadeau »
- Message de Noël personnalisé et signature
- Neige animée, sapin aux lumières clignotantes et compte à rebours jusqu'au 25 décembre à minuit
- Mélodie originale générée par la Web Audio API, activable uniquement au clic
- Prise en compte de `prefers-reduced-motion`
