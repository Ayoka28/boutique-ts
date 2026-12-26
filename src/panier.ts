import type { LignePanier, Produit, Resume } from "./type.ts";

export const CODE_PROMO = "TERANGA10";
export const TAUX_REMISE = 0.1;
export const SEUIL_LIVRAISON_GRATUITE = 30000;
export const FRAIS_LIVRAISON = 2000;

export function codeValide(code: string): boolean {
  return code.trim().toUpperCase() === CODE_PROMO;
}

export function resumeCommande(panier: LignePanier[], code: string): Resume {
  const sousTotal = totalPanier(panier);
  if (sousTotal === 0) {
    return { sousTotal: 0, remise: 0, livraison: 0, total: 0 };
  }

  const remise = codeValide(code) ? Math.round(sousTotal * TAUX_REMISE) : 0;
  const apresRemise = sousTotal - remise;
  const livraison =
    apresRemise >= SEUIL_LIVRAISON_GRATUITE ? 0 : FRAIS_LIVRAISON;
  const total = apresRemise + livraison;

  return { sousTotal, remise, livraison, total };
}

export function quantiteDans(panier: LignePanier[], idProduit: number): number {
    const ligne = panier.find((item) => item.produit.id === idProduit);
    return ligne ? ligne.quantite : 0;
}

export function ajouterAuPanier(
    panier: LignePanier[],
    produit: Produit,
): LignePanier[] {
    const dejaDansPanier = quantiteDans(panier, produit.id);
    if (produit.stock === 0 || dejaDansPanier >= produit.stock){
        return panier;
    }

    const existe = panier.some((Ligne) => Ligne.produit.id === produit.id);
    if (!existe) {
        return [...panier, { produit, quantite: 1 }];
    }

    return panier.map((ligne) =>
    ligne.produit.id === produit.id
    ? { ...ligne, quantite: ligne.quantite + 1}
    :ligne,
  );
}

export function retirerDuPanier(
    panier: LignePanier[],
    id: number,
): LignePanier[] {
    return panier.filter((ligne) => ligne.produit.id !== id);
}

export function nombreArticles(panier: LignePanier[]): number {
    return panier.reduce((somme, ligne) => somme + ligne.quantite, 0);
}

export function totalPanier(panier: LignePanier[]): number {
    return panier.reduce(
        (total, ligne) => total + ligne.produit.prix * ligne.quantite,
        0,
    );
}

export function changerQuantite(
    panier: LignePanier[],
    idProduit: number,
    ecart: number,
): LignePanier[] {
    return panier
      .map((ligne) => {
        if (ligne.produit.id !== idProduit) {
            return ligne;
        }

        const nouvelleQuantite = Math.min(
            ligne.produit.stock,
            ligne.quantite + ecart,
        );

        return { ...ligne, quantite: nouvelleQuantite };
      })
      .filter((ligne) => ligne.quantite > 0);
}