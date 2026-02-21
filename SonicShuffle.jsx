import React, { useState } from 'react';
import { Play, Music2, Sparkles, Loader2, AlertTriangle } from 'lucide-react';

const FontLoader = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800;900&family=DM+Sans:ital,wght@0,300;0,400;1,300&display=swap');

    * { box-sizing: border-box; }
    body { margin: 0; background: #050510; }

    .sonic-root {
      min-height: 100vh;
      background: #050510;
      color: #e8e0ff;
      font-family: 'DM Sans', sans-serif;
      position: relative;
      overflow-x: hidden;
    }

    .bg-orb {
      position: fixed;
      border-radius: 50%;
      filter: blur(120px);
      opacity: 0.18;
      pointer-events: none;
      animation: drift 20s ease-in-out infinite alternate;
    }
    .bg-orb-1 { width: 600px; height: 600px; background: #7c3aed; top: -200px; left: -150px; animation-delay: 0s; }
    .bg-orb-2 { width: 500px; height: 500px; background: #06b6d4; top: 30%; right: -200px; animation-delay: -7s; }
    .bg-orb-3 { width: 400px; height: 400px; background: #ec4899; bottom: -100px; left: 20%; animation-delay: -14s; }

    @keyframes drift {
      0%   { transform: translate(0, 0) scale(1); }
      50%  { transform: translate(40px, -60px) scale(1.1); }
      100% { transform: translate(-30px, 40px) scale(0.95); }
    }

    .grain {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 1;
      opacity: 0.035;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
      background-size: 200px 200px;
    }

    .content {
      position: relative;
      z-index: 2;
      max-width: 860px;
      margin: 0 auto;
      padding: 3rem 1.5rem 5rem;
    }

    .header { text-align: center; margin-bottom: 3.5rem; }

    .logo-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(124, 58, 237, 0.15);
      border: 1px solid rgba(124, 58, 237, 0.4);
      border-radius: 100px;
      padding: 5px 14px;
      font-size: 11px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: #a78bfa;
      margin-bottom: 1.2rem;
    }

    h1 {
      font-family: 'Syne', sans-serif;
      font-size: clamp(3.5rem, 10vw, 6.5rem);
      font-weight: 900;
      line-height: 0.95;
      margin: 0 0 1rem;
      letter-spacing: -0.03em;
      background: linear-gradient(135deg, #c4b5fd 0%, #67e8f9 40%, #f9a8d4 80%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: shimmer 8s ease-in-out infinite;
      background-size: 200% 200%;
    }

    @keyframes shimmer {
      0%, 100% { background-position: 0% 50%; }
      50%       { background-position: 100% 50%; }
    }

    .tagline {
      color: #6b7280;
      font-size: 0.85rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      font-weight: 300;
    }

    .card {
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 24px;
      padding: 1.75rem;
      margin-bottom: 1.25rem;
      backdrop-filter: blur(12px);
      transition: border-color 0.3s;
    }
    .card:hover { border-color: rgba(167, 139, 250, 0.25); }

    .section-label {
      font-size: 10px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #6b7280;
      margin: 0 0 0.75rem;
      font-weight: 400;
    }

    .input-field {
      width: 100%;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 14px;
      padding: 14px 18px;
      color: #e8e0ff;
      font-family: 'DM Sans', sans-serif;
      font-size: 0.95rem;
      outline: none;
      transition: all 0.25s;
      margin-bottom: 0.85rem;
    }
    .input-field::placeholder { color: #374151; }
    .input-field:focus {
      border-color: rgba(167, 139, 250, 0.6);
      background: rgba(167, 139, 250, 0.07);
      box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.1);
    }

    .chips-row {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
    }

    .chip {
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 100px;
      padding: 5px 13px;
      font-size: 12px;
      color: #6b7280;
      cursor: pointer;
      transition: all 0.2s;
      font-family: 'DM Sans', sans-serif;
      user-select: none;
    }
    .chip:hover {
      background: rgba(167, 139, 250, 0.15);
      border-color: rgba(167, 139, 250, 0.5);
      color: #c4b5fd;
      transform: translateY(-1px);
    }
    .chip.active {
      background: rgba(167, 139, 250, 0.2);
      border-color: rgba(167, 139, 250, 0.7);
      color: #c4b5fd;
    }

    .generate-btn {
      width: 100%;
      background: linear-gradient(135deg, #7c3aed, #0891b2);
      border: none;
      border-radius: 14px;
      padding: 16px;
      color: white;
      font-family: 'Syne', sans-serif;
      font-size: 0.9rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      cursor: pointer;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      position: relative;
      overflow: hidden;
    }
    .generate-btn::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, #9333ea, #06b6d4, #ec4899);
      opacity: 0;
      transition: opacity 0.3s;
    }
    .generate-btn:hover::before { opacity: 1; }
    .generate-btn > * { position: relative; z-index: 1; }
    .generate-btn:disabled { opacity: 0.35; cursor: not-allowed; }
    .generate-btn:disabled::before { opacity: 0 !important; }
    .generate-btn:not(:disabled):hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(124, 58, 237, 0.45); }

    @keyframes spin { to { transform: rotate(360deg); } }
    .spin { animation: spin 1s linear infinite; }

    .error-box {
      background: rgba(239, 68, 68, 0.07);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: 14px;
      padding: 1rem 1.25rem;
      margin-top: 1.5rem;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      color: #fca5a5;
      font-size: 0.88rem;
    }
    .error-details {
      font-size: 0.78rem;
      color: #9ca3af;
      margin-top: 6px;
      line-height: 1.6;
    }
    .error-code { color: #f9a8d4; font-family: monospace; }

    .results-section { margin-top: 2.5rem; }

    .tracks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 10px;
      margin-top: 1rem;
    }

    .track-card {
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.07);
      border-radius: 18px;
      padding: 14px;
      display: flex;
      align-items: center;
      gap: 14px;
      transition: all 0.25s;
    }
    .track-card:hover {
      border-color: rgba(167, 139, 250, 0.35);
      background: rgba(167, 139, 250, 0.05);
      transform: translateY(-2px);
    }

    .album-art {
      width: 56px;
      height: 56px;
      border-radius: 10px;
      object-fit: cover;
      flex-shrink: 0;
      background: #1a1a2e;
    }

    .track-info { flex: 1; min-width: 0; }
    .track-name {
      font-family: 'Syne', sans-serif;
      font-weight: 700;
      font-size: 0.88rem;
      color: #e8e0ff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-bottom: 3px;
    }
    .track-artist {
      font-size: 0.76rem;
      color: #4b5563;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .play-btn {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #a78bfa;
      text-decoration: none;
      transition: all 0.2s;
      flex-shrink: 0;
    }
    .play-btn:hover {
      background: linear-gradient(135deg, #7c3aed, #0891b2);
      border-color: transparent;
      color: white;
      transform: scale(1.1);
    }

    .empty-state {
      text-align: center;
      padding: 5rem 2rem;
      border: 1px dashed rgba(255,255,255,0.07);
      border-radius: 24px;
      margin-top: 2rem;
    }
    .empty-icon {
      width: 64px;
      height: 64px;
      margin: 0 auto 1.25rem;
      background: rgba(124, 58, 237, 0.1);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #4c1d95;
    }
    .empty-state h3 {
      font-family: 'Syne', sans-serif;
      font-weight: 700;
      font-size: 1rem;
      color: #374151;
      margin: 0 0 0.4rem;
    }
    .empty-state p { color: #374151; font-size: 0.82rem; margin: 0; }

    @media (max-width: 600px) {
      .tracks-grid { grid-template-columns: 1fr; }
    }
  `}</style>
);

const GENRE_SUGGESTIONS = ['Pop','EDM','Hip-Hop','Jazz','Metal','Classical','R&B','Indie','Lo-fi','Reggae','Punk','Soul'];
const ARTIST_SUGGESTIONS = ['Drake','Radiohead','Beyoncé','The Weeknd','Kendrick Lamar','Taylor Swift','Tame Impala','Frank Ocean'];

const toggleChip = (value, getter, setter) => {
  const current = getter.split(',').map(s => s.trim()).filter(Boolean);
  const idx = current.findIndex(v => v.toLowerCase() === value.toLowerCase());
  if (idx > -1) current.splice(idx, 1);
  else current.push(value);
  setter(current.join(', '));
};

const isActive = (value, getter) =>
  getter.split(',').map(s => s.trim().toLowerCase()).includes(value.toLowerCase());

const SonicShuffle = () => {
  const [genres, setGenres] = useState('');
  const [artists, setArtists] = useState('');
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const BACKEND_URL = "https://7325fcd7-bb4c-49f2-a2e6-86bd46b0966b-00-1k8sgrrgz9zji.janeway.replit.dev";

  const findAntithesis = async () => {
    if (!genres.trim() && !artists.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (genres.trim()) params.append('genres', genres.trim());
      if (artists.trim()) params.append('artists', artists.trim());

      const response = await fetch(`${BACKEND_URL}/api/recommendations?${params}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setTracks(data);
    } catch (err) {
      const isCors = err.message.includes('Failed to fetch') || err.message.includes('NetworkError');
      setError(isCors ? 'cors' : err.message);
    } finally {
      setLoading(false);
    }
  };

  const canGenerate = (genres.trim() || artists.trim()) && !loading;

  return (
    <>
      <FontLoader />
      <div className="sonic-root">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
        <div className="grain" />

        <div className="content">
          <header className="header">
            <div className="logo-badge">
              <Sparkles size={10} />
              AI-Powered Music Discovery
            </div>
            <h1>SONIC<br />SHUFFLE</h1>
            <p className="tagline">Find the music you didn't know you hated to love</p>
          </header>

          {/* Genres */}
          <div className="card">
            <p className="section-label">Genres</p>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Pop, EDM, Hip-Hop"
              value={genres}
              onChange={e => setGenres(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && findAntithesis()}
            />
            <div className="chips-row">
              {GENRE_SUGGESTIONS.map(g => (
                <span key={g} className={`chip ${isActive(g, genres) ? 'active' : ''}`}
                  onClick={() => toggleChip(g, genres, setGenres)}>{g}</span>
              ))}
            </div>
          </div>

          {/* Artists */}
          <div className="card">
            <p className="section-label">Artists</p>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Drake, Billie Eilish, Radiohead"
              value={artists}
              onChange={e => setArtists(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && findAntithesis()}
            />
            <div className="chips-row">
              {ARTIST_SUGGESTIONS.map(a => (
                <span key={a} className={`chip ${isActive(a, artists) ? 'active' : ''}`}
                  onClick={() => toggleChip(a, artists, setArtists)}>{a}</span>
              ))}
            </div>
          </div>

          {/* Button */}
          <button className="generate-btn" onClick={findAntithesis} disabled={!canGenerate}>
            {loading
              ? <><Loader2 size={18} className="spin" /><span>Generating...</span></>
              : <><Sparkles size={18} /><span>GENERATE ANTITHESIS</span></>
            }
          </button>

          {/* Error */}
          {error && (
            <div className="error-box">
              <AlertTriangle size={18} style={{flexShrink:0, marginTop:2}} />
              <div>
                <div>
                  {error === 'cors'
                    ? 'Replit is running but your browser is being blocked by CORS.'
                    : `Request failed: ${error}`}
                </div>
                <div className="error-details">
                  {error === 'cors' ? <>
                    Your backend needs to send <span className="error-code">Access-Control-Allow-Origin: *</span> headers.<br />
                    <strong style={{color:'#d1d5db'}}>Express:</strong> <span className="error-code">npm install cors</span> → <span className="error-code">app.use(require('cors')())</span><br />
                    <strong style={{color:'#d1d5db'}}>Flask:</strong> <span className="error-code">pip install flask-cors</span> → <span className="error-code">CORS(app)</span>
                  </> : 'Check that your Replit server is running and /api/recommendations is responding.'}
                </div>
              </div>
            </div>
          )}

          {/* Results */}
          {tracks.length > 0 && (
            <div className="results-section">
              <p className="section-label">{tracks.length} tracks — your musical antithesis</p>
              <div className="tracks-grid">
                {tracks.map((track, i) => (
                  <div key={i} className="track-card">
                    <img src={track.album?.images?.[0]?.url || ''} className="album-art" alt=""
                      onError={e => { e.target.style.visibility = 'hidden'; }} />
                    <div className="track-info">
                      <div className="track-name">{track.name}</div>
                      <div className="track-artist">{track.artists?.[0]?.name}</div>
                    </div>
                    {track.preview_url && (
                      <a href={track.preview_url} target="_blank" rel="noreferrer" className="play-btn">
                        <Play size={15} fill="currentColor" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty */}
          {!loading && tracks.length === 0 && !error && (
            <div className="empty-state">
              <div className="empty-icon"><Music2 size={28} /></div>
              <h3>Your antithesis awaits</h3>
              <p>Select genres or artists above and hit generate</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default SonicShuffle;
