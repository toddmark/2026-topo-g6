import CryptoJS from "crypto-js";

function encrypt(word) {
  let key = CryptoJS.enc.Utf8.parse("9632581476523087");
  let iv = CryptoJS.enc.Utf8.parse("1029384625364758");
  let srcs = CryptoJS.enc.Utf8.parse(word);

  let encrypted = CryptoJS.AES.encrypt(srcs, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });
  return encrypted.toString();
}

function decrypt(word) {

  var key = CryptoJS.enc.Utf8.parse("9632581476523087");
  let iv = CryptoJS.enc.Utf8.parse("1029384625364758");

  var decrypt = CryptoJS.AES.decrypt(word, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });
  return decrypt.toString(CryptoJS.enc.Utf8);
}

function clone(Obj) {
  let buf; // the cloned object
  if (Obj instanceof Array) {
    buf = []; // create an empty array
    var i = Obj.length;
    while (i --) {
      buf[i] = clone(Obj[i]); // recursively clone the elements
    }
    return buf;
  } else if (Obj instanceof Object) {
    buf = {}; // create an empty object
    for (const k in Obj) {
      if (Obj.hasOwnProperty(k)) { // filter out another array's index
        buf[k] = clone(Obj[k]); // recursively clone the value
      }
    }
    return buf;
  } else {
    return Obj;
  }
}

export default {
  encrypt,
  decrypt,
  clone
};
