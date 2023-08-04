import store from "@/store/index.js";

function parseTableConfig(val, operation){
  let tableConfig = {
    selectMode: "multi",
    columns: [],
    sort: { },
    stripe: false,
    operation: operation
  };
  if(val != null && val.columns != null && val.columns.length > 0){
    for(let col of val.columns){
      let column = {};
      if(col.parameters != null){
        column = col.parameters;
      }
      column = Object.assign(column, col);
      tableConfig.columns.push(column);
    }
  }
  return tableConfig;
}

function parsePageConfig(val, operation){
  let tableConfig = parseTableConfig(val, operation);
  tableConfig.refresh = { topics: "meta_object_resource_change" };
  return tableConfig;
}

function isGroupType(type){
  return type == "row" || type == "tab" || type == "tabs" || type == "group" || type == "card";
}

function getMetaForm(template, metaClass, type){

  let meta = null;
  if(template == "resource"){
    meta = store.getters.resourceMeta[metaClass];
  }else{
    meta = store.getters.componentMeta[metaClass];
  }
  if(meta != null){
    let formSetting = meta.settings.form;
    let form = "";
    if(formSetting !=null){
      form = formSetting[type];
    }
    if(form != null && form != ""){
      return form;
    }else if(meta.parent != null && meta.parent != ""){
      return getMetaForm(template, meta.parent, type);
    }
  }
  return null;
}

export default {
  parseTableConfig,
  parsePageConfig,
  isGroupType,
  getMetaForm,
}
