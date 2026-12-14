import type districts from "./districts.json";
import commons from "./destinationPhotos.json";
import train from "../assets/images/ hero/nine-arch-2.webp";
import street from "../assets/images/ hero/chathura-indika-laj-xlhp6rs-unsplash.webp";

const local = {
  Ella: { src: train.src },
  Galle: { src: street.src },
  Kandy: { src: "/images/travel/best-of-ceylon.webp" },
  Sigiriya: { src: "/images/travel/sightseeing.webp" },
  Yala: { src: "/images/travel/island-treasures.webp" },
  Colombo: { src: "/images/travel/purely-ceylon.webp" },
};

type Photo = { src: string } & (
  | { author?: undefined }
  | { author: string; license: string; link: string; source: string }
);
export const photos: Record<string, Photo> = { ...commons, ...local };

// Representative photo when the selected category has no pin in a district.
// District paths are simplified geoBoundaries LKA ADM2 (OpenStreetMap, ODbL).
export const districtPhotos = {
  Ampara: "Arugam Bay",
  Anuradhapura: "Anuradhapura",
  Badulla: "Ella",
  Batticaloa: "Batticaloa",
  Colombo: "Colombo",
  Galle: "Galle",
  Gampaha: "Negombo",
  Hambantota: "Tangalle",
  Jaffna: "Jaffna",
  Kalutara: "Wadduwa",
  Kandy: "Kandy",
  Kegalle: "Kitulgala",
  Kilinochchi: "Kilinochchi",
  Kurunegala: "Kurunegala",
  Mannar: "Talaimannar",
  Matale: "Sigiriya",
  Matara: "Mirissa",
  Monaragala: "Gal Oya",
  Mullaitivu: "Mullaitivu",
  "Nuwara Eliya": "Nuwara Eliya",
  Polonnaruwa: "Minneriya",
  Puttalam: "Kalpitiya",
  Ratnapura: "Ratnapura",
  Trincomalee: "Trincomalee",
  Vavuniya: "Vavuniya",
} satisfies Record<keyof typeof districts, keyof typeof commons | keyof typeof local>;
