/** Rarity / series keys -> colors. Keys match CosmeticSummary.rarity. */
export const RARITY: Record<string, { label: string; from: string; to: string; order: number }> = {
  common: { label: "Common", from: "#6b7280", to: "#374151", order: 0 },
  uncommon: { label: "Uncommon", from: "#4ade80", to: "#166534", order: 1 },
  rare: { label: "Rare", from: "#38bdf8", to: "#1e3a8a", order: 2 },
  epic: { label: "Epic", from: "#c084fc", to: "#581c87", order: 3 },
  legendary: { label: "Legendary", from: "#fb923c", to: "#7c2d12", order: 4 },
  mythic: { label: "Mythic", from: "#facc15", to: "#713f12", order: 5 },
  exotic: { label: "Exotic", from: "#22d3ee", to: "#155e75", order: 6 },
  transcendent: { label: "Transcendent", from: "#f472b6", to: "#4c0519", order: 7 },
  icon: { label: "Icon Series", from: "#2dd4bf", to: "#134e4a", order: 10 },
  marvel: { label: "Marvel Series", from: "#ef4444", to: "#450a0a", order: 11 },
  dc: { label: "DC Series", from: "#60a5fa", to: "#172554", order: 12 },
  starwars: { label: "Star Wars Series", from: "#1f2937", to: "#000000", order: 13 },
  gaminglegends: { label: "Gaming Legends", from: "#818cf8", to: "#1e1b4b", order: 14 },
  dark: { label: "Dark Series", from: "#d946ef", to: "#3b0764", order: 15 },
  frozen: { label: "Frozen Series", from: "#bae6fd", to: "#0c4a6e", order: 16 },
  lava: { label: "Lava Series", from: "#f97316", to: "#450a0a", order: 17 },
  shadow: { label: "Shadow Series", from: "#4b5563", to: "#030712", order: 18 },
  slurp: { label: "Slurp Series", from: "#06b6d4", to: "#083344", order: 19 },
};

export function rarityStyle(key: string) {
  const r = RARITY[key] ?? RARITY.common;
  return { background: `radial-gradient(circle at 50% 35%, ${r.from}, ${r.to})` };
}

export function rarityOrder(key: string) {
  return RARITY[key]?.order ?? 0;
}
