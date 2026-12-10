import { Pet } from "@/src/types";

export const getSpeciesIcon = (species: Pet["species"]) => {
  switch (species) {
    case "dog":
      return "paw" as const;
    case "cat":
      return "paw" as const;
    case "bird":
      return "musical-note" as const;
    case "rabbit":
      return "leaf" as const;
    case "fish":
      return "fish" as const;
    case "reptile":
      return "bug" as const;
    default:
      return "paw" as const;
  }
};
