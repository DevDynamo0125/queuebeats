const DoublyLinkedList = require("../dsa/doublylinkedlist");

const playlist = new DoublyLinkedList();

playlist.addLast({ id: "1", title: "A", artist: "X", url: "a.mp3" });
playlist.addLast({ id: "2", title: "B", artist: "Y", url: "b.mp3" });
playlist.addLast({ id: "3", title: "C", artist: "Z", url: "c.mp3" });

console.log("Playlist:", playlist.toArray());

playlist.setCurrentToHead();
console.log("Current:", playlist.current.data);

playlist.playNextInsert({ id: "99", title: "PLAY NEXT SONG", artist: "P", url: "p.mp3" });

console.log("After PlayNextInsert:", playlist.toArray());

playlist.playNext();
console.log("Now Playing:", playlist.current.data);

playlist.removeById("2");
console.log("After removing B:", playlist.toArray());
