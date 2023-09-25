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

export default {
  getMetaClass
}

