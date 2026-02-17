const express = require("express");
const cors = require("cors");

const DoublyLinkedList = require("./dsa/doublylinkedlist");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ In-memory playlist (DSA running engine)
const playlist = new DoublyLinkedList();

// ✅ health check
app.get("/", (req, res) => {
  res.json({ message: "QueueBeats backend is running 🚀" });
});
app.post("/api/songs/add", (req, res) => {
  const song = req.body;

  if (!song?.id || !song?.title) {
    return res.status(400).json({ error: "id and title are required" });
  }

  playlist.addLast(song);
  res.json({
    message: "Song added ✅",
    totalSongs: playlist.size,
    playlist: playlist.toArray(),
  });
});

app.get("/api/songs", (req, res) => {
  res.json({
    totalSongs: playlist.size,
    playlist: playlist.toArray(),
  });
});
app.post("/api/player/play", (req, res) => {
  if (playlist.size === 0) {
    return res.status(400).json({ error: "Playlist is empty ❌" });
  }

  playlist.setCurrentToHead();

  res.json({
    message: "Playback started ✅",
    current: playlist.current.data,
  });
});
app.get("/api/player/current", (req, res) => {
  if (!playlist.current) {
    return res.status(400).json({ error: "No song is currently playing ❌" });
  }

  res.json({
    current: playlist.current.data,
  });
});
app.post("/api/player/next", (req, res) => {
  const nextSong = playlist.playNext();

  if (!nextSong) {
    return res.status(400).json({
      error: "No next song ❌ (Already at last song or playlist not started)",
    });
  }

  res.json({
    message: "Moved to next ✅",
    current: nextSong,
  });
});
app.post("/api/player/prev", (req, res) => {
  const prevSong = playlist.playPrev();

  if (!prevSong) {
    return res.status(400).json({
      error: "No previous song ❌ (Already at first song or playlist not started)",
    });
  }

  res.json({
    message: "Moved to previous ✅",
    current: prevSong,
  });
});
app.post("/api/player/play-next", (req, res) => {
  const song = req.body;

  if (!song?.id || !song?.title) {
    return res.status(400).json({ error: "id and title are required" });
  }

  playlist.playNextInsert(song);

  res.json({
    message: "Song inserted as Play Next ✅",
    current: playlist.current ? playlist.current.data : null,
    playlist: playlist.toArray(),
  });
});
app.delete("/api/songs/:id", (req, res) => {
  const songId = req.params.id;

  const removed = playlist.removeById(songId);

  if (!removed) {
    return res.status(404).json({ error: "Song not found ❌" });
  }

  res.json({
    message: "Song removed ✅",
    totalSongs: playlist.size,
    playlist: playlist.toArray(),
  });
});





// ✅ Start server
const PORT = 5050;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
