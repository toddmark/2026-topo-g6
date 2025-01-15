import store from "@/store/index.js";

function getMetaClass(name, template) {
  let metaClass;
  if(template == "ASSET" || template == "asset"){
    metaClass = store.getters.assetMeta[name];
  }else if(template == "COMPONENT" || template == "component"){
    metaClass = store.getters.componentMeta[name];
  }else{
    metaClass = store.getters.resourceMeta[name];
  }
  return metaClass;
}

function findByLabel({ meta, label }) {
  const metaKeys = Object.keys(meta);
  const metaKey = metaKeys.find((key) => {
    const metaObj = meta[key];
    return metaObj.label === label;
  });

  return metaKey ? meta[metaKey] : null;
}

function getMetaClassByLabel({ label, template }) {
  let metaClass;
  if (template == "ASSET" || template == "asset") {
    metaClass = findByLabel({ meta: store.getters.assetMeta, label });
  } else if (template == "COMPONENT" || template == "component") {
    metaClass = findByLabel({ meta: store.getters.componentMeta, label });
  } else {
    metaClass = findByLabel({ meta: store.getters.resourceMeta, label });
  }
  return metaClass;
}

function is(name, target, template) {
  if(name == target){
    return true;
  }
  let meta = getMetaClass(target, template);
  if(meta == null){
    // !不应该 throw 会阻断脚本
    console.error("找不到类型:" + target)
    return false;
  }else{
    return has(meta.children, name);
  }
}

function has(array, name){
  if(array != null && array.length > 0){
    for(let o of array){
      if(o.name == name){
        return true;
      }else{
        let res = has(o.children, name);
        if(res){
          return true;
        }
      }
    }
  }
  return false;
}

function getBloods(name, template, arr) {
  if(arr == null){
    arr = [];
  }

  if(name != null && name != ""){
    arr.push(name);
    let meta = getMetaClass(name, template);
    if(!meta) {
      return arr;
    }
    arr = getBloods(meta.parent, template, arr);
  }
  return arr;
}


function getMMIcon(manufacturer, model) {
  if(manufacturer != null && manufacturer != "" && model != null && model != ""){
    let mm = store.getters.mmInfo[manufacturer +  "(-*-)"  + model];
    if(mm != null){
      return mm.icon;
    }
  }
  return null;
}

export default {
  getMetaClass,
  getMetaClassByLabel,
  is,
  getBloods,
  getMMIcon,
}
