export const GROUPS = {
  films: { icon: "🎬", tiers: [
    { name: "First screening", text: "Go to your first film" },
    { name: "Film lover", text: "Go to 3 different films" },
    { name: "Cinephile", text: "Go to 10 different films" },
    { name: "Movie legend", text: "Go to 25 different films" }
  ] },
  concerts: { icon: "🎤", tiers: [
    { name: "First encore", text: "Go to your first concert" },
    { name: "Music lover", text: "Go to 3 different concerts" },
    { name: "Front row regular", text: "Go to 10 different concerts" }
  ] },
  matches: { icon: "⚽", tiers: [
    { name: "Kick-off", text: "Go to your first KPL match" },
    { name: "True supporter", text: "Go to 3 KPL matches" },
    { name: "Ultras", text: "Go to 10 KPL matches" }
  ] },
  reviews: { icon: "⭐", tiers: [
    { name: "First opinion", text: "Rate an event" },
    { name: "Critic", text: "Rate 3 events" },
    { name: "Top critic", text: "Rate 10 events" }
  ] },
  writer: { icon: "✍️", tiers: [
    { name: "Storyteller", text: "Write 5 reviews with a comment" }
  ] },
  favourites: { icon: "❤️", tiers: [
    { name: "Wishlist", text: "Add an event to favourites" },
    { name: "Collector", text: "Keep 5 events in favourites" },
    { name: "Curator", text: "Keep 15 events in favourites" }
  ] },
  genres: { icon: "🎭", tiers: [
    { name: "Genre explorer", text: "Watch films of 3 different genres" },
    { name: "Omnivore", text: "Watch films of 6 different genres" }
  ] },
  moods: { icon: "🌈", tiers: [
    { name: "Mood swinger", text: "Watch films for 5 different moods" }
  ] },
  allRounder: { icon: "🏆", tiers: [
    { name: "All-rounder", text: "Go to a film, a concert and a match" }
  ] },
  together: { icon: "👫", tiers: [
    { name: "Better together", text: "Buy 2 or more tickets for one event" },
    { name: "Party starter", text: "Go with company to 5 events" }
  ] },
  nightOwl: { icon: "🌙", tiers: [
    { name: "Night owl", text: "Go to 3 events that start at 21:00 or later" }
  ] },
  earlyBird: { icon: "🌅", tiers: [
    { name: "Early bird", text: "Go to 3 events that start before noon" }
  ] },
  premieres: { icon: "✨", tiers: [
    { name: "First in line", text: "See a premiere" },
    { name: "Premiere hunter", text: "See 5 premieres" }
  ] },
  family: { icon: "👨‍👩‍👧", tiers: [
    { name: "Family time", text: "Go to 3 family films" }
  ] },
  loyalFan: { icon: "🛡️", tiers: [
    { name: "Loyal fan", text: "Go to 3 matches of the same team" }
  ] },
  stadiums: { icon: "🏟️", tiers: [
    { name: "Stadium hopper", text: "Visit 3 different stadiums" }
  ] },
  traveller: { icon: "🧳", tiers: [
    { name: "Traveller", text: "Go to events in 2 different cities" }
  ] },
  bigSpender: { icon: "💎", tiers: [
    { name: "Patron", text: "Spend 50,000 ₸ on tickets" },
    { name: "Grand patron", text: "Spend 150,000 ₸ on tickets" }
  ] }
};

export const LEVELS = [
  { points: 0, name: "Newcomer" },
  { points: 40, name: "Explorer" },
  { points: 100, name: "Regular" },
  { points: 200, name: "Enthusiast" },
  { points: 350, name: "Insider" },
  { points: 550, name: "Star" },
  { points: 800, name: "Legend" }
];

export function levelFor(points) {
  let index = 0;
  LEVELS.forEach((level, i) => {
    if (points >= level.points) index = i;
  });
  const next = LEVELS[index + 1] || null;
  return { number: index + 1, name: LEVELS[index].name, current: LEVELS[index].points, next };
}

export function describe(achievement) {
  const group = GROUPS[achievement.group];
  const tier = group ? group.tiers[achievement.tier - 1] : null;
  return {
    icon: group ? group.icon : "🏅",
    name: tier ? tier.name : achievement.id,
    text: tier ? tier.text : ""
  };
}

export const MEDALS = ["bronze", "silver", "gold", "platinum"];

export function bestTitle(achievements) {
  const unlocked = achievements.filter((item) => item.unlocked);
  if (unlocked.length === 0) return null;
  const best = [...unlocked].sort((a, b) => b.points - a.points || b.goal - a.goal)[0];
  return describe(best).name;
}
