export type Categorie =
   | "vetements"
   | "chaussures"
   | "accessoires"
   | "maison";

export type produit = {
    readonly id: number;
    nom: string;
    prix: number;
    categorie: Categorie;
    stock: number;
    image?: string;
};

export type LignePanier = {
    produit: produit;
    quantite: number;
};