# boutique-ts

Mini-boutique en Html, CSS et TypeScript (sans bibliothèque) avec catalogue, recherche, filtre par catégorie et panier.

## Installation et lancement

```bash
npm install
npm run dev

## Partie 2 — Enrichissements

- Message de panier vide et bouton « Vider le panier » avec confirmation
- Respect du stock (sur les cartes, dans `ajouterAuPanier` et via `quantiteDans`)
- Boutons `+` et `-` dans le panier avec suppression automatique à `0`
- Tri du catalogue (`aucun`, `prix-croissant`, `prix-decroissant`, `nom`) avec garde de type `estTri` et `toSorted`
- Résumé de commande (sous-total, remise, livraison offerte dès 30 000 F après remise, total)
- Persistance du panier dans `localStorage` (`boutique-panier`) avec validation stricte via `unknown`

### Code promo de test
- `TERANGA10` : 10 % de remise (accepté en minuscules et avec espaces autour)