/** "Robert Downey Jr." -> "RD", "Beyoncé" -> "B". Skips suffixes and numerals. */
export const getInitials = (name: string): string => {
  const words = name.split(/\s+/).filter(word => /^\p{Lu}/u.test(word) && !/^(Jr\.?|I+)$/.test(word));
  if (words.length === 0) return '?';
  return words.length === 1 ? words[0][0] : words[0][0] + words[words.length - 1][0];
};
