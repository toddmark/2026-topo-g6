function parseTableConfig(val){
  let tableConfig = {
    selectMode: "multi",
    columns: [],
    sort: { },
    stripe: false,
    operation: {
      actions: []
    },
  };
  if(val != null && val.columns != null && val.columns.length > 0){
    for(let col of val.columns){
      let column = {};
      if(col.parameters != null){
        column = col.parameters;
      }
      column = Object.assign(column, col)
      tableConfig.columns.push(column);
    }
  }
  return tableConfig;
}

function isGroupType(type){
  return type == "row" || type == "tab" || type == "tabs" || type == "group" || type == "card"
}

export default {  
  parseTableConfig,
  isGroupType
}
