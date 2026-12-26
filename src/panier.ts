import type { LignePanier, Produit } from "./type.ts";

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