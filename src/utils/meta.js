import store from "@/store/index.js";

function getMetaClass(name, template) {
  let metaClass;
  if(template == "COMPONENT"){
    metaClass = store.getters.resourceMeta[name];
  }else{
    metaClass = store.getters.componentMeta[name];
  }
  return metaClass;
}

export default {
  getMetaClass
}

