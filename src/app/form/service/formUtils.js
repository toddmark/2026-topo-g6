function parseTableConfig(val, rowAction){
  let tableConfig = {
    selectMode: "multi",
    columns: [],
    sort: { },
    stripe: false,
    operation: {
      actions: [
        { name: "edit", label: "编辑", icon: "account-edit", isPermission: 'false', act: rowAction }, 
        { name: "delete", label: "删除", icon: "account-del", isPermission: 'false', act: rowAction}]
    },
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

function parsePageConfig(val, rowAction){
  let tableConfig = parseTableConfig(val, rowAction);
  tableConfig.refresh = { topics: "meta_object_resource_change" };
  return tableConfig;
}

function isGroupType(type){
  return type == "row" || type == "tab" || type == "tabs" || type == "group" || type == "card";
}

export default {
  parseTableConfig,
  parsePageConfig,
  isGroupType
}
