import { writeFileSync } from "node:fs";
const types = {
  "air-fryers": ["#FF5A1F", "#FFB199", "M60 150a60 60 0 0 1 120 0v20H60z M80 90h80v14H80z"],
  "mixers-grinders": ["#8A4CFC", "#D3B9FF", "M90 60h60l10 70H80z M100 130h40v40h-40z"],
  kettles: ["#FF5A1F", "#FFD0BF", "M80 80h70l15 90H70z M150 100h30v30h-30z M95 60h40v20H95z"],
  toasters: ["#8A4CFC", "#E4D0FF", "M60 100h120v70H60z M85 100V80h30v20z M125 100V80h30v20z"],
  microwaves: ["#FF5A1F", "#FFC4AD", "M50 80h140v90H50z M65 95h85v60H65z M160 100h18v50h-18z"],
  "coffee-makers": ["#8A4CFC", "#D9C2FF", "M80 60h80v40H80z M95 100h50v60H95z M85 165h70v10H85z"],
  placeholder: ["#FF5A1F", "#FFD9CC", "M70 90h100v80H70z M95 70h50v20H95z"],
};
for (const [slug, [c1, c2, path]] of Object.entries(types)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF8F5"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="240" height="180" fill="url(#g)"/><circle cx="195" cy="40" r="26" fill="${c1}" opacity=".18"/><path d="${path}" fill="${c1}"/></svg>`;
  writeFileSync(`public/img/${slug}.svg`, svg);
}
