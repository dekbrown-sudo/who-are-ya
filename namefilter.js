// WHO ARE YA? nickname filter, shared by the page and the leaderboard function.
// Catches swearing and slurs, including l33t spellings and spaced-out letters,
// without tripping on real football names (Scunthorpe, Shittu, Dickov, Cockerill...).
(function (g) {
  const LEET = { "0": "o", "1": "i", "!": "i", "|": "i", "3": "e", "4": "a", "@": "a", "5": "s", "$": "s", "7": "t", "8": "b", "9": "g", "+": "t" };
  // Innocent words that contain a rude one. Removed before checking.
  const ALLOW = ["scunthorpe", "shittu", "dickov", "dickens", "dickinson", "dickson", "cockerill", "cockburn", "hancock", "babcock",
    "peacock", "woodcock", "hitchcock", "alcock", "cocker", "cockle", "shuttlecock", "twatt", "assist", "assou", "assomb", "bassong",
    "passion", "massimo", "classic", "glass", "grass", "bass", "lass", "mass", "pass", "brass", "sassuolo", "cassano", "assaidi",
    "nassim", "hassan", "essien", "titus", "matip", "hoskins", "pricke", "sexton", "essex", "middlesex", "sussex", "wessex",
    "therapist", "analyst", "cumbria", "cumming", "cummings", "scrap", "skyscraper", "wankdorf", "fukuda", "fukui", "phuc",
    "kuntz", "kunt", "fanni", "spicer", "spiceworld", "titanic", "constitution", "hello", "shell", "michelle", "rapid", "therapy",
    "grape", "drape", "scrape", "nigel", "nigeria", "niger", "bastian", "sebastian", "bastia", "basten", "cumbernauld",
    "arsenal", "arsene", "gunnersaurus", "cumb", "accum", "circum", "docum", "succum", "canal", "banal", "analys", "crisis", "among",
    "trape", "parape", "raccoon", "cocoon", "tycoon", "coonan", "shaggy"];
  // Rude if found anywhere in the name.
  const ANY = ["fuck", "fuk", "fck", "fcuk", "cunt", "shit", "wank", "twat", "bollock", "bellend", "knob", "nigg", "nigga", "faggot",
    "fagot", "retard", "spastic", "spaz", "paki", "chink", "gook", "wetback", "kike", "tranny", "dyke", "slut", "whore", "rape",
    "rapist", "pedo", "paedo", "nonce", "cock", "dick", "penis", "vagina", "pussy", "clit", "tits", "titties", "boob", "jizz",
    "cum", "spunk", "dildo", "porn", "anal", "anus", "arse", "asshole", "bitch", "bastard", "prick", "minge", "fanny", "nazi",
    "hitler", "sieg", "heil", "isis", "jihad", "kkk", "coon", "sex", "piss", "bugger", "shag", "munter", "gimp", "mong", "pikey", "gyppo", "pussi"];
  // Rude only as a whole word (too short to search inside other words).
  const WORD = ["ass", "fag", "fags", "tit", "nob", "sod", "git", "hoe", "ho", "jap", "wog", "fu", "stfu", "wtf", "milf", "dong", "nut", "nuts", "poo", "poop", "turd", "bum"];

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
      .replace(/[01!|34@5$789+]/g, c => LEET[c] || c);
  }
  function isRude(name) {
    let s = norm(name);
    const words = s.split(/[^a-z]+/).filter(Boolean);
    if (words.some(w => WORD.includes(w))) return true;
    let joined = words.join("");            // "f u c k" -> "fuck"
    for (const a of ALLOW) joined = joined.split(a).join("_");
    const squeezed = joined.replace(/(.)\1+/g, "$1"); // "fuuuck" -> "fuck"
    return ANY.some(w => joined.includes(w) || squeezed.includes(w));
  }
  g.wayIsRude = isRude;
})(typeof window !== "undefined" ? window : globalThis);
