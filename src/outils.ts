import type { LignePanier, Produit, Tri } from "./type.ts"
const formateur = new Intl.NumberFormat("fr-SN", {
  style: "currency",
  currency: "XOF",
});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function estTri(valeur: string): valeur is Tri {
  return (
    valeur === "aucun" ||
    valeur === "prix-croissant" ||
    valeur === "prix-decroissant" ||
    valeur === "nom"
  );
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "aucun":
      return [...produits];
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) =>
        a.nom.localeCompare(b.nom, "fr", { sensitivity: "base"})
      );      
  }
}

type LigneStockee = {
  id: number;
  quantite: number;
};

export function panierVersTexte(panier: LignePanier[]): string {
  const lignesCompactes: LigneStockee[] = panier.map((ligne) => ({
    id: ligne.produit.id,
    quantite: ligne.quantite,
  }));
  return JSON.stringify(lignesCompactes);
}

export function texteVersPanier(
  texte: string | null,
  catalogue: Produit[],
): LignePanier[] {
  if (!texte) {
    return [];
  }

  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return [];
  }

  if (!Array.isArray(donnees)) {
    return [];
  }

  const panierValide: LignePanier[] = [];

  for (const element of donnees) {
    if (typeof element !== "object" || element === null) {
      continue;
    }

    const objet = element as Record<string, unknown>;
    if (
      typeof objet.id !== "number" ||
      typeof objet.quantite !== "number" ||
      !Number.isInteger(objet.quantite) ||
      objet.quantite <= 0
    ) {
      continue;
    }

    const produit = catalogue.find((item) => item.id === objet.id);
    if (!produit || produit.stock <= 0) {
      continue;
    }

    panierValide.push({
      produit,
      quantite: Math.min(objet.quantite, produit.stock),
    });
  }

  return panierValide;
}