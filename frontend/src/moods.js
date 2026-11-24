export const MOODS = [
  { id: "funny", emoji: "😂", label: "Make me laugh", hint: "Comedies and light stories" },
  { id: "date", emoji: "💞", label: "For two", hint: "Date night picks" },
  { id: "family", emoji: "👨‍👩‍👧", label: "With the family", hint: "Kids will love it too" },
  { id: "friends", emoji: "🍿", label: "With friends", hint: "Big screen, big company" },
  { id: "sad", emoji: "🥲", label: "Have a good cry", hint: "Touching dramas" },
  { id: "adrenaline", emoji: "⚡", label: "Adrenaline", hint: "Action and chases" },
  { id: "scary", emoji: "👻", label: "Scare me", hint: "Horror and thrillers" },
  { id: "mind", emoji: "🧠", label: "Mind-bending", hint: "Films to think about" },
  { id: "inspiring", emoji: "🌟", label: "Inspiring", hint: "Real people, real stories" },
  { id: "feelgood", emoji: "☀️", label: "Feel-good", hint: "Leave in a good mood" },
  { id: "epic", emoji: "🏔", label: "Epic scale", hint: "Made for the biggest screen" },
  { id: "local", emoji: "🇰🇿", label: "Made in Kazakhstan", hint: "Kazakh cinema" }
];

export function findMood(id) {
  return MOODS.find((mood) => mood.id === id) || null;
}
