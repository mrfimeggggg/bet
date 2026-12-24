// Sample match data for BetMojaBets
const MATCHES = [
  // Live
  {
    id: 1,
    sport: "football",
    league: "Uganda Premier League",
    home: "Lugazi Municipal FC",
    away: "Kataka FC",
    time: "1H 26'",
    live: true,
    score: [3, 0],
    odds: { "1": 1.15, "X": 8.50, "2": 12.00 }
  },
  {
    id: 2,
    sport: "football",
    league: "Uganda Premier League",
    home: "Kigezi Homeboyz",
    away: "Blacks Power FC",
    time: "1H 26'",
    live: true,
    score: [0, 0],
    odds: { "1": 2.79, "X": 2.55, "2": 2.94 }
  },
  {
    id: 3,
    sport: "football",
    league: "Thai League 1",
    home: "Uthai Thani FC",
    away: "Buriram United",
    time: "2H 69'",
    live: true,
    score: [1, 1],
    odds: { "1": 6.33, "X": 2.04, "2": 2.31 }
  },
  {
    id: 4,
    sport: "tennis",
    league: "ATP Challenger",
    home: "Kuzmanov, Dimitar",
    away: "Gea, Arthur",
    time: "Set 3 | Game 8",
    live: true,
    score: ["6-4 2-6 5-4", ""],
    odds: { "1": 1.85, "2": 1.95 }
  },
  // Upcoming / Popular
  {
    id: 10,
    sport: "football",
    league: "UEFA Champions League",
    home: "Paris Saint-Germain",
    away: "Liverpool FC",
    time: "Wed 22:00",
    live: false,
    odds: { "1": 1.78, "X": 4.43, "2": 4.50 }
  },
  {
    id: 11,
    sport: "football",
    league: "UEFA Champions League",
    home: "FC Barcelona",
    away: "Atletico Madrid",
    time: "Wed 22:00",
    live: false,
    odds: { "1": 1.85, "X": 3.80, "2": 4.20 }
  },
  {
    id: 12,
    sport: "football",
    league: "Premier League",
    home: "Arsenal",
    away: "Chelsea",
    time: "Sat 17:30",
    live: false,
    odds: { "1": 1.95, "X": 3.60, "2": 3.90 }
  },
  {
    id: 13,
    sport: "football",
    league: "Egypt Premier League",
    home: "Al-Masry",
    away: "El Gouna FC",
    time: "Wed 18:00",
    live: false,
    odds: { "1": 1.57, "X": 3.71, "2": 5.78 }
  },
  {
    id: 14,
    sport: "football",
    league: "Botola Morocco",
    home: "Rs Berkane",
    away: "Wydad Temara",
    time: "Wed 19:00",
    live: false,
    odds: { "1": 1.49, "X": 3.75, "2": 6.54 }
  },
  {
    id: 15,
    sport: "basketball",
    league: "NBA",
    home: "Los Angeles Lakers",
    away: "Boston Celtics",
    time: "Thu 03:00",
    live: false,
    odds: { "1": 2.10, "X": 12.00, "2": 1.75 }
  },
  {
    id: 16,
    sport: "basketball",
    league: "NBA",
    home: "Golden State Warriors",
    away: "Miami Heat",
    time: "Thu 04:30",
    live: false,
    odds: { "1": 1.65, "X": 14.00, "2": 2.25 }
  },
  {
    id: 17,
    sport: "tennis",
    league: "United Cup",
    home: "Bencic, Belinda",
    away: "Chwalinska, Maja",
    time: "Wed 14:00",
    live: false,
    odds: { "1": 1.63, "2": 2.18 }
  },
  {
    id: 18,
    sport: "football",
    league: "Serie A",
    home: "Inter Milan",
    away: "AC Milan",
    time: "Sun 20:45",
    live: false,
    odds: { "1": 1.90, "X": 3.50, "2": 4.10 }
  },
  {
    id: 19,
    sport: "football",
    league: "La Liga",
    home: "Real Madrid",
    away: "Sevilla",
    time: "Sat 21:00",
    live: false,
    odds: { "1": 1.35, "X": 5.20, "2": 8.50 }
  },
  {
    id: 20,
    sport: "football",
    league: "Bundesliga",
    home: "Bayern Munich",
    away: "Borussia Dortmund",
    time: "Sat 18:30",
    live: false,
    odds: { "1": 1.55, "X": 4.40, "2": 5.50 }
  }
];

const SPORTS = [
  { id: "football", name: "Football", icon: "⚽", count: 723 },
  { id: "basketball", name: "Basketball", icon: "🏀", count: 102 },
  { id: "tennis", name: "Tennis", icon: "🎾", count: 58 },
  { id: "efootball", name: "eFootball", icon: "🎮", count: 24 },
  { id: "virtuals", name: "Virtuals", icon: "📺", count: 48 },
  { id: "rugby", name: "Rugby", icon: "🏉", count: 12 },
  { id: "cricket", name: "Cricket", icon: "🏏", count: 8 },
  { id: "boxing", name: "Boxing", icon: "🥊", count: 5 }
];

const GAMES = [
  { id: 1, name: "Aviator", icon: "✈️", category: "Crash", hot: true },
  { id: 2, name: "JetX", icon: "🚀", category: "Crash", hot: true },
  { id: 3, name: "Spaceman", icon: "👨‍🚀", category: "Crash" },
  { id: 4, name: "Lucky Jet", icon: "🍀", category: "Crash" },
  { id: 5, name: "Sweet Bonanza", icon: "🍬", category: "Slots", hot: true },
  { id: 6, name: "Gates of Olympus", icon: "⚡", category: "Slots" },
  { id: 7, name: "Book of Dead", icon: "📜", category: "Slots" },
  { id: 8, name: "Starburst", icon: "💫", category: "Slots" },
  { id: 9, name: "Roulette Live", icon: "🎡", category: "Live Casino" },
  { id: 10, name: "Blackjack Live", icon: "🃏", category: "Live Casino" },
  { id: 11, name: "Pawa6 Jackpot", icon: "🎯", category: "Jackpot", hot: true },
  { id: 12, name: "Spinner", icon: "🌀", category: "Spinner", hot: true }
];
