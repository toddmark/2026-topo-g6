function newFilter(column, comparison, params, condition) {
  if (condition == null) {
    condition = "AND";
  }
  return { column: column, comparison: comparison, params: params, condition: condition };
}

function andFilter(source, column, comparison, params){
  let target = [newFilter(column, comparison, params)]
  return andFilters(target, source);
}

function andFilters(source, target) {
  let result = [];

  if (source == null || source.length == 0) {
    result = target;
  } else {
    if (target != null && target.length > 0) {
      result = [{ condition: "AND", filters: source }, { condition: "AND", filters: target }]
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
    throw new Error('NO TYPE')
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
    case 'NUMBER':
    case 'INTEGER':
    case 'LONG':
    case 'FLOAT':
    case 'DOUBLE':
      type = 'NUMBER';
    case 'META':
      type = 'META';
    case 'TIMESTAMP':
    case 'DATE':
    case 'TIME':
      type = "DATE";
    case 'ENUM':
      type = "ENUM";
    default:
      type = "STRING";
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

