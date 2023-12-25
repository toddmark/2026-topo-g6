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

function parseColumnType(column) {
  let type = column.type;
  if (column.dataType != null) {
    type = column.dataType;
  }
  if (type == null) {
    return null;
  }
  type = (type + "").toUpperCase();
  switch (type) {
    case 'IP':
      return 'IP';
    case 'NUMBER':
    case 'INTEGER':
    case 'LONG':
    case 'FLOAT':
    case 'DOUBLE':
      return 'NUMBER';
    case 'META':
      return 'META';
    case 'TIMESTAMP':
    case 'DATE':
    case 'TIME':
      return "DATE";
    case 'ENUM':
      return "ENUM";
    default:
      return null;
  }
}

export default {
  newFilter,
  andFilter,
  andFilters,
  parseColumnType,
}

