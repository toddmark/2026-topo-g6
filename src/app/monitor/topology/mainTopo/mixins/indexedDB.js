export default {
  created() {
    this.initIndexedDB();
  },
  methods: {
    initIndexedDB() {
      const request = indexedDB.open('hite', 1);

      request.onerror = function (event) {
        console.error("Database error: " + event.target.errorCode);
      };

      request.onsuccess = function (event) {
        console.log("Database opened successfully");
        db = event.target.result;

        // 在这里可以进行后续操作，如创建对象存储等
      };

      request.onupgradeneeded = function (event) {
        const db = event.target.result;
        console.log("🚀 ~ initIndexedDB ~ db:", db.transaction)
        // 在这里创建或修改对象存储
        db.createObjectStore("books", { keyPath: "id", autoIncrement: true });

        const tx = db.transaction(["books"], "readwrite");
        const store = tx.objectStore("books");

        const book = { title: "Quicksilver", author: "Neal Stephenson", year: 1995 };
        const request = store.add(book);

        request.onsuccess = function (event) {
          console.log("Book added successfully");
        };

        request.onerror = function (event) {
          console.error("Error adding book: " + event.target.errorCode);
        };

      };

    },
    handler() {

    },
  },
};
