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

export default {
  parseTableConfig,
  parsePageConfig,
  isGroupType
}
