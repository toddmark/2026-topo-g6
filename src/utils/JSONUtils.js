function safeStringify(obj) {
  let str = JSON.stringify(obj);
  str = clear(str);
  // console.log(str);
  return str;
}

function safeParse(str) {
  str = clear(str);
  // console.log(str);
  let obj = JSON.parse(str);
  return obj;
}

function clear(str){
  
  str = str.replace(/\\/g, " ");
  str = str.replace(/\n/g, " ");
  str = str.replace(/\r/g, " ");
  str = str.replace(/\t/g, " ");
  // str = str.replace(/("")+/g, "\"\"");
  str = str.replace(/\'/g, " ");
  // str = str.replace(/ /g, " ");
  str = str.replace(/</g, " ");
  str = str.replace(/>/g, " ");
  return str;
}



export default {
  safeStringify,
  safeParse,
  clear,
};
