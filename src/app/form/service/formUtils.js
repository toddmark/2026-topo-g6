import meta from "@/utils/meta.js";

function parseTableConfig(val, operation){
  let tableConfig = {
    selectMode: "multi",
    columns: [],
    sort: { },
    operation: operation,
    pageNum: 1,
    total: 0,
    sort: { column: "updatedTime", order: "desc" },
  };
  if(val != null){
    tableConfig.columns = buildColumns(val.columns);
  }
  if(tableConfig.columns.length == 0){
    tableConfig.columns.push({name:"id", label: "ID"})
  }
  return tableConfig;
}

function buildColumns(raw){
  let columns = [];
  if(raw != null && raw.length > 0){
    for(let col of raw){
      let column = {};
      if(col.parameters != null){
        column = JSON.parse(JSON.stringify(col.parameters));
      }
      column = Object.assign(column, col);
      if(column.router != null && column.router.params != null){
        try{
          column.router.params = JSON.parse(column.router.params);
        }catch(ex){
          console.log(ex);
        }
      }
      columns.push(column);
    }
  }
  return columns
}

function isGroupType(type){
  return type == "row" || type == "tab" || type == "tabs" || type == "group" || type == "card";
}


function getMetaForm(name, template, type){
  let metaClass = meta.getMetaClass(name, template);
  if(metaClass != null){
    let formSetting = metaClass.settings.form;
    let form = "";
    if(formSetting !=null){
      form = formSetting[type];
    }
    if(form != null && form != ""){
      return form;
    }else if(metaClass.parent != null && metaClass.parent != ""){
      return getMetaForm(metaClass.parent, template, type);
    }
  }
  return null;
}

export default {
  parseTableConfig,
  isGroupType,
  getMetaForm,
  buildColumns,
}
