import "./style.css";
import { catalogue } from "./catalogue.ts";
import { formatPrix, estTri, trierProduits, panierVersTexte, texteVersPanier } from "./outils.ts";
import {
  ajouterAuPanier,
  nombreArticles,
  quantiteDans,
  retirerDuPanier,
  totalPanier,
  changerQuantite,
  codeValide,
  resumeCommande,
} from "./panier.ts"
import type { LignePanier, Produit, Tri } from "./type.ts";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie")
const panierVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider-panier");
const choixTri = trouver<HTMLSelectElement>("#tri");
const formPromo = trouver<HTMLFormElement>("#form-promo");
const champPromo = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");
const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneRemise = trouver<HTMLElement>("#remise");
const zoneLivraison = trouver<HTMLElement>("#livraison");
const CLE_PANIER = "boutique-panier";
let panier: LignePanier[] = texteVersPanier(
  localStorage.getItem(CLE_PANIER),
  catalogue,
);

let codePromoActif = "";
let triActuel: Tri = "aucun";

formPromo.addEventListener("submit", (event) => {
  event.preventDefault();
  codePromoActif = champPromo.value;

  if (codeValide(codePromoActif)) {
    messagePromo.textContent = "Code TERANGA10 appliqué : 10 % de remise.";
  } else {
    messagePromo.textContent = "Code inconnu.";
  }

  afficherPanier();
});

choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    triActuel = choixTri.value;
    afficherCatalogue();
  }
});

boutonVider.addEventListener("click", () => {
  if (panier.length === 0) return;
  if (window.confirm("Voulez-vous vraiment vider le panier ?")) {
    panier = [];
    afficherPanier();
    afficherCatalogue();
  }
});

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix"
  prix.textContent = formatPrix(produit.prix);

  const dejaDansPanier = quantiteDans(panier, produit.id);
  const reste = produit.stock - dejaDansPanier;

  const stockInfo = document.createElement("p");
  stockInfo.className = "stock";

  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    stockInfo.textContent = "Rupture de stock";
    bouton.textContent = "Epuisé";
    bouton.disabled = true;
  } else  if (reste <= 0) {
    stockInfo.textContent = "Tut le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    stockInfo.textContent =
      reste <= 3 ? `Plus que ${reste} disponible(s)` : `En stock : ${reste}`;
    bouton.textContent = "Ajouter au panier ";    
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
      afficherCatalogue();
    });
  }

  carte.append(titre, prix, bouton)
  return carte;
}

function produitsAffiches(): Produit[] {
  const categorieChoisie = filtreCategorie.value;
  const terme = champRecherche.value.trim().toLowerCase();
  
  const filtres = catalogue.filter((produit) => {
    const correspondCategorie =
      categorieChoisie === "toutes" || produit.categorie === categorieChoisie;
    const correspondNom = produit.nom.toLowerCase().includes(terme);
    return correspondCategorie && correspondNom;  
  });

  return trierProduits(filtres, triActuel);
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();

  if (produits.length ===0){
    const message = document.createElement("p");
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
    return;
  }
  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const item = document.createElement("li");

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button"
  boutonMoins.textContent = "-"
  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
    afficherCatalogue();
  });

  const quantiteTexte = document.createElement("span");
  quantiteTexte.textContent = ` ${ligne.quantite} `;

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;
  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id,1);
    afficherPanier();
    afficherCatalogue();
  });

  const sousTotal = ligne.produit.prix * ligne.quantite;
  const infos = document.createElement("span");
  infos.textContent = `${ligne.produit.nom} : ${formatPrix(sousTotal)}`;

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";
  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
    afficherCatalogue();
  });

  item.append(boutonMoins, quantiteTexte, boutonPlus, infos, boutonRetirer);
  return item;
}

function afficherPanier(): void {
  const estVide = panier.length === 0

  panierVide.hidden = !estVide;
  boutonVider.disabled = estVide;

  listePanier.replaceChildren(...panier.map(creerLignePanier));
  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));

  const resume = resumeCommande(panier, codePromoActif);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent =
    resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);
  localStorage.setItem(CLE_PANIER, panierVersTexte(panier));
}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);

afficherCatalogue();
afficherPanier();

