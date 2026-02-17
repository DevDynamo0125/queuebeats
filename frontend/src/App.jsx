import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api";

export default function App() {
  const [playlist, setPlaylist] = useState([]);
  const [current, setCurrent] = useState(null);

  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [song, setSong] = useState({
    id: "",
    title: "",
    artist: "",
    url: "",
  });

  const totalArtists = useMemo(() => {
    const set = new Set(
      playlist.map((s) => (s.artist || "Unknown").trim().toLowerCase())
    );
    return playlist.length === 0 ? 0 : set.size;
  }, [playlist]);

  const fetchPlaylist = async () => {
    const res = await api.get("/api/songs");
    setPlaylist(res.data.playlist);
  };

  const fetchCurrent = async () => {
    try {
      const res = await api.get("/api/player/current");
      setCurrent(res.data.current);
    } catch {
      setCurrent(null);
    }
  };

  const refreshAll = async () => {
    await fetchPlaylist();
    await fetchCurrent();
  };

  const addSong = async () => {
    if (!song.id || !song.title) {
      alert("Song ID and Title are required");
      return;
    }

    await api.post("/api/songs/add", song);
    setSong({ id: "", title: "", artist: "", url: "" });
    await fetchPlaylist();
  };

  const stopAudio = () => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    setIsPlaying(false);
  };

  const deleteSong = async (id) => {
    await api.delete(`/api/songs/${id}`);
    await fetchPlaylist();

    // ✅ If deleted song was playing -> stop audio + clear current
    if (current?.id === id) {
      stopAudio();
      setCurrent(null);
    }

    await fetchCurrent();
  };

  // ✅ Play a selected song (frontend current)
  const playNow = (songObj) => {
    setCurrent(songObj);
  };

  // ✅ FINAL FIXED Play Toggle
  const play = async () => {
    // ✅ if no current -> start playback from backend head
    if (!current) {
      await api.post("/api/player/play");
      await fetchCurrent();
      return;
    }

    // ✅ if current exists but no url -> backend play only
    if (!current.url) {
      await api.post("/api/player/play");
      await fetchCurrent();
      return;
    }

    // ✅ toggle audio locally ONLY
    if (!audioRef.current) return;

    if (audioRef.current.paused) {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        alert("Audio cannot play ❌ (URL not supported or blocked)");
      }
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  // ✅ Next: backend pointer moves -> fetchCurrent triggers autoplay
  const next = async () => {
    try {
      await api.post("/api/player/next");
      await fetchCurrent();
    } catch {
      alert("No next song ❌");
    }
  };

  // ✅ Prev: backend pointer moves -> fetchCurrent triggers autoplay
  const prev = async () => {
    try {
      await api.post("/api/player/prev");
      await fetchCurrent();
    } catch {
      alert("No previous song ❌");
    }
  };

  // ✅ When current song CHANGES -> auto load & play (ONLY when id changes)
  useEffect(() => {
    if (!current?.url) return;
    if (!audioRef.current) return;

    audioRef.current.src = current.url;
    audioRef.current.load();

    audioRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [current?.id]);

  useEffect(() => {
    refreshAll();
  }, []);

  return (
    <div style={S.page}>
      <div style={S.bgGlow1} />
      <div style={S.bgGlow2} />
      <div style={S.bgStars} />

      <div style={S.shell}>
        {/* ✅ Sidebar */}
        <aside style={S.sidebar}>
          <div style={S.brand}>
            <div style={S.circleLogoWrap}>
              <img src="/Logo.png" alt="QueueBeats Logo" style={S.circleLogo} />
            </div>

            <div style={S.brandName}>QueueBeats</div>
            <div style={S.brandTag}>Blue • Black Player</div>
          </div>

          <div style={S.nav}>
            <button style={S.navActive}>🎵 Playlist</button>
          </div>
        </aside>

        {/* ✅ Main */}
        <main style={S.main}>
          <div style={S.topbar}>
            <div>
              <h1 style={S.heading}>Your Playlist</h1>
              <p style={S.subheading}>
                {playlist.length} songs • {totalArtists} artists
              </p>
            </div>

            <button style={S.miniBtn} onClick={refreshAll}>
              ⟳ Refresh
            </button>
          </div>

          <div style={S.contentGrid}>
            <div style={S.leftCol}>
              {/* Add Song */}
              <section style={S.card}>
                <div style={S.cardHead}>
                  <h2 style={S.cardTitle}>Add Song</h2>
                </div>

                <div style={S.formGrid}>
                  <input
                    style={S.input}
                    placeholder="Song ID (unique)"
                    value={song.id}
                    onChange={(e) => setSong({ ...song, id: e.target.value })}
                  />
                  <input
                    style={S.input}
                    placeholder="Song Title"
                    value={song.title}
                    onChange={(e) =>
                      setSong({ ...song, title: e.target.value })
                    }
                  />
                  <input
                    style={S.input}
                    placeholder="Artist"
                    value={song.artist}
                    onChange={(e) =>
                      setSong({ ...song, artist: e.target.value })
                    }
                  />
                  <input
                    style={S.input}
                    placeholder="Direct MP3 URL"
                    value={song.url}
                    onChange={(e) => setSong({ ...song, url: e.target.value })}
                  />
                </div>

                <div style={S.addRow}>
                  <button style={S.primaryBtn} onClick={addSong}>
                    + Add to Playlist
                  </button>
                </div>

                <div style={S.tip}>
                  ✅ Test URL:
                  <span style={{ color: "#bfe0ff", marginLeft: 6 }}>
                    https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3
                  </span>
                </div>
              </section>

              {/* Playlist */}
              <section style={S.card}>
                <div style={S.cardHead}>
                  <h2 style={S.cardTitle}>Playlist Songs</h2>
                </div>

                {playlist.length === 0 ? (
                  <div style={S.empty}>No songs yet. Add some 🎧</div>
                ) : (
                  <div style={S.songList}>
                    {playlist.map((s) => (
                      <div
                        key={s.id}
                        onClick={() => playNow(s)}
                        style={{
                          ...S.songCard,
                          cursor: "pointer",
                          outline:
                            current && current.id === s.id
                              ? "1px solid rgba(76,160,255,0.9)"
                              : "1px solid rgba(255,255,255,0.06)",
                        }}
                      >
                        <div style={S.songLeft}>
                          <div style={S.songCover} />
                          <div>
                            <div style={S.songName}>{s.title}</div>
                            <div style={S.songArtist}>
                              {s.artist || "Unknown Artist"}
                            </div>
                          </div>
                        </div>

                        <div style={S.songRight}>
                          <span style={S.songIdPill}>{s.id}</span>

                          <button
                            style={S.playNowBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              playNow(s);
                            }}
                          >
                            ▶ Play Now
                          </button>

                          <button
                            style={S.deleteBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSong(s.id);
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Right Column */}
            <div style={S.rightCol}>
              <section style={S.card}>
                <div style={S.cardHead}>
                  <h2 style={S.cardTitle}>Now Playing</h2>
                  <button style={S.moreBtn}>⋯</button>
                </div>

                <div style={S.nowCard}>
                  <div style={S.nowGlow} />
                  <div style={S.nowTitle}>
                    {current ? current.title : "Nothing Playing"}
                  </div>
                  <div style={S.nowSub}>
                    {current ? current.artist || "Unknown" : "Press Play ▶"}
                  </div>
                </div>
              </section>

              <section style={S.card}>
                <h2 style={S.cardTitle}>Status</h2>

                <div style={S.statusRow}>
                  <div style={S.statusDot} />
                  <div style={S.statusText}>{isPlaying ? "Playing" : "Paused"}</div>
                  <div style={S.statusNum}>{playlist.length}</div>
                </div>

                <div style={S.statusMeta}>
                  <div style={S.metaRow}>
                    <span style={S.metaKey}>Total Songs</span>
                    <span style={S.metaVal}>{playlist.length}</span>
                  </div>
                  <div style={S.metaRow}>
                    <span style={S.metaKey}>Current</span>
                    <span style={S.metaVal}>{current ? current.id : "-"}</span>
                  </div>
                </div>

                <div style={S.smallControls}>
                  <button style={S.smallBtn} onClick={prev}>
                    ◀ Prev
                  </button>
                  <button style={S.smallBtnPrimary} onClick={next}>
                    ▶ Next
                  </button>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>

      {/* ✅ Bottom Player */}
      <div style={S.playerBar}>
        <div style={S.playerLeft}>
          <div style={S.playerCover} />
          <div>
            <div style={S.playerSong}>
              {current ? current.title : "Nothing Playing"}
            </div>
            <div style={S.playerArtist}>
              {current ? current.artist || "Unknown" : "Press Play ▶"}
            </div>
          </div>
        </div>

        <div style={S.playerCenter}>
          <button style={S.playerIconBtn} onClick={prev}>
            ⏮
          </button>

          <button style={S.playerPlayBtn} onClick={play}>
            {isPlaying ? "⏸" : "▶"}
          </button>

          <button style={S.playerIconBtn} onClick={next}>
            ⏭
          </button>
        </div>

        <div style={S.playerRight}>
          <div style={S.runningDot} />
          <div style={S.runningText}>{isPlaying ? "Playing" : "Paused"}</div>
        </div>

        {/* ✅ Audio Element */}
        <audio
          ref={audioRef}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          style={{ display: "none" }}
        />
      </div>
    </div>
  );
}

/* ✅ Styles */
const S = {
  page: {
    width: "100%",
    minHeight: "100vh",
    position: "relative",
    color: "#e5e7eb",
    background: "#050712",
  },

  bgGlow1: {
    position: "absolute",
    inset: 0,
    background:
      "radial-gradient(circle at 35% 10%, rgba(70,160,255,0.45), rgba(0,0,0,0) 45%)",
    pointerEvents: "none",
  },

  bgGlow2: {
    position: "absolute",
    inset: 0,
    background:
      "radial-gradient(circle at 70% 20%, rgba(110,70,255,0.30), rgba(0,0,0,0) 55%)",
    pointerEvents: "none",
  },

  bgStars: {
    position: "absolute",
    inset: 0,
    background:
      "radial-gradient(circle at 20% 60%, rgba(255,255,255,0.05), rgba(0,0,0,0) 35%)",
    pointerEvents: "none",
  },

  shell: {
    position: "relative",
    zIndex: 2,
    display: "grid",
    gridTemplateColumns: "260px 1fr",
    gap: 18,
    padding: 18,
    paddingBottom: 120,
  },

  sidebar: {
    background: "rgba(0,0,0,0.55)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 18,
    padding: 16,
    backdropFilter: "blur(12px)",
    boxShadow: "0 18px 60px rgba(0,0,0,0.45)",
    display: "flex",
    flexDirection: "column",
    gap: 18,
    minHeight: "calc(100vh - 160px)",
  },

  brand: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingTop: 16,
    paddingBottom: 10,
  },

  circleLogoWrap: {
    width: 92,
    height: 92,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(76,160,255,0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 55px rgba(76,160,255,0.7)",
  },

  circleLogo: {
    width: 78,
    height: 78,
    borderRadius: "50%",
    objectFit: "cover",
  },

  brandName: {
    fontSize: 16,
    fontWeight: 900,
    color: "#e5e7eb",
    textAlign: "center",
    letterSpacing: "0.3px",
  },

  brandTag: {
    fontSize: 12,
    fontWeight: 600,
    color: "#94a3b8",
    textAlign: "center",
  },

  nav: { display: "flex", flexDirection: "column", gap: 10 },

  navActive: {
    border: "1px solid rgba(76,160,255,0.55)",
    background: "rgba(76,160,255,0.12)",
    color: "#bfe0ff",
    padding: "12px 12px",
    borderRadius: 14,
    cursor: "pointer",
    textAlign: "left",
    fontWeight: 800,
  },

  main: {
    background: "rgba(0,0,0,0.35)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 18,
    padding: 18,
    backdropFilter: "blur(12px)",
    boxShadow: "0 18px 60px rgba(0,0,0,0.45)",
  },

  topbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  heading: { margin: 0, fontSize: 28, fontWeight: 950 },
  subheading: { marginTop: 6, color: "#94a3b8", fontSize: 13 },

  miniBtn: {
    padding: "10px 12px",
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.05)",
    color: "#e5e7eb",
    cursor: "pointer",
    fontWeight: 900,
  },

  contentGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 320px",
    gap: 16,
  },

  leftCol: { display: "flex", flexDirection: "column", gap: 16 },
  rightCol: { display: "flex", flexDirection: "column", gap: 16 },

  card: {
    background: "rgba(0,0,0,0.45)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 18,
    padding: 16,
    backdropFilter: "blur(14px)",
    boxShadow: "0 18px 60px rgba(0,0,0,0.35)",
  },

  cardHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  cardTitle: { margin: 0, fontSize: 18, fontWeight: 900 },

  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 10,
  },

  input: {
    padding: "12px 12px",
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.05)",
    color: "#e5e7eb",
    outline: "none",
  },

  addRow: { display: "flex", justifyContent: "center", marginTop: 14 },

  primaryBtn: {
    padding: "12px 22px",
    borderRadius: 16,
    border: "none",
    cursor: "pointer",
    fontWeight: 950,
    color: "white",
    background: "linear-gradient(180deg, #4ca0ff, #1b2bff)",
    boxShadow: "0 0 50px rgba(76,160,255,0.35)",
    minWidth: 220,
  },

  tip: { marginTop: 10, fontSize: 12, color: "#94a3b8" },

  empty: { padding: 14, color: "#94a3b8" },

  songList: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    maxHeight: 360,
    overflowY: "auto",
    paddingRight: 6,
  },

  songCard: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 16,
    background: "rgba(255,255,255,0.03)",
  },

  songLeft: { display: "flex", alignItems: "center", gap: 12 },

  songCover: {
    width: 42,
    height: 42,
    borderRadius: 14,
    background: "linear-gradient(180deg, #4ca0ff, rgba(0,0,0,0.2))",
    boxShadow: "0 0 30px rgba(76,160,255,0.25)",
  },

  songName: { fontWeight: 950 },
  songArtist: { fontSize: 12, color: "#94a3b8", marginTop: 2 },

  songRight: { display: "flex", alignItems: "center", gap: 10 },

  songIdPill: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    background: "rgba(76,160,255,0.14)",
    border: "1px solid rgba(76,160,255,0.35)",
    color: "#bfe0ff",
    fontWeight: 900,
  },

  playNowBtn: {
    padding: "8px 12px",
    borderRadius: 14,
    cursor: "pointer",
    border: "1px solid rgba(76,160,255,0.35)",
    background: "rgba(76,160,255,0.14)",
    color: "#bfe0ff",
    fontWeight: 900,
  },

  deleteBtn: {
    padding: "8px 12px",
    borderRadius: 14,
    cursor: "pointer",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.04)",
    color: "#e5e7eb",
    fontWeight: 900,
  },

  moreBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.04)",
    color: "#e5e7eb",
    cursor: "pointer",
    fontSize: 20,
  },

  nowCard: {
    position: "relative",
    borderRadius: 18,
    padding: 22,
    height: 180,
    overflow: "hidden",
    background:
      "linear-gradient(135deg, rgba(76,160,255,0.25), rgba(0,0,0,0.20))",
    border: "1px solid rgba(255,255,255,0.10)",
  },

  nowGlow: {
    position: "absolute",
    inset: -40,
    background:
      "radial-gradient(circle at 70% 40%, rgba(76,160,255,0.55), rgba(0,0,0,0) 55%)",
    filter: "blur(8px)",
    pointerEvents: "none",
  },

  nowTitle: {
    position: "relative",
    zIndex: 2,
    fontSize: 22,
    fontWeight: 950,
    marginTop: 50,
  },

  nowSub: {
    position: "relative",
    zIndex: 2,
    marginTop: 8,
    color: "#cbd5e1",
    fontSize: 13,
  },

  statusRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    padding: "12px 12px",
    borderRadius: 14,
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
  },

  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    background: "#4ca0ff",
    boxShadow: "0 0 18px rgba(76,160,255,0.8)",
  },

  statusText: { fontWeight: 900 },
  statusNum: { color: "#94a3b8", fontWeight: 900 },

  statusMeta: { marginTop: 10 },

  metaRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 4px",
    color: "#94a3b8",
    fontSize: 13,
  },

  metaKey: { opacity: 0.85 },
  metaVal: { fontWeight: 900, color: "#e5e7eb" },

  smallControls: { display: "flex", gap: 10, marginTop: 12 },

  smallBtn: {
    flex: 1,
    padding: "10px 10px",
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.04)",
    color: "#e5e7eb",
    cursor: "pointer",
    fontWeight: 900,
  },

  smallBtnPrimary: {
    flex: 1,
    padding: "10px 10px",
    borderRadius: 14,
    border: "1px solid rgba(76,160,255,0.35)",
    background: "linear-gradient(180deg, #4ca0ff, #1b2bff)",
    color: "white",
    cursor: "pointer",
    fontWeight: 950,
  },

  playerBar: {
    position: "fixed",
    left: 18,
    right: 18,
    bottom: 18,
    height: 86,
    borderRadius: 20,
    background: "rgba(0,0,0,0.55)",
    border: "1px solid rgba(76,160,255,0.18)",
    boxShadow: "0 18px 70px rgba(0,0,0,0.65)",
    backdropFilter: "blur(16px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 16px",
  },

  playerLeft: { display: "flex", alignItems: "center", gap: 12 },

  playerCover: {
    width: 52,
    height: 52,
    borderRadius: 16,
    background:
      "linear-gradient(180deg, rgba(76,160,255,0.55), rgba(0,0,0,0.20))",
    boxShadow: "0 0 45px rgba(76,160,255,0.35)",
  },

  playerSong: { fontWeight: 950 },
  playerArtist: { fontSize: 12, color: "#94a3b8", marginTop: 2 },

  playerCenter: { display: "flex", alignItems: "center", gap: 12 },

  playerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.04)",
    color: "#e5e7eb",
    cursor: "pointer",
    fontWeight: 900,
    fontSize: 16,
  },

  playerPlayBtn: {
    width: 58,
    height: 58,
    borderRadius: 999,
    border: "none",
    background: "linear-gradient(180deg, #4ca0ff, #1b2bff)",
    boxShadow: "0 0 60px rgba(76,160,255,0.45)",
    color: "white",
    cursor: "pointer",
    fontWeight: 950,
    fontSize: 16,
  },

  playerRight: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    minWidth: 140,
    justifyContent: "flex-end",
    color: "#94a3b8",
    fontWeight: 800,
    fontSize: 13,
  },

  runningDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    background: "#4ca0ff",
    boxShadow: "0 0 16px rgba(76,160,255,0.8)",
  },

  runningText: {},
};
