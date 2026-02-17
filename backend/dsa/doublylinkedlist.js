const SongNode = require("./songnode");

class DoublyLinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.current = null;
    this.size = 0;
  }

  // ✅ Add song at end
  addLast(song) {
    const newNode = new SongNode(song);

    if (!this.head) {
      this.head = newNode;
      this.tail = newNode;
      this.current = newNode; // by default first song is current
      this.size++;
      return;
    }

    this.tail.next = newNode;
    newNode.prev = this.tail;
    this.tail = newNode;
    this.size++;
  }

  // ✅ Set current song to head
  setCurrentToHead() {
    this.current = this.head;
  }

  // ✅ Move to next song
  playNext() {
    if (!this.current) return null;
    if (!this.current.next) return null; // already at last song

    this.current = this.current.next;
    return this.current.data;
  }

  // ✅ Move to previous song
  playPrev() {
    if (!this.current) return null;
    if (!this.current.prev) return null; // already at first song

    this.current = this.current.prev;
    return this.current.data;
  }

  // ✅ Remove by songId
  removeById(songId) {
    if (!this.head) return false;

    let temp = this.head;

    while (temp) {
      if (temp.data.id === songId) {
        // if removing head
        if (temp === this.head) {
          this.head = temp.next;
          if (this.head) this.head.prev = null;
        }

        // if removing tail
        if (temp === this.tail) {
          this.tail = temp.prev;
          if (this.tail) this.tail.next = null;
        }

        // removing middle node
        if (temp.prev) temp.prev.next = temp.next;
        if (temp.next) temp.next.prev = temp.prev;

        // if current is removed
        if (temp === this.current) {
          this.current = this.head; // set to head after removal
        }

        this.size--;
        return true;
      }

      temp = temp.next;
    }

    return false;
  }

  // ⭐ Play Next Insert: insert a song right after current
  playNextInsert(song) {
    const newNode = new SongNode(song);

    if (!this.current) {
      // if playlist empty
      this.head = newNode;
      this.tail = newNode;
      this.current = newNode;
      this.size++;
      return;
    }

    // if current is tail, just add at end
    if (this.current === this.tail) {
      this.addLast(song);
      return;
    }

    // insert between current and current.next
    const nextNode = this.current.next;

    this.current.next = newNode;
    newNode.prev = this.current;

    newNode.next = nextNode;
    nextNode.prev = newNode;

    this.size++;
  }

  // ✅ Convert playlist to array (for frontend response)
  toArray() {
    const songs = [];
    let temp = this.head;

    while (temp) {
      songs.push(temp.data);
      temp = temp.next;
    }

    return songs;
  }
}

module.exports = DoublyLinkedList;
