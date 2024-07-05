export default class IndexedDB {

  constructor() {
    this.db = null;

    const request = indexedDB.open('hite', 1);
    request.onupgradeneeded = (event) => {
      console.log("🚀 ~ initIndexedDB ~ successfully:", event)
      this.db = event.target.result;
      // 在这里创建或修改对象存储
      this.db.createObjectStore("log", { keyPath: "id", autoIncrement: true });
    };

    request.onerror = (event) => {
      console.error("Database error: " + event.target.errorCode);
    };

    request.onsuccess = (event) => {
      console.log("Database opened successfully");
      this.db = event.target.result;
      // 在这里可以进行后续操作，如创建对象存储等
    }
  }

  add(msg) {
    const track = JSON.parse(window.localStorage.getItem('openLog'));
    if (!track) {
      return;
    }

    if (!(track instanceof Array)) {
      return;
    }

    if(msg.type === 'update node') {
      console.log('track', track)
      if (!track.includes(msg.resourceId)) {
        return;
      }
    }

    const tx = this.db.transaction(["log"], "readwrite");
    const store = tx.objectStore("log");

    if (typeof msg === 'object') {
      msg = { ...msg, date: new Date().toLocaleString() };
    } else {
      msg = { log: msg, date: new Date().toLocaleString() }
    }

    const request = store.add(msg);


    request.onsuccess = function (event) {
      console.log("Log added successfully");
    };

    request.onerror = function (event) {
      console.error("Error adding log: " + event.target.errorCode);
    };
  }
}
