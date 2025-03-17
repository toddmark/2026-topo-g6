function newFilter({column, comparison, params, condition= "AND", type}) {
  if (condition == null) {
    condition = "AND";
  }
  return { column: column, comparison: comparison, params: params, condition: condition, type: type };
}

function andFilter(source, {column, comparison, params, condition= "AND", type}){
  if (condition == null) {
    condition = "AND";
  }
  let target = [newFilter({column, comparison, params, condition, type})]
  return andFilters(source, target);
}

function andFilters(source, target, condition = "AND") {
  let result = [];

  if (source == null || source.length == 0) {
    result = target;
  } else {
    if (target != null && target.length > 0) {
      result = [{ condition: condition, filters: source }, { condition: condition, filters: target }]
    } else {
      result = source;
    }
  }
  if (result == null) {
    result = [];
  }
  return result;
}

function translateColumn(column) {
  let info = {};
  let type = column.type;
  if (column.dataType != null) {
    type = column.dataType;
  }
  if (type == null) {
    console.warn('NO TYPE')
  }
  type = (type + "").toUpperCase();
  switch (type) {
    case 'IP':
      type = 'IP';
    case 'TEMPLATE':
      if(column.options != null) {
        type = "ENUM";
        info.options = column.options;
      } else if(column.enum != null ){
        type = "ENUM";
        info.enum = column.enum;
      } else if(column.dict != null ){
        info.enum = column.dict;
        type = "ENUM";
      } else {
        type = STRING;
      }
      break;
    case 'NUMBER':
    case 'INTEGER':
    case 'LONG':
    case 'FLOAT':
    case 'DOUBLE':
    case 'PERCENT':
      type = 'NUMBER';
      break;
    case 'META':
      type = 'META';
      break;
    case 'TIMESTAMP':
    case 'DATE':
    case 'TIME':
      type = "DATE";
      break;
    case 'ENUM':
      type = "ENUM";
      if(column.options != null) {
        type = "ENUM";
        info.options = column.options;
      } else if(column.enum != null ){
        type = "ENUM";
        info.enum = column.enum;
      } else if(column.dict != null ){
        info.enum = column.dict;
        type = "ENUM";
      } else {
        type = STRING;
      }
      break;
    default:
      type = "STRING";
      break;
  }

  info.type = type;

  return column.$$column = info;
}

export default {
  newFilter,
  andFilter,
  andFilters,
  translateColumn,
}

