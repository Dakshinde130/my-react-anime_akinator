function hashCode(value) {
  let hash = 0;
  const input = String(value || "");
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getCharacterImage(character) {
  if (character?.imageUrl && /^https?:\/\//i.test(character.imageUrl)) {
    return character.imageUrl;
  }

  const seed = encodeURIComponent(`${character?.name || "unknown"}-${character?.series || "anime"}`);
  const creams = ["f0e3c2", "ecd8a6", "f4ecd2", "e9d7ab"];
  const backgroundColor = creams[hashCode(seed) % creams.length];
  return `https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=${seed}&backgroundColor=${backgroundColor}`;
}
