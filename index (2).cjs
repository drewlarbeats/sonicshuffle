require('dotenv').config();
const express = require('express');
const axios = require('axios');
const qs = require('qs');
const app = express();

// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Content-Length, X-Requested-With');
  if (req.method === 'OPTIONS') { res.sendStatus(200); } else { next(); }
});
app.use(express.json());

const client_id = process.env.SPOTIFY_CLIENT_ID;
const client_secret = process.env.SPOTIFY_CLIENT_SECRET;

async function getAccessToken() {
  const response = await axios.post(
    'https://accounts.spotify.com/api/token',
    qs.stringify({ grant_type: 'client_credentials' }),
    {
      headers: {
        'Authorization': 'Basic ' + Buffer.from(client_id + ':' + client_secret).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
  );
  return response.data.access_token;
}

// Genre → antithesis search terms
const genreOpposites = {
  "pop":              ["death metal", "black metal", "doom metal"],
  "hip-hop":          ["classical", "bluegrass", "folk"],
  "edm":              ["folk", "classical", "singer-songwriter"],
  "r&b":              ["death metal", "thrash metal", "punk"],
  "rnb":              ["death metal", "thrash metal", "punk"],
  "metal":            ["bossa nova", "ambient", "new age"],
  "jazz":             ["death metal", "punk", "heavy metal"],
  "classical":        ["hip hop", "trap", "drill"],
  "country":          ["techno", "house", "drum and bass"],
  "indie":            ["death metal", "techno", "drill"],
  "lo-fi":            ["death metal", "punk", "thrash"],
  "lofi":             ["death metal", "punk", "thrash"],
  "reggae":           ["death metal", "classical", "techno"],
  "punk":             ["classical", "ambient", "bossa nova"],
  "soul":             ["death metal", "black metal", "noise"],
  "blues":            ["techno", "edm", "dubstep"],
  "funk":             ["black metal", "ambient", "classical"],
  "gospel":           ["death metal", "industrial", "techno"],
  "grunge":           ["pop", "ambient", "new age"],
  "ambient":          ["death metal", "punk", "drill"],
  "techno":           ["folk", "bluegrass", "classical"],
  "house":            ["folk", "bluegrass", "singer-songwriter"],
  "drum and bass":    ["folk", "classical", "singer-songwriter"],
  "drum & bass":      ["folk", "classical", "singer-songwriter"],
  "afrobeats":        ["death metal", "black metal", "thrash metal"],
  "k-pop":            ["death metal", "ambient", "black metal"],
  "kpop":             ["death metal", "ambient", "black metal"],
  "folk":             ["techno", "edm", "dubstep"],
  "ska":              ["ambient", "classical", "new age"],
  "trap":             ["classical", "folk", "singer-songwriter"],
  "disco":            ["black metal", "ambient", "death metal"],
  "alt-rock":         ["ambient", "classical", "new age"],
  "alternative":      ["ambient", "classical", "new age"],
  "emo":              ["ambient", "classical", "new age"],
  "hardcore":         ["pop", "ambient", "new age"],
  "trip-hop":         ["death metal", "punk", "hard rock"],
  "synth-pop":        ["folk", "bluegrass", "singer-songwriter"],
  "psychedelic":      ["edm", "pop", "r&b"],
  "trance":           ["folk", "country", "singer-songwriter"],
  "dubstep":          ["classical", "folk", "singer-songwriter"],
  "bossa nova":       ["heavy metal", "death metal", "punk"],
  "latin":            ["heavy metal", "black metal", "death metal"],
  "singer-songwriter":["techno", "edm", "death metal"],
  "acoustic":         ["techno", "edm", "death metal"],
  "bluegrass":        ["techno", "edm", "death metal"],
  "hard rock":        ["ambient", "classical", "new age"],
  "phonk":            ["classical", "folk", "singer-songwriter"],
  "drill":            ["classical", "folk", "ambient"],
  "shoegaze":         ["hip hop", "trap", "drill"],
  "new wave":         ["folk", "country", "bluegrass"],
  "world":            ["death metal", "heavy metal", "techno"],
};

function getOppositeTerms(inputGenres) {
  const terms = new Set();
  inputGenres.forEach(g => {
    const key = g.toLowerCase().trim();
    const opp = genreOpposites[key];
    if (opp) opp.forEach(t => terms.add(t));
  });
  // fallback
  if (terms.size === 0) {
    ["ambient", "classical", "folk"].forEach(t => terms.add(t));
  }
  return [...terms];
}

// Random int between min and max inclusive
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Random modifiers to diversify search results beyond just genre name
const SEARCH_MODIFIERS = [
  '', '', '', // plain term weighted higher
  'underground', 'obscure', 'classic', 'modern', 'experimental',
  'indie', 'alternative', 'legendary', 'cult', 'epic',
  'rare', 'best', 'essential', 'deep cut', 'live',
  '1970s', '1980s', '1990s', '2000s', '2010s', '2020s',
  'japanese', 'european', 'british', 'american', 'nordic',
  'instrumental', 'vocal', 'acoustic', 'electronic',
];

function randModifier() {
  return SEARCH_MODIFIERS[randInt(0, SEARCH_MODIFIERS.length - 1)];
}

// Search Spotify with a random offset + modifier so results are fresh every call
async function searchTracks(term, token) {
  const offset = randInt(0, 400); // Spotify index goes deep
  const modifier = randModifier();
  const q = modifier ? `${modifier} ${term}` : term;
  try {
    const response = await axios.get('https://api.spotify.com/v1/search', {
      params: { q, type: 'track', limit: 10, offset },
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`  search "${q}" offset=${offset} -> ${response.data.tracks?.items?.length || 0} tracks`);
    return response.data.tracks?.items || [];
  } catch (e) {
    // If offset too high Spotify returns empty — retry with lower offset
    console.log(`  retrying "${term}" with offset=0`);
    const fallback = await axios.get('https://api.spotify.com/v1/search', {
      params: { q: term, type: 'track', limit: 10, offset: randInt(0, 50) },
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return fallback.data.tracks?.items || [];
  }
}

// Get an artist's genres then return opposite search terms
async function getOppositeTermsForArtist(artistName, token) {
  try {
    const search = await axios.get('https://api.spotify.com/v1/search', {
      params: { q: artistName, type: 'artist', limit: 1 },
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const artist = search.data.artists?.items?.[0];
    if (!artist) return ["classical", "folk"];
    const artistGenres = artist.genres || [];
    console.log(`Artist "${artistName}" genres:`, artistGenres);
    // Find opposites for each of their genres
    const terms = new Set();
    artistGenres.forEach(g => {
      const opp = genreOpposites[g.toLowerCase().trim()];
      if (opp) opp.forEach(t => terms.add(t));
    });
    // Fallback if no genre matches found
    if (terms.size === 0) {
      ["classical", "folk", "ambient"].forEach(t => terms.add(t));
    }
    return [...terms];
  } catch (e) {
    console.error(`Artist lookup failed for "${artistName}":`, e.message);
    return ["classical", "folk"];
  }
}

function shuffle(arr) {
  return arr.sort(() => Math.random() - 0.5);
}

app.get('/api/recommendations', async (req, res) => {
  try {
    console.log('CLIENT_ID loaded:', !!client_id, '| CLIENT_SECRET loaded:', !!client_secret);
    const { genres, artists } = req.query;
    const token = await getAccessToken();

    let allTracks = [];

    // --- Genre-based search ---
    if (genres) {
      const inputGenres = genres.split(',').map(g => g.trim());
      const oppositeTerms = getOppositeTerms(inputGenres);
      console.log('Input genres:', inputGenres, '→ opposite terms:', oppositeTerms);
      // Shuffle opposite terms so each call picks different genres
      const searchTerms = shuffle(oppositeTerms).slice(0, 5);
      const results = await Promise.all(searchTerms.map(term => searchTracks(term, token)));
      results.forEach(tracks => allTracks.push(...tracks));
    }

    // --- Artist-based search: find their genres, then search for opposites ---
    if (artists) {
      const artistNames = artists.split(',').map(a => a.trim()).filter(Boolean);
      console.log('Artists:', artistNames);
      for (const name of artistNames.slice(0, 3)) {
        const oppositeTerms = await getOppositeTermsForArtist(name, token);
        console.log(`Opposite terms for "${name}":`, oppositeTerms);
        const results = await Promise.all(shuffle(oppositeTerms).slice(0, 3).map(term => searchTracks(term, token)));
        results.forEach(tracks => allTracks.push(...tracks));
      }
    }

    // Fallback
    if (allTracks.length === 0) {
      const fallback = await searchTracks('ambient', token);
      allTracks = fallback;
    }

    // Deduplicate by track ID
    const seen = new Set();
    allTracks = allTracks.filter(t => {
      if (seen.has(t.id)) return false;
      seen.add(t.id);
      return true;
    });

    const withPreviews = allTracks.filter(t => t.preview_url);
    const withoutPreviews = allTracks.filter(t => !t.preview_url);

    console.log(`Total unique tracks: ${allTracks.length} | With previews: ${withPreviews.length}`);

    // Always return preview tracks first, fill remainder with non-preview
    const result = [
      ...shuffle(withPreviews).slice(0, 10),
      ...shuffle(withoutPreviews)
    ].slice(0, 10);

    res.json(result);

  } catch (error) {
    console.error("Spotify Error:", error.response?.data || error.message);
    res.status(500).json({
      error: "Spotify API communication failed",
      detail: error.response?.data || error.message
    });
  }
});

// ---- Spotify OAuth ----
const REDIRECT_URI = process.env.REDIRECT_URI || 'https://7325fcd7-bb4c-49f2-a2e6-86bd46b0966b-00-1k8sgrrgz9zji.janeway.replit.dev/auth/callback';
const SCOPES = 'user-read-private user-read-email';

// Step 1: redirect user to Spotify login
app.get('/auth/login', (req, res) => {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id,
    scope: SCOPES,
    redirect_uri: REDIRECT_URI,
  });
  res.redirect(`https://accounts.spotify.com/authorize?${params}`);
});

// Step 2: Spotify redirects back here with a code
app.get('/auth/callback', async (req, res) => {
  const { code, error } = req.query;
  if (error || !code) {
    return res.redirect(`/?auth_error=${error || 'no_code'}`);
  }
  try {
    const tokenRes = await axios.post(
      'https://accounts.spotify.com/api/token',
      qs.stringify({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI,
      }),
      {
        headers: {
          'Authorization': 'Basic ' + Buffer.from(client_id + ':' + client_secret).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
    const { access_token } = tokenRes.data;
    // Pass token back to frontend via URL fragment
    res.redirect(`/?access_token=${access_token}`);
  } catch (err) {
    console.error('OAuth token exchange failed:', err.response?.data || err.message);
    res.redirect(`/?auth_error=token_exchange_failed`);
  }
});

// Step 3: Frontend calls this to get user profile
app.get('/auth/me', async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const profile = await axios.get('https://api.spotify.com/v1/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    res.json({
      name: profile.data.display_name,
      email: profile.data.email,
      image: profile.data.images?.[0]?.url || null,
      product: profile.data.product, // 'premium' or 'free'
      id: profile.data.id,
    });
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

app.get('/', (req, res) => res.send("Sonic Mirror Backend is Online!"));
app.listen(5000, '0.0.0.0', () => console.log('Sonic Mirror Backend Live on Port 5000'));
