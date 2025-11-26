'use strict';

import {cmdbRequest, itsmRequest, passportRequest, monitorRequest, uiServiceRequest} from '@/api/restful-api';
import { getArray } from '@/utils/index';

/**
 * Checkout of forms
 * @param form 表单
 * @param propertyName 属性名
 * @param type 错误类型(即仅校验该类型的错误)
 * @returns {Boolean},如果属性名为空，则对表单进行校验；不为空则仅对该属性进行校验
 */
function hasError(form, propertyName, type) {
  if (!form) {
    return false;
  }
  if (propertyName) {
    var input = form[propertyName];
    if (!input) {
      return false;
    }
    if (type) {
      return input.$touched && input.$invalid && !!input.$error[type];
    } else {
      return input.$touched && input.$invalid;
    }
  } else {
    return form.$pristine || form.$invalid;
  }
}

/**
 * 判断字符串是否在数组中存在
 * @param str
 * @param list
 * @returns {boolean}
 */
function strExist(str, list) {
  for (var i = 0; i < list.length; i++) {
    if (str == list[i]) {
      return true;
    }
  }
  return false;
}

/**
 * 判断字符串是否为空
 * @param str
 * @returns {boolean}
 */
function isEmpty(str) {
  return str == undefined || str == null || trim(str) == "";
}

/**
 * 判断map对象中是否有属性
 * @param map
 * @returns {boolean}
 */
function isEmptyMap(map) {
  if (!map) {
    return true;
  }
  var t;
  for (t in map) {
    return false;
  }
  return true
}

/**
 * 字符串进行Trim操作
 * @param str 输入字符串
 * @returns {string} 如果输入字符串为undefined或null，则返回空字符串
 */
function trim(str) {
  if (str == undefined || str == null) {
    return "";
  } else {
    return (str + "").replace(/(^\s*)|(\s*$)/g, "");
  }
}

/**
 * 不断检查变量varName，直到其不为null或undefined，然后执行actionFn
 * 参数列表
 * $scope 作用域
 * varName 变量名,支持形如"a.b.c",可以有多个
 * actionFn 执行的方法
 */
function waitFor() {
  var l = arguments.length;
  if (l < 3) {
    if (l > 0) {
      arguments[l - 1]();
    } else {
      return;
    }
  }
  var $scope = arguments[0];
  var actionFn = arguments[l - 1];
  var watchStr = "[";
  for (var i = 1; i < l - 1; i++) {
    watchStr += arguments[i];
    if (i < l - 2) {
      watchStr += ",";
    }
  }
  watchStr += "]";

  var cancel = $scope.$watch(watchStr, function (newVal) {
    var ready = true;
    for (i = 0; i < newVal.length; i++) {
      if (newVal[i] == null || newVal[i] == undefined) {
        ready = false;
        break;
      }
    }
    if (ready) {
      cancel();
      if (newVal.length == 1) {
        actionFn(newVal[0]);
      } else {
        actionFn(newVal);
      }
    }
  }, true);
}

/**
 * 不断检查变量varName，直到其不为null或undefined或空字符串，然后执行actionFn
 * 参数列表
 * $scope 作用域
 * varName 变量名,支持形如"a.b.c",可以有多个
 * actionFn 执行的方法
 */
function waitFor2() {
  var l = arguments.length;
  if (l < 3) {
    if (l > 0) {
      arguments[l - 1]();
    } else {
      return;
    }
  }
  var $scope = arguments[0];
  var actionFn = arguments[l - 1];
  var watchStr = "[";
  for (var i = 1; i < l - 1; i++) {
    watchStr += arguments[i];
    if (i < l - 2) {
      watchStr += ",";
    }
  }
  watchStr += "]";

  var cancel = $scope.$watch(watchStr, function (newVal) {
    var ready = true;
    for (i = 0; i < newVal.length; i++) {
      if (newVal[i] == null || newVal[i] == undefined || newVal[i] == "") {
        ready = false;
        break;
      }
    }
    if (ready) {
      cancel();
      if (newVal.length == 1) {
        actionFn(newVal[0]);
      } else {
        actionFn(newVal);
      }
    }
  }, true);
}

/**
 * 从数组中找到符合条件的元素
 * @param list 数组
 * @param propName 元素的条件属性
 * @param propValue 元素的条件属性的值
 * @param ignoreCase 是否忽略大小写
 */
function getOneFromList(list, propName, propValue, ignoreCase) {
  var result = getAllFromList(list, propName, propValue, ignoreCase);
  if (result.length > 0) {
    return result[0];
  } else {
    return null;
  }
}

function listAddAll(resultList, addList, distinct) {
  for(var i=0;i<addList.length;i++){
    if (!distinct || !strExist(addList[i], resultList)) {
      resultList.push(addList[i]);
    }
  }
}

//将false、""、null、undefined 视为相等
function eq(left, right, ignoreCase) {
  if (!left && !right) {
    return true;
  } else {
    if (ignoreCase) {
      return left == right || (left + "").toLowerCase() == (right + "").toLowerCase();
    } else {
      return left == right;
    }
  }
}

function getAllFromList(list, propName, propValue, ignoreCase) {
  var result = [];
  if (list && list.length) {
    for (var i = 0; i < list.length; i++) {
      if (propName && eq(list[i][propName], propValue, ignoreCase) || !propName && eq(list[i], propValue, ignoreCase)) {
        result.push(list[i]);
      }
    }
  }
  return result;
}

function getIndexFromList(list, propName, propValue, ignoreCase) {
  if (list && list.length) {
    for (var i = 0; i < list.length; i++) {
      if (propName && eq(list[i][propName], propValue, ignoreCase) || !propName && eq(list[i], propValue, ignoreCase)) {
        return i;
      }
    }
  }
  return -1;
}

/**
 * 从数组中找到符合条件的元素移除
 * @param list 数组
 * @param propName 元素的条件属性
 * @param propValue 元素的条件属性的值
 */
function removeOneFromList(list, propName, propValue) {
  if (list && list.length) {
    for (var i = 0; i < list.length; i++) {
      if (propName && eq(list[i][propName], propValue) || !propName && eq(list[i], propValue)) {
        var item = list[i];
        list.splice(i, 1);
        return item;
      }
    }
  }
  return null;
}

function removeAllFromList(list, propName, propValue) {
  var result = [];
  if (list && list.length > 0) {
    for (var i = 0; i < list.length; i++) {
      var element = list[i];
      if (propName && eq(element[propName], propValue) || !propName && eq(element, propValue)) {
        list.splice(i, 1);
        i--;
        result.push(element);
      }
    }
  }
  return result;
}

/**
 * 构建列表的默认显示列
 */
function buildDefaultShowColumns(classType, form, columnNames, basedClassType) {
  if (classType == "ClassType") {
    return columnNames || ["标识", "名称", "数据类型", "更新时间"];
  }
  columnNames = angular.copy(columnNames);
  var i, j, columnName;
  var excludeNames = [];
  if (columnNames && columnNames.length) {
    for (i = 0; i < columnNames.length; i++) {
      columnName = columnNames[i];
      if (columnName && startsWith(columnName, "-")) {
        columnNames.splice(i, 1);
        i--;
        excludeNames.push(columnName.substring(1));
      }
    }
  }

  var validColumns = [];
  var columns = [];
  if (!basedClassType && form && form.fields && form.fields.length) {
    columns = columnsByForm(form, true);
    validColumns = columnsByForm(form, false);
  }
  if (!columns.length) {
    validColumns.push("id");
    columns.push("id");
    for (i = 0; i < classType.properties.length; i++) {
      var prop = classType.properties[i];
      if (isRefDataType(prop.type)) {
        if (!prop.options) {
          continue;
        }
      } else if (isWeakRefDataType(prop.type)) {
        continue;
      } else if (isArrayDataType(prop.type)) {
        continue;
      } else if (prop.type == "json_object") {
        continue;
      }

      validColumns.push(prop.name);

      if (prop.basic && prop.name != "updateTime") {
        continue;
      }
      columns.push(prop.name);
    }
  }

  columns.sort(function (a, b) {
    var aIndex = propOrder[a] || 0;
    var bIndex = propOrder[b] || 0;
    return aIndex - bIndex;
  });

  if (excludeNames.length) {
    for (i = 0; i < columns.length; i++) {
      var found = false;
      for (j = 0; j < excludeNames.length; j++) {
        if (columns[i] == excludeNames[j]) {
          found = true;
          break;
        }
      }
      if (found) {
        columns.splice(i, 1);
        i--;
      }
    }
  }

  if (columnNames && columnNames.length) {
    for (i = 0; i < columnNames.length; i++) {
      columnName = columnNames[i];
      if (!strExist(columnName, validColumns)) {
        columnNames.splice(i, 1);
        i--;
      }
    }
  }

  if (columnNames && columnNames.length) {
    return columnNames;
  } else {
    return columns;
  }
}

var propOrder = {
  "id": -3,
  "name": -2,
  "label": -1,
  "tenantId": 2,
  "createUser": 3,
  "createTime": 4,
  "updateUser": 5,
  "updateTime": 6
};

function columnsByForm(form, onlyDefaultShow) {
  var columnNames = [];
  if (form && (form.id || form.label != "默认表单") && form.fields && form.fields.length) {
    columnNames.push("id");
    angular.forEach(form.fields, function (field) {
      if (!field.bindProperty) {
        return;
      }
      if (!strExist(field.control, allowFields)) {
        return;
      }
      if (onlyDefaultShow && strExist(field.control, ["textarea", "rich-text"])) {
        return;
      }
      if (!strExist(field.bindProperty, columnNames)) {
        columnNames.push(field.bindProperty);
      }
    });
  }
  return columnNames;
}

function columnsByClassType(classType, form) {
  var columnNames = [];
  if (classType && classType.properties && classType.properties.length) {
    columnNames.push("id");

    classType.properties.sort(function (a, b) {
      var aIndex = propOrder[a.name] || 0;
      var bIndex = propOrder[b.name] || 0;
      return aIndex - bIndex;
    });

    angular.forEach(classType.properties, function (prop) {
      if (strExist(prop.name, ["createVersion", "invalidVersion", "createPassportId", "updatePassportId", "removeTime"])) {
        return;
      }
      if (prop.name.toLowerCase() == "password") {
        return;
      }
      if (isRefDataType(prop.type)) {
        if (!prop.options) {
          return;
        }
      }
      if (isWeakRefDataType(prop.type)) {
        return;
      }
      if (isArrayDataType(prop.type)) {
        return;
      }
      if (prop.type == "json_object") {
        var field = (form && form.fields) ? getOneFromList(form.fields, "bindProperty", prop.name) : null;
        if (!field || (field.control != "attachment" && field.control != "attachment2")) {
          return;
        }
      }
      columnNames.push(prop.name);
    });
  }
  return columnNames;
}

var allowFields = ["text", "textarea", "rich-text", "number", "email", "phone", "landline", "regular", "currency", "ip", "ip-range", "datetime", "sequence-id", "select", "region", "radio", "switch", "checkbox", "attachment2", "class-type"];



/**
 * 构建默认列表的列配置
 * @param classType 类型信息
 * @param form 表单信息（可为空）
 * @param columnNames 限定列（为空则为不限定）-表示排除，非-只要这个列
 * @param basedClassType 布尔值 true 按ClassType生成，false 按表单生成
 * @param columnsConfig 对生成的列再配置，如修改名称或注入方法
 */
function buildDefaultListColumns(classType, form, columnNames, basedClassType, columnsConfig) {
  columnNames = angular.copy(columnNames);
  var columns = [];
  var i, j, prop, field, columnName;

  var excludeNames = [];
  if (columnNames) {
    for (i = 0; i < columnNames.length; i++) {
      columnName = columnNames[i];
      if (!columnName) {
        columnNames.splice(i, 1);
        i--;
      } else {
        if (startsWith(columnName, "-")) {
          columnNames.splice(i, 1);
          i--;
          excludeNames.push(columnName.substring(1));
        }
      }
    }
  }

  if ((!columnNames || !columnNames.length) && form && !basedClassType) {
    columnNames = columnsByForm(form);
  }

  if (!columnNames || !columnNames.length) {
    columnNames = columnsByClassType(classType, form);
  }

  if (excludeNames.length) {
    for (i = 0; i < columnNames.length; i++) {
      var found = false;
      for (j = 0; j < excludeNames.length; j++) {
        if (columnNames[i] == excludeNames[j]) {
          found = true;
          break;
        }
      }
      if (found) {
        columnNames.splice(i, 1);
        i--;
      }
    }
  }

  for (i = 0; i < columnNames.length; i++) {
    columnName = columnNames[i];
    if (columnName == "id") {
      columns.push({
        title: "序号",
        name: "id",
        type: Number,
        realType: "integer",
        sort: "id",
        style: "width:100px"
      });
    } else {
      prop = getOneFromList(classType.properties, "name", columnName);
      field = (form && form.fields) ? getOneFromList(form.fields, "bindProperty", columnName) : null;
      if (!prop) {
        continue;
      }
      if (prop.name.toLowerCase() == "password") {
        continue;
      }
      if (isRefDataType(prop.type)) {
        if (!prop.options) {
          continue;
        }
      }
      if (isWeakRefDataType(prop.type)) {
        continue;
      }
      if (isArrayDataType(prop.type)) {
        continue;
      }
      if (prop.type == "json_object") {
        if (!field || (field.control != "attachment" && field.control != "attachment2")) {
          continue;
        }
      }
      if (field && !strExist(field.control, allowFields)) {
        continue;
      }
      var options = prop.options;
      if (!options) {
        options = (field && field.controlSetting && field.controlSetting.options) ? field.controlSetting.options : null;
      }

      var column = {
        title: field ? field.label : prop.label,
        field: field ? field.control : null,
        name: prop.name,
        type: prop.type,
        realType: prop.enumValueType || prop.type,
        sort: (field && (field.control == "attachment" || field.control == "attachment2")) ? "" : prop.name   //附件列不排序
      };
      if (options) {
        if (field && field.controlSetting && field.controlSetting.optionFormat == "label-value") {
          angular.forEach(options, function (option) {
            option.label = option.label + "( " + option.value + " )";
          });
        }
        column.options = options;
      }
      if (prop.type == "timestamp") {
        column.format = (field && field.controlSetting && field.controlSetting.format) ? field.controlSetting.format : "yyyy-MM-dd HH:mm:ss";
      }

      if (field && field.control == "number" && field.controlSetting && field.controlSetting.scale >= 0 && (prop.type == "double" || prop.type == "float")) {
        column.decimal = field.controlSetting.scale;
      }
      columns.push(column);
    }
  }

  if (columnsConfig) {
    angular.forEach(columns, function (column) {
      if (columnsConfig[column.name]) {
        angular.extend(column, columnsConfig[column.name]);
      }
    });
  }
  return columns;
}

function convertData(type, value, form) {
  var temp;
  if (type == "string") {
    return String(value);
  } else if (type == "integer" || type == "long") {
    temp = parseInt(value);
    return isNaN(temp) ? null : temp;
  } else if (type == "double") {
    temp = parseFloat(value);
    return isNaN(temp) ? null : temp;
  } else if (type == "boolean") {
    if (value == 0 || value == "false" || value == "False" || value == "FALSE") {
      return false;
    }
    return Boolean(value);
  } else if (type == "timestamp") {
    if (value instanceof Date) {
      return value.getTime();
    } else if (typeof(value) == "string" && form && form.fields) {
      var field;
      for (var j = 0; j < form.fields.length; j++) {
        if (form.fields[j].bindProperty == prop.name) {
          field = form.fields[j];
          break;
        }
      }
      if (field && field.controlSetting && field.controlSetting.format) {
        return stringToDate(value, field.controlSetting.format).getTime();
      }
    }
  }
  return value;
}

function startsWith(str, prefix) {
  if (prefix.length > str.length) {
    return false;
  }
  return str.substr(0, prefix.length) == prefix;
}

function endsWith(str, suffix) {
  if (!str || !suffix || suffix.length > str.length) {
    return false;
  }
  return str.substring(str.length - suffix.length) == suffix;
}

//根据配置类型对配置实例进行数据类型转换
function convertDataType(classType, obj, form) {
  var result = angular.copy(obj);
  for (var i = 0; i < classType.properties.length; i++) {
    var prop = classType.properties[i];
    var value = result[prop.name];
    if (value == null || value == undefined) {
      continue;
    }
    var type = prop.type;

    var isArray = isArrayDataType(type);
    var isEnum = isRefDataType(type) && prop.options;

    var dataType = getBaseDataType(type);
    if (isEnum) {
      dataType = prop.enumValueType;
    }

    if (isArray) {
      var convertedValue = [];
      angular.forEach(value, function (t) {
        convertedValue.push(convertData(dataType, t, form));
      });
      result[prop.name] = convertedValue;
    } else {
      result[prop.name] = convertData(dataType, value, form);
    }
  }
  return result;
}

function stringToDate(str, fmt) {
  function getNumber(str, fmt, key) {
    var s = fmt.indexOf(key);
    if (s < 0) {
      return 0;
    } else {
      return parseInt(str.substring(s, s + key.length));
    }
  }

  var result = new Date();
  str = trim(str);
  result.setFullYear(getNumber(str, fmt, "YYYY") || 1970);
  var MM = getNumber(str, fmt, "MM");
  if (MM > 0) {
    MM = MM - 1;
  }
  result.setMonth(MM, getNumber(str, fmt, "DD") || 1);
  result.setHours(getNumber(str, fmt, "HH"));
  result.setMinutes(getNumber(str, fmt, "mm"));
  result.setSeconds(getNumber(str, fmt, "ss"));
  result.setMilliseconds(getNumber(str, fmt, "SSS"));
  return result;
}

function timestampToString(timestamp, fmt) {
  if (isNaN(timestamp)) {
    return timestamp;
  }
  if (!fmt || fmt.indexOf("SSS") < 0) {
    timestamp = Math.floor(timestamp / 1000) * 1000;
  }
  var date = new Date(timestamp);

  function numberStr(num, length) {
    var nStr = String(num);
    for (var i = 0; i < length - nStr.length; i++) {
      nStr = "0" + nStr;
    }
    return nStr;
  }

  if (!fmt) {
    fmt = "YYYY-MM-DD HH:mm:ss";
  }

  var result = fmt;
  result = result.replace(/YYYY/g, numberStr(date.getFullYear(), 4));
  result = result.replace(/yyyy/g, numberStr(date.getFullYear(), 4));
  result = result.replace(/MM/g, numberStr(date.getMonth() + 1, 2));
  result = result.replace(/DD/g, numberStr(date.getDate(), 2));
  result = result.replace(/dd/g, numberStr(date.getDate(), 2));
  result = result.replace(/HH/g, numberStr(date.getHours(), 2));
  result = result.replace(/mm/g, numberStr(date.getMinutes(), 2));
  result = result.replace(/ss/g, numberStr(date.getSeconds(), 2));
  result = result.replace(/SSS/g, numberStr(date.getMilliseconds(), 3));
  return result;
}

//将秒数拼成形如“1天2小时5分钟30秒”的时间字符串
function secondsToString(seconds) {
  if (!seconds) {
    return "";
  }
  var result = "";
  var day = parseInt(seconds / 3600 / 24);
  if (day) {
    result += day + "天";
  }
  seconds = seconds % (3600 * 24);
  var hour = parseInt(seconds / 3600);
  if (hour) {
    result += hour + "小时";
  }
  seconds = seconds % 3600;
  var minute = parseInt(seconds / 60);
  if (minute) {
    result += minute + "分钟";
  }
  seconds = seconds % 60;
  if (seconds) {
    result += seconds + "秒";
  }
  return result;
}

function isArray(obj) {
  return obj && Object.prototype.toString.call(obj) === '[object Array]';
}

var dataTypeMap = {
  "string": "字符串",
  "integer": "整型",
  "long": "长整型",
  "double": "浮点型",
  "boolean": "布尔型",
  "timestamp": "时间戳",
  "json_object": "对象类型"
};

function isRefDataType(type) {
  return dataTypeMap[getBaseDataType(type)] == null && !isWeakRefDataType(type);
}

function isWeakRefDataType(type) {
  return getBaseDataType(type) == "Instance";
}

function getBaseDataType(type) {
  var _isArray = isArrayDataType(type);
  return _isArray ? type.substring(0, type.length - 2) : type;
}

function isArrayDataType(type) {
  return endsWith(type, "[]");
}

function getDataTypeLabel(type, colName, property) {
  var _isArray = isArrayDataType(type);
  var baseType = getBaseDataType(type);
  var label = baseType == "Instance" ? "弱引用对象" : (dataTypeMap[baseType] || baseType);
  return label + ((type == "string" && property.length) ? ("(" + property.length + ")") : "") + (_isArray ? "数组" : "");
}

/**
 * 校验filter是否有效
 */
function validateFilter(filter) {
  if (!filter || !filter.name || !filter.op) {
    return false;
  } else if (filter.op == "isNull" || filter.op == "isNotNull") {
    return true;
  } else if (filter.value == null) {
    return false;
  } else if (typeof filter.value == "string" && filter.value == "") {
    return false;
  } else if (typeof filter.value == "number" && isNaN(filter.value)) {
    return false;
  }
  return true;
}

/**
 * 拼接filter的用于显示的表达式
 */
function convertExp(column, filter) {
  var opLabel = filter.op;
  if (filter.op == "contains") {
    opLabel = "包含";
  } else if (filter.op == "!contains") {
    opLabel = "不包含";
  } else if (filter.op == "isNull") {
    opLabel = "为空";
  } else if (filter.op == "isNotNull") {
    opLabel = "不为空";
  }

  var valueLabel = filter.value;

  if (strExist(column.realType || column.type, ["string", "integer", "long"]) && (filter.op == "=" || filter.op == "!=")) {
    var temp = (valueLabel + "").split(",");
    if (temp.length > 1) {
      opLabel = filter.op == "=" ? "in" : "not in";
      if (column.options && column.options.length) {
        temp = temp.map(function (item) {
          var option = getOneFromList(column.options, "value", item);
          return option ? option.label : item;
        });
      }
      valueLabel = "( " + temp.join(" , ") + " )";
      return column.title + " " + opLabel + " " + valueLabel;
    }
  }

  if (column.options && column.options.length) {
    for (var i = 0; i < column.options.length; i++) {
      var option = column.options[i];
      if (option.value == filter.value) {
        valueLabel = option.label;
        break;
      }
    }
  } else if (column.type == "boolean") {
    valueLabel = (filter.value && filter.value != "false") ? "是" : "否";
  } else if (column.type == "timestamp") {
    valueLabel = timestampToString(filter.value, (column.format || "yyyy-MM-dd HH:mm:ss").replace(/y/g, "Y").replace(/d/g, "D"));
  }
  return (filter.op == "isNull" || filter.op == "isNotNull") ? (column.title + " " + opLabel) : (column.title + " " + opLabel + " " + valueLabel);
}

/**
 * 拼接filter数组的用于显示的表达式
 */
function filtersToExp(filters, columns) {
  var expression = "";
  angular.forEach(filters, function (filter) {
    var column = getOneFromList(columns, "name", filter.name);
    if (column && validateFilter(filter)) {
      expression += convertExp(column, filter) + " and ";
    }
  });
  if (expression) {
    expression = expression.substring(0, expression.length - 4); //去掉最后一个and
  }
  return expression;
}

/**
 * 拼接like的hql语句
 */
function buildLikeStr(value) {
  return "'%" + value.replace(/'/g, "''").replace(/!/g, "!!").replace(/%/g, "!%").replace(/_/g, "!_").replace(/\\/g, "\\\\") + "%' escape '!'";
}

function ipPartConvert(ipPart) {
  if (ipPart.length === 0) {
    return "000";
  } else if (ipPart.length === 1) {
    return "00" + ipPart;
  } else if (ipPart.length === 2) {
    return "0" + ipPart;
  } else {
    return ipPart;
  }
}

function ipLike(ip) {
  if (!ip) {
    return null;
  }
  ip += ""; //转成字符串
  if (ip.indexOf(".") < 0) {
    return null;
  }

  var temp = ip.split(",");
  var temp2 = ip.split(",");
  for (var j = 0; j < temp.length; j++) {
    var stringArray = temp[j].split(".");
    var stringArray2 = temp[j].split(".");
    for (var i = 1; i < stringArray.length; i++) {  //第一段不加0
      if (i === stringArray.length - 1) {
        stringArray[i] = ipPartConvert(stringArray[i]);
      } else {
        stringArray[i] = ipPartConvert(stringArray[i]);
        stringArray2[i] = ipPartConvert(stringArray[i]);
      }
    }
    temp[j] = stringArray.join(".");
    temp2[j] = stringArray2.join(".");
  }
  var t1 = temp.join(",");
  var t2 = temp2.join(",");
  if (t1 === t2) {
    return [t1];
  } else {
    return [t1, t2];
  }
}

function isIpAddress(ipString) {
  // 定义IP地址的正则表达式
  const ipAddressPattern = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

  // 使用正则表达式进行匹配
  return ipAddressPattern.test(ipString);
}

function isMac(macString) {
  // 定义MAC的正则表达式
  const macPattern = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;

  // 使用正则表达式进行匹配
  return macPattern.test(macString);
}

function parseIp(ipString) {
  if (!isIpAddress(ipString)) {
    return null;
  };

  // 使用正则表达式匹配IP地址的各个部分
  const match = ipString.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);

  if (match) {
      // 提取匹配到的各个部分
      const ipAddress = match[0];
      const octet1 = parseInt(match[1]);
      const octet2 = parseInt(match[2]);
      const octet3 = parseInt(match[3]);
      const octet4 = parseInt(match[4]);

      // 检查各个部分是否在合法的范围内
      if (octet1 >= 0 && octet1 <= 255 &&
          octet2 >= 0 && octet2 <= 255 &&
          octet3 >= 0 && octet3 <= 255 &&
          octet4 >= 0 && octet4 <= 255) {
          // 返回解析后的IP地址对象
          return {
              ipAddress: ipAddress,
              octet1: octet1,
              octet2: octet2,
              octet3: octet3,
              octet4: octet4
          };
      }
  }

  // 如果无法解析IP地址，则返回null
  return null;
}

function isEndIPGreaterThanStartIP({ startIP, endIP }) {
  // 将 IP 地址转换为数字
  const ipToNumber = (ip) =>
    ip
      .split(".")
      .reduce(
        (acc, octet, i) => acc + parseInt(octet) * Math.pow(256, 3 - i),
        0
      );

  const startIPNumber = ipToNumber(startIP);
  const endIPNumber = ipToNumber(endIP);

  // 检查结束 IP 是否大于起始 IP
  return endIPNumber > startIPNumber;
}

/**
 * 将IP地址转换为32位无符号整数
 * @param {Object} args - 参数对象
 * @param {string} args.ip - 要转换的IP地址，格式为'xxx.xxx.xxx.xxx'
 * @returns {number} 转换后的32位无符号整数
 * @example
 * // 返回 3232235777
 * ipToInt({ ip: '192.168.1.1' });
 */
function ipToInt(args = {}) {
  const { ip = "" } = args;

  return (
    ip.split(".").reduce((acc, octet, index) => {
      return acc + (parseInt(octet, 10) << (8 * (3 - index)));
    }, 0) >>> 0
  ); // 使用无符号右移确保得到无符号32位整数
}

/**
 * 检查IP是否在CIDR表示法的网络范围内
 * @param {Object} args - 参数对象
 * @param {string} args.ip - 要检查的IP地址
 * @param {string} args.cidr - CIDR格式的网络地址，如'192.168.1.0/24'
 * @returns {boolean} 如果IP在CIDR范围内返回true，否则返回false
 * @example
 * // 返回 true
 * isInCIDR({ ip: '192.168.1.5', cidr: '192.168.1.0/24' });
 */
function isInCIDR(args = {}) {
  const { ip = "", cidr = "" } = args;

  const [subnet, prefix] = cidr.split("/");
  const mask = ~(0xffffffff >>> parseInt(prefix, 10));
  const network = ipToInt({ ip: subnet }) & mask;
  return (ipToInt({ ip }) & mask) === network;
}

/**
 * 检查IP是否在指定的IP范围内
 * @param {Object} args - 参数对象
 * @param {string} args.ip - 要检查的IP地址
 * @param {string} args.ipRange - IP范围，格式为'startIP-endIP'
 * @returns {boolean} 如果IP在指定范围内返回true，否则返回false
 * @example
 * // 返回 true
 * isInIPRange({ ip: '192.168.1.50', ipRange: '192.168.1.1-192.168.1.100' });
 */
function isInIPRange(args = {}) {
  const { ip = "", ipRange = "" } = args;

  const [start, end] = ipRange
    .split("-")
    .map((ip) => ipToInt({ ip: ip.trim() }));
  const ipInt = ipToInt({ ip });
  return ipInt >= start && ipInt <= end;
}

/**
 * 批量检查多个IP是否在指定的IP范围内
 * @param {Object} [args={}] - 参数对象
 * @param {Array<string>} [args.ips=[]] - 要检查的IP地址数组
 * @param {Array<string>} [args.ipRanges=[]] - IP范围数组，支持CIDR和范围格式
 * @param {boolean} [args.defaultValue=false] - 当IP列表为空时的默认返回值
 * @returns {Object} 返回结果对象
 * @property {Object} results - IP地址到检查结果的映射
 * @property {boolean} allInRange - 是否所有IP都在指定范围内
 * @example
 * // 返回 { results: { '192.168.1.5': true, '10.0.0.1': false }, allInRange: false }
 * isIPInRanges({
 *   ips: ['192.168.1.5', '10.0.0.1'],
 *   ipRanges: ['192.168.1.0/24', '10.0.0.0-10.0.0.10']
 * });
 */
function isIPInRanges(args = {}) {
  const { defaultValue = false } = args;
  const ips = getArray(args.ips);
  const ipRanges = getArray(args.ipRanges);

  // 如果IP列表为空，直接返回默认结果
  if (ips.length === 0) {
    return {
      results: {},
      allInRange: defaultValue,
    };
  }

  // 使用reduce处理IP列表，统计每个IP的检查结果
  const { results, allInRange } = ips.reduce(
    (acc, ip) => {
      // 检查IP是否在任一范围内
      const isInRange = ipRanges.some((range) => {
        if (range.includes("/")) {
          return isInCIDR({ ip, cidr: range });
        } else if (range.includes("-")) {
          return isInIPRange({ ip, ipRange: range });
        }
        return ip === range; // 精确匹配
      });

      // 更新结果
      acc.results[ip] = isInRange;
      acc.allInRange = acc.allInRange && isInRange;

      return acc;
    },
    { results: {}, allInRange: true }
  );

  return {
    results,
    // 如果IP范围列表为空，则所有IP都不在范围内
    allInRange: ipRanges.length === 0 ? defaultValue : allInRange,
  };
}

/**
 * 拼接filter的hql语句
 */
function convertHql(column, filter, tenantId) {
  var type = column.realType || column.type;
  if (column.field === "ip") {
    if (filter.value && (filter.op === "contains" || filter.op === "!contains")) {
      var t = ipLike(filter.value);
      if (t) {
        var copyColumn = angular.copy(column);
        var copyFilter1 = angular.copy(filter);
        var copyFilter2 = angular.copy(filter);
        copyColumn.field = "text";
        copyFilter1.value = t[0];
        copyFilter2.value = t[1];
        if (t.length === 1) {
          return convertHql(copyColumn, copyFilter1, tenantId);
        } else {
          if (filter.op === "!contains") {
            return convertHql(copyColumn, copyFilter1, tenantId) + " and " + convertHql(copyColumn, copyFilter2, tenantId);
          } else {
            return "(" + convertHql(copyColumn, copyFilter1, tenantId) + " or " + convertHql(copyColumn, copyFilter2, tenantId) + ")";
          }
        }
      }
    } else if (filter.value && (filter.op === "=" || filter.op === "!=")) {
      var t = ipFillZero(filter.value);
      if (t !== filter.value) {
        if (t === "000") {
          filter.value = t;
        } else {
          var copyFilter = angular.copy(filter);
          var copyColumn = angular.copy(column);
          copyColumn.field = "text";
          copyFilter.value = t;
          if (filter.op === "!=") {
            return convertHql(copyColumn, filter, tenantId) + " and " + convertHql(copyColumn, copyFilter, tenantId);
          } else {
            return "(" + convertHql(copyColumn, filter, tenantId) + " or " + convertHql(copyColumn, copyFilter, tenantId) + ")";
          }
        }
      }
    }
  }
  if ((column.name === "createUser" || column.name === "updateUser") && tenantId && filter.value && filter.value.indexOf(":") < 0 && filter.value !== tenantId) {
    filter.value = tenantId + ":" + filter.value;
  }
  var isNum = type === "boolean" || type === "integer" || type === "long" || type === "double";
  if (filter.op === "contains") {
    return column.name + " like " + buildLikeStr(filter.value);
  } else if (filter.op === "!contains") {
    return "(" + column.name + " not like " + buildLikeStr(filter.value) + " or " + column.name + " is null)";
  } else if (filter.op === "isNull") {
    return isNum ? (column.name + " is null ") : ("(" + column.name + " is null or " + column.name + "='')");
  } else if (filter.op === "isNotNull") {
    return isNum ? (column.name + " is not null ") : (column.name + " is not null and " + column.name + "!=''");
  } else if (filter.op === "!=") {
    var temp = (filter.value + "").split(",");
    if (temp.length > 1) {
      temp = temp.map(function (item) {
        return isNum ? item : "'" + (item + "").replace(/'/g, "''").replace(/\\/g, "\\\\") + "'";
      });
      return "(" + column.name + " not in (" + temp.join(",") + ")" + " or " + column.name + " is null)";
    } else {
      return "(" + column.name + "!=" + (isNum ? filter.value : "'" + (filter.value + "").replace(/'/g, "''").replace(/\\/g, "\\\\") + "'") + " or " + column.name + " is null)";
    }
  } else if (filter.op == "=") {
    var temp = (filter.value + "").split(",");
    if (temp.length > 1) {
      temp = temp.map(function (item) {
        return isNum ? item : "'" + (item + "").replace(/'/g, "''").replace(/\\/g, "\\\\") + "'";
      });
      return column.name + " in (" + temp.join(",") + ")";
    } else {
      return column.name + "=" + (isNum ? filter.value : "'" + (filter.value + "").replace(/'/g, "''").replace(/\\/g, "\\\\") + "'");
    }
  } else if (type == Date || type == "date" || type == "timestamp") {
    var valueLabel = timestampToString(filter.value, (column.format || "yyyy-MM-dd HH:mm:ss").replace(/y/g, "Y").replace(/d/g, "D"));
    return column.name + filter.op + ("'" + valueLabel + "'");
  } else {
    return column.name + filter.op + (isNum ? filter.value : "'" + (filter.value + "").replace(/'/g, "''").replace(/\\/g, "\\\\") + "'");
  }
}

/**
 * 拼接filter数组的hql语句
 */
function filtersToHql(filters, columns, $rootScope) {
  var tenantId = ($rootScope && $rootScope.webUser) ? $rootScope.webUser.tenantId : null;
  filters = angular.copy(filters); //复制，防止原信息被修改
  var hql = "";
  angular.forEach(filters, function (filter) {
    var column = getOneFromList(columns, "name", filter.name);
    if (column && validateFilter(filter)) {
      hql += convertHql(column, filter, tenantId) + " and ";
    }
  });
  if (hql) {
    hql = hql.substring(0, hql.length - 4); //去掉最后一个and
  }
  return hql;
}


function groupsToExp(groups, columns) {

  var expression = "";
  angular.forEach(groups, function (group) {
    var column = getOneFromList(columns, "name", group.name);
    if (column && group.name) {
      expression += column.title + " , ";
    }
  });
  if (expression) {
    expression = expression.substring(0, expression.length - 2); //去掉最后一个and
  }
  return expression;
}

function filtersWhere(wheres, filters) {
  var filtersResult = [];
  for (var i = 0; i < wheres.length; i++) {
    for (var j = 0; j < filters.length; j++) {
      if (wheres[i].name == filters[j]) {
        filtersResult.push(wheres[i]);
        break;
      }
    }
  }
  return filtersResult;
}

function filtersToHqlNoVariable(filters, columns, variables, wheres, $rootScope) {
  filters = angular.copy(filters); //复制，防止原信息被修改
  var tenantId = ($rootScope && $rootScope.webUser) ? $rootScope.webUser.tenantId : null;
  var hql = "";
  angular.forEach(filters, function (filter) {
    var isScreene = false;
    if (variables) {
      for (var z = 0; z < variables.length; z++) {
        if (variables[z] == filter.value) {
          isScreene = true;
          break;
        }
      }
    }
    if (wheres) {
      for (var o = 0; o < wheres.length; o++) {
        if (wheres[o] == filter.name) {
          isScreene = true;
          break;
        }
      }
    }
    if (!isScreene) {
      var column = getOneFromList(columns, "name", filter.name);
      if (column && validateFilter(filter)) {
        hql += convertHql(column, filter, tenantId) + " and ";
      }
    }
  });
  if (hql) {
    hql = hql.substring(0, hql.length - 4); //去掉最后一个and
  }
  return hql;
}

function variableFilterToHql(filter, columns, variable, webUser, $rootScope) {
  filter = angular.copy(filter); //复制，防止原信息被修改
  var tenantId = ($rootScope && $rootScope.webUser) ? $rootScope.webUser.tenantId : null;
  var hql = "";
  var column = getOneFromList(columns, "name", filter.name);
  if (column && validateFilter(filter)) {
    hql += convertHql(column, filter, tenantId);
  }
  if (hql) {
    if (variable == "${currentUserLabel}$") {
      hql = hql.replace("${currentUserLabel}$", webUser.passportId);
      hql = "(" + hql;
      if (webUser.roles) {
        for (var i = 0; i < webUser.roles.length; i++) {
          hql += " or ";
          filter.value = webUser.roles[i].name;
          hql += convertHql(column, filter, tenantId);
        }
      }
      if (webUser.groups) {
        for (var a = 0; a < webUser.groups.length; a++) {
          if (webUser.groups[a].roles) {
            for (var b = 0; b < webUser.groups[a].roles.length; b++) {
              hql += " or ";
              filter.value = webUser.groups[a].roles[b].name;
              hql += convertHql(column, filter, tenantId);
            }
          }
        }
      }
      hql += ")";
    }
    if (variable == "${currentAccount}$" && column.name != "createPassportId" && column.name != "updatePassportId") {
      hql = hql.replace("${currentAccount}$", webUser.passportId);
      hql = "(" + hql;
      if (webUser.roles) {
        for (var j = 0; j < webUser.roles.length; j++) {
          hql += " or ";
          filter.value = webUser.roles[j].name;
          hql += convertHql(column, filter, tenantId);
        }
      }
      hql += ")";
    }
    if (variable == "${currentAccount}$" && (column.name == "createPassportId" || column.name == "updatePassportId")) {
      hql = hql.replace("${currentAccount}$", webUser.passportId);
    }
  }
  return hql;
}


function groupsToHql(groups, columns) {
  //拼接显示的表达式
  var hql = "";
  angular.forEach(groups, function (group) {
    var column = getOneFromList(columns, "name", group.name);
    if (column && group.name) {
      hql += group.name + " , ";
    }
  });
  if (hql) {
    hql = hql.substring(0, hql.length - 2); //去掉最后一个and
  }
  return hql;
}

function uuid(length) {
  if (!length) {
    length = 8;
  }
  var chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('');
  var uuid = new Array(length);
  for (var i = 0; i < length; i++) {
    uuid.push(chars[Math.floor(Math.random() * chars.length)]);
  }
  return uuid.join('');
}

function uuid2(len, radix) {
  var chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('');
  var uuid = [], i;
  radix = radix || chars.length;

  if (len) {
    // Compact form
    for (i = 0; i < len; i++) uuid[i] = chars[0 | Math.random() * radix];
  } else {
    // rfc4122, version 4 form
    var r;

    // rfc4122 requires these characters
    uuid[8] = uuid[13] = uuid[18] = uuid[23] = '-';
    uuid[14] = '4';

    // Fill in random data. At i==19 set the high bits of clock sequence as
    // per rfc4122, sec. 4.1.5
    for (i = 0; i < 36; i++) {
      if (!uuid[i]) {
        r = 0 | Math.random() * 16;
        uuid[i] = chars[(i == 19) ? (r & 0x3) | 0x8 : r];
      }
    }
  }

  return uuid.join('');
}

function Events() {
  this.events = {};
}

function getNextSequence(list) {
  var nextSequence = 1;
  if (list && list.length) {
    for (var i = 0; i < list.length; i++) {
      var sequence = list[i].sequence;
      if (sequence && nextSequence <= sequence) {
        nextSequence = sequence + 1;
      }
    }
  }
  return nextSequence;
}

function checkInputByReg(reg, event) {
  if (!reg) {
    return;
  }
  if (reg.constructor == String) {
    if (!startsWith(reg, "^")) {
      reg = "^" + reg;
    }
    if (!endsWith(reg, "$")) {
      reg = reg + "$";
    }
    reg = new RegExp(reg);
  }
  var value = event.target.value;
  var start = event.target.selectionStart;
  var end = event.target.selectionEnd;
  value = value.substring(0, start) + String.fromCharCode(event.keyCode || event.which) + value.substring(end);
  if (!reg.test(value)) {
    event.preventDefault();
  }
}

/**
 * 生成类似“新建文件夹2”这样的名称，会去搜索已存在的最大标号，然后加1
 * @param category 应符合{label:"",children:[]}结构或该结构的数组
 * @param prefix 前缀
 */
function createNextLabel(category, prefix) {
  function findIndex(label, prefix) {
    if (label == prefix) {
      return 1;
    }
    var startIndex = label.indexOf(prefix);
    if (startIndex != 0) {
      return 0;
    }
    var value = parseInt(label.substring(prefix.length));
    return isNaN(value) ? 0 : value;
  }

  function countMaxLabelIndex(category, prefix) {
    if (!category) {
      return 0;
    }
    var selfIndex = findIndex(category.label, prefix);
    if (category.children && category.children.length) {
      for (var i = 0; i < category.children.length; i++) {
        var child = category.children[i];
        var childIndex = countMaxLabelIndex(child, prefix);
        if (childIndex > selfIndex) {
          selfIndex = childIndex;
        }
      }
    }
    return selfIndex;
  }

  var index = 0;
  if (isArray(category)) {
    for (var i = 0; i < category.length; i++) {
      var thisIndex = countMaxLabelIndex(category[i], prefix);
      if (thisIndex > index) {
        index = thisIndex;
      }
    }
  } else {
    index = countMaxLabelIndex(category, prefix);
  }
  return index ? prefix + (index + 1) : prefix;
}

function readonlyForm(form) {
  var context = form.context;
  var parentContext = form.parentContext;
  delete form.context;
  delete form.parentContext;
  var copy = angular.copy(form);
  copy.context = context;
  form.context = context;
  copy.parentContext = parentContext;
  form.parentContext = parentContext;
  angular.forEach(copy.fields, function (filed) {
    filed.readonly = true;
  });
  copy.readonly = true;
  return copy;
}

function copyForm(form) {
  var context = form.context;
  var parentContext = form.parentContext;
  delete form.context;
  delete form.parentContext;
  var copy = angular.copy(form);
  copy.context = context;
  form.context = context;
  copy.parentContext = parentContext;
  form.parentContext = parentContext;
  return copy;
}

function ipTrimZero(ip) {
  if (!ip) return ip;
  var ip_port_array = ip.split(":");
  var stringArray = ip_port_array[0].split(".");
  for (var i = 0; i < stringArray.length; i++) {
    if (stringArray[i] == null || stringArray[i] == "") {
      stringArray[i] = "0";
    } else {
      var num = parseInt(stringArray[i]);
      stringArray[i] = isNaN(num) ? stringArray[i] : (num + "");
    }
  }
  if (ip_port_array.length > 1 && ip_port_array[1]) {
    return stringArray.join(".").concat(":", ip_port_array[1]);
  }
  return stringArray.join(".");
}

function ipFillZero(ip) {
  if (!ip) return ip;
  var temp = ip.split(",");
  for (var j = 0; j < temp.length; j++) {
    var stringArray = temp[j].split(".");
    for (var i = 0; i < stringArray.length; i++) {
      var str = stringArray[i];
      if (str.length == 0) {
        stringArray[i] = "000";
      } else if (str.length == 1) {
        stringArray[i] = "00" + str;
      } else if (str.length == 2) {
        stringArray[i] = "0" + str;
      }
    }
    temp[j] = stringArray.join(".");
  }
  return temp.join(",");
}

function jsonCopy(obj) {
  return JSON.parse(JSON.stringify(obj));
}

//很宽泛的比较，主要是忽略参数造成的不匹配
function isSubState(frame, stateName, stateParams, ignoreParams) {
  if (!stateName || !startsWith(frame.state.current.name, stateName)) {
    return false;
  }
  var flag = true;
  angular.forEach(stateParams, function (value, key) {
    if (frame.state.params[key] && value && frame.state.params[key] != value) {
      if (!ignoreParams || !strExist(key, ignoreParams)) {
        flag = false;
      }
    }
  });
  return flag;
}

Events.prototype.notify = function (event, data) {
  var events = this.events;
  var handlers = events[event];
  if (handlers) {
    angular.forEach(handlers, function (handler) {
      handler(data);
    });
  }
};

Events.prototype.on = function (event, handler) {
  var events = this.events;
  var handlers = events[event];
  if (!handlers) {
    handlers = [];
    events[event] = handlers;
  }
  handlers.push(handler);
};

Events.prototype.off = function (event, handler) {
  var events = this.events;
  var handlers = events[event];
  if (!handlers) return;
  for (var i = 0; i < handlers.length; i++) {
    if (handlers[i] == handler) {
      handlers.splice(i, 1);
    }
  }
};

function getPieColor(index) {
  var color = ['#FF8F6E', '#72F7FF', '#0B98C7', '#F34EA4', '#FC355F', '#FFF7AA', '#A6F3AE', '#FE2D2C', '#5EF3B1', '#65F4D8', '#0F4D9D', '#7B53A6'];
  return color[index];
}

function getManySeriesColor(index) {
  var color = ['#FF8F6E', '#72F7FF', '#0B98C7', '#F34EA4', '#FC355F', '#FFF7AA', '#A6F3AE', '#FE2D2C', '#5EF3B1', '#65F4D8', '#0F4D9D', '#7B53A6'];
  return color[index];
}

function getSeriesColor(index) {
  var color = ['#FF8F6E', '#72F7FF', '#0B98C7', '#F34EA4', '#FC355F', '#FFF7AA', '#A6F3AE', '#FE2D2C', '#5EF3B1', '#65F4D8', '#0F4D9D', '#7B53A6'];
  return color[index];
}

/**
 * 查询表单中需要加载的关系
 * @param form 表单
 * @param formName 表单名称,当为_FORM_PREVIEW时，为预览表单，读取的是表单本身
 * @returns {Array} 关系角色数组
 */
function toAssocsByForm(form, formName) {
  if (formName == "_FORM_PREVIEW") { //特殊值，为预览表单时使用
    return ["fields"];
  }
  var assocs = [];
  if (form && form.fields && form.fields.length) {
    for (var i = 0; i < form.fields.length; i++) {
      var field = form.fields[i];
      if (field.classType == 'ReferenceField') {
        assocs.push(field.bindProperty);
      }
    }
  }
  return assocs;
}

function handleUrl(url) {
  if (!url) {
    return "";
  }
  url = (url + "").replace(/\\/g, "/");
  if (!startsWith(url, "/")) {
    url = "/" + url;
  }
  return url;
}

function evalFunction(str) {
  try {
    var index = str.indexOf("function");
    if (index >= 0) {
      var result = new Function("$", "jQuery", "window", "document", "angular", "require", "location", "eval", "define", "return " + str.substring(index))();
      if (typeof result == "function") {
        return result;
      }
    }
    return null;
  } catch (err) {
    return null;
  }
}

function isPromise(p) {
  return p && p.$$state;
}

function hqlPartMatch(leftValue, op, rightValue) {
  leftValue = trim(leftValue);
  rightValue = trim(rightValue);
  if ((startsWith(rightValue, "'") && endsWith(rightValue, "'")) || (startsWith(rightValue, "\"") && endsWith(rightValue, "\""))) {
    rightValue = rightValue.substring(1, rightValue.length - 1);
  }
  if (op == "=") {
    var temp = (rightValue + "").replace(/，/g, ",").split(",");
    var result = false;
    angular.forEach(temp, function (one) {
      if (leftValue == one) {
        result = true;
      }
    });
    return result;
  }
  if (op == "!=") {
    var temp = (rightValue + "").replace(/，/g, ",").split(",");
    var result = true;
    angular.forEach(temp, function (one) {
      if (leftValue == one) {
        result = false;
      }
    });
    return result;
  }
  if (op == "<=") {
    var temp = (rightValue + "").replace(/，/g, ",").split(",");
    var result = true;
    angular.forEach(temp, function (one) {
      if (leftValue >= one) {
        result = false;
      }
    });
    return result;
  }
  if (op == ">=") {
    var temp = (rightValue + "").replace(/，/g, ",").split(",");
    var result = true;
    angular.forEach(temp, function (one) {
      if (leftValue <= one) {
        result = false;
      }
    });
    return result;
  }
  if (op == "isNull") {
    return !leftValue;
  }
  if (op == "isNotNull") {
    return !!leftValue;
  }
  if (op == "contains") {
    return leftValue.indexOf(rightValue) >= 0;
  }
  if (op == "!contains") {
    return leftValue.indexOf(rightValue) < 0;
  }

  //TODO 其他的比较符
  return true;
}

function hqlMatch(instance, hql, filters) {
  //TODO 判断hql条件是否符合该instance，目前假定hql为简单模式的a='' and b=1形式
  if (hql) {
    var parts = hql.split(" and ");
    for (var i = 0; i < parts.length; i++) {
      //TODO 其他的比较符
      if (parts[i].indexOf(">=")) {

      } else if (parts[i].indexOf("<=")) {

      } else if (parts[i].indexOf("!=")) {

      } else if (parts[i].indexOf("=")) {
        var subParts = parts[i].split("=");
        if (subParts.length == 2 && !hqlPartMatch(instance[trim(subParts[0])], "=", subParts[1])) {
          return false;
        }
      }
    }
  }
  if (filters && filters.length) {
    for (var j = 0; j < filters.length; j++) {
      if (!hqlPartMatch(instance[filters[j].name], filters[j].op, filters[j].value)) {
        return false;
      }
    }
  }
  return true;
}

function getCategoryPropertyValue(category, propertyName, categoryViewRegistry) {
  var value = null;
  var categoryInfo = categoryViewRegistry.get(category.bindView || category.name);
  if (category.bindExt && category.bindExt.view && category.bindExt.view[propertyName]) {
    value = category.bindExt.view[propertyName];
  } else if (category.bindExt && category.bindExt[propertyName]) {
    value = category.bindExt[propertyName];
  } else if (categoryInfo && categoryInfo.objectViewConfig && categoryInfo.objectViewConfig[propertyName]) {
    value = categoryInfo.objectViewConfig[propertyName];
  } else if (category[propertyName]) {
    value = category[propertyName];
  } else if (categoryInfo && categoryInfo.objectConfig && categoryInfo.objectConfig[propertyName]) {
    value = categoryInfo.objectConfig[propertyName];
  }
  return value;
}

function ipNumber(label) {
  if (!label) {
    return -1;
  }
  var parts = label.split(".");
  return parseInt(parts[0]) * 255 * 255 * 255 + parseInt(parts[1]) * 255 * 255 + parseInt(parts[2]) * 255 + parseInt(parts[3]);
}

function rootUrl(url) {
  if (url && startsWith(url, "/")) {
    return url.substring(1);
  } else {
    return url;
  }
}

function mousePoint(event, elementWidth, elementHeight) {
  var heightGap = 60;
  var doc = document.documentElement;
  var docLeft = (window.pageXOffset || doc.scrollLeft) - (doc.clientLeft || 0);
  var docTop = (window.pageYOffset || doc.scrollTop) - (doc.clientTop || 0);
  var docWidth = doc.clientWidth + docLeft;
  var docHeight = doc.clientHeight + docTop;
  var totalWidth = elementWidth + event.pageX;
  var totalHeight = elementHeight + event.pageY;
  var left = Math.max(event.pageX - docLeft, 0);
  var top = Math.max(event.pageY - docTop, 0);

  if (totalWidth > docWidth) {
    left = left - (totalWidth - docWidth);
  }

  if (totalHeight + heightGap > docHeight) {
    top = top - (totalHeight + heightGap - docHeight);
  }
  return {x: left, y: top};
}

/**
 * 输入持续时间毫秒数,返回秩序时间中文描述
 * @param duration
 * @returns {string}
 * @author qiaobaoxin
 */
function duration(durationLong) {
  if (durationLong === 0) {
    return "0秒";
  }
  var s = parseInt(durationLong / 1000);//秒
  var m = parseInt(s / 60)//分
  s = s - 60 * m;
  var h = parseInt(m / 60)//小时
  m = m - 60 * h;
  var d = parseInt(h / 24)//天
  h = h - 24 * d;
  var durationStr = "";
  if (s > 0) {
    durationStr = s + "秒" + durationStr;
  }
  if (m > 0) {
    durationStr = m + "分" + durationStr;
  }
  if (h > 0) {
    durationStr = h + "小时" + durationStr;
  }
  if (d > 0) {
    durationStr = d + "天" + durationStr;
  }
  return durationStr;
}

/**
 * 将Message对象变成Message字符串
 * @param msg Message对象
 * @returns {*} Message字符串
 */
function errorMessage(msg) {
  var message = msg;
  if (!msg) {
    message = "";
  } else if (typeof msg == 'object') {
    if (msg.data) {
      message = typeof msg.data == 'object' ? msg.data.message : msg.data;
    } else if (msg.message) {
      message = msg.message;
    } else {
      message = JSON.stringify(msg);
    }
  }
  return message;
}

function isIE() {
  if (!!window.ActiveXObject || "ActiveXObject" in window)
    return true;
  else
    return false;
}

var ctx = document.createElement('canvas').getContext('2d');

function fitWidth(input, width) {
  // return input;
  if (ctx.measureText(input).width <= width) {
    return input;
  }
  var last;
  for (var i = 0; i < input.length; i++) {
    if (ctx.measureText(input.substring(0, i) + "...").width > width) {
      break;
    }
    last = input.substring(0, i) + "...";
  }
  return last;
}

function trimInstanceSystemProperties(one) {
  delete one.id;
  delete one.createPassportId;
  delete one.createTime;
  delete one.createUser;
  delete one.createVersion;
  delete one.revision;
  delete one.tenantId;
  delete one.updatePassportId;
  delete one.updateTime;
  delete one.updateUser;
  delete one._instance_change_associations;
  delete one._instance_changes;
}

var serviceCache = {};

function setService(name, service) {
  serviceCache[name] = service;
}

function getService(name) {
  return serviceCache[name];
}

function base64() {

  // private property
  var _keyStr = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";

  this.encode = function (input) {
    var output = "";
    var chr1, chr2, chr3, enc1, enc2, enc3, enc4;
    var i = 0;
    input = _utf8_encode(input);
    while (i < input.length) {
      chr1 = input.charCodeAt(i++);
      chr2 = input.charCodeAt(i++);
      chr3 = input.charCodeAt(i++);
      enc1 = chr1 >> 2;
      enc2 = ((chr1 & 3) << 4) | (chr2 >> 4);
      enc3 = ((chr2 & 15) << 2) | (chr3 >> 6);
      enc4 = chr3 & 63;
      if (isNaN(chr2)) {
        enc3 = enc4 = 64;
      } else if (isNaN(chr3)) {
        enc4 = 64;
      }
      output = output +
        _keyStr.charAt(enc1) + _keyStr.charAt(enc2) +
        _keyStr.charAt(enc3) + _keyStr.charAt(enc4);
    }
    return output;
  };

  this.decode = function (input) {
    var output = "";
    var chr1, chr2, chr3;
    var enc1, enc2, enc3, enc4;
    var i = 0;
    input = input.replace(/[^A-Za-z0-9\+\/\=]/g, "");
    while (i < input.length) {
      enc1 = _keyStr.indexOf(input.charAt(i++));
      enc2 = _keyStr.indexOf(input.charAt(i++));
      enc3 = _keyStr.indexOf(input.charAt(i++));
      enc4 = _keyStr.indexOf(input.charAt(i++));
      chr1 = (enc1 << 2) | (enc2 >> 4);
      chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
      chr3 = ((enc3 & 3) << 6) | enc4;
      output = output + String.fromCharCode(chr1);
      if (enc3 !== 64) {
        output = output + String.fromCharCode(chr2);
      }
      if (enc4 !== 64) {
        output = output + String.fromCharCode(chr3);
      }
    }
    output = _utf8_decode(output);
    return output;
  };

  // private method for UTF-8 encoding
  function _utf8_encode(string) {
    string = string.replace(/\r\n/g, "\n");
    var utftext = "";
    for (var n = 0; n < string.length; n++) {
      var c = string.charCodeAt(n);
      if (c < 128) {
        utftext += String.fromCharCode(c);
      } else if ((c > 127) && (c < 2048)) {
        utftext += String.fromCharCode((c >> 6) | 192);
        utftext += String.fromCharCode((c & 63) | 128);
      } else {
        utftext += String.fromCharCode((c >> 12) | 224);
        utftext += String.fromCharCode(((c >> 6) & 63) | 128);
        utftext += String.fromCharCode((c & 63) | 128);
      }

    }
    return utftext;
  }

  // private method for UTF-8 decoding
  function _utf8_decode(utftext) {
    var string = "";
    var i = 0;
    var c, c1, c2, c3 = 0;
    while (i < utftext.length) {
      c = utftext.charCodeAt(i);
      if (c < 128) {
        string += String.fromCharCode(c);
        i++;
      } else if ((c > 191) && (c < 224)) {
        c2 = utftext.charCodeAt(i + 1);
        string += String.fromCharCode(((c & 31) << 6) | (c2 & 63));
        i += 2;
      } else {
        c2 = utftext.charCodeAt(i + 1);
        c3 = utftext.charCodeAt(i + 2);
        string += String.fromCharCode(((c & 15) << 12) | ((c2 & 63) << 6) | (c3 & 63));
        i += 3;
      }
    }
    return string;
  }

}

function copy(obj) {
  // return JSON.parse(JSON.stringify(obj))
    if(obj === null) return null
    if(typeof obj !== 'object') return obj;
    if(obj.constructor===Date) return new Date(obj);
    var newObj = new obj.constructor();  //保持继承链
    for (var key in obj) {
        if (obj.hasOwnProperty(key)) {   //不遍历其原型链上的属性
            var val = obj[key];
            newObj[key] = typeof val === 'object' ? copy(val) : val;
        }
    }
    return newObj;
}

function orderBy(source,orders,type) {
  if(source instanceof Array && orders instanceof Array && orders.length > 0){
    var ordersc = orders.concat([]);
    console.log('ordersc is : '+ordersc);
    var sorttype = type || 'asc';
    grouporder(source,orders,sorttype);
    return source;
  }else {
    return source;
  }
}

function grouporder(source,orders,sorttype) {
  source.sort(function (a,b) {
    var convertA = a[orders[0]];
    var convertB = b[orders[0]];
    if(typeof convertA == 'string' && typeof  convertB == 'string'){
      if(sorttype.toUpperCase() == 'ASC'){
        return convertA.localeCompare(convertB);
      }else {
        return convertB.localeCompare(convertA);
      }
    }else {
      if(sorttype.toUpperCase() == 'ASC'){
        return convertA - convertB;
      }else {
        return convertB - convertA;
      }
    }
  })
}

/**
 * 去除重复的数组
 * array 数组
 * property 根据哪个属性判断是否重复
 */
function arrayDeduplication(array,property) {
  var r = [];
  for (var i = 0, l = array.length; i < l; i++) {
    for (var j = i + 1; j < l; j++)
      if (array[i][property] === array[j][property]) j = ++i;
    r.push(array[i]);
  }
  return r;
}

export  default {
  setService,
  getService,
  hasError,
  isEmpty,
  isEmptyMap,
  trim,
  startsWith,
  endsWith,
  waitFor,
  waitFor2,
  convertData,
  convertDataType,
  stringToDate,
  timestampToString,
  secondsToString,
  getIndexFromList,
  getOneFromList,
  listAddAll,
  removeOneFromList,
  getAllFromList,
  removeAllFromList,
  buildDefaultListColumns,
  buildDefaultShowColumns,
  strExist,
  isArray,
  isRefDataType,
  isWeakRefDataType,
  isArrayDataType,
  getBaseDataType,
  getDataTypeLabel,
  validateFilter,
  filtersToHql,
  filtersToHqlNoVariable,
  filtersWhere,
  variableFilterToHql,
  groupsToHql,
  filtersToExp,
  groupsToExp,
  readonlyForm,
  copyForm,
  uuid,
  uuid2,
  checkInputByReg,
  createNextLabel,
  getNextSequence,
  Events,
  ipTrimZero,
  ipFillZero,
  isSubState,
  eq,
  getPieColor,
  getManySeriesColor,
  getSeriesColor,
  toAssocsByForm,
  jsonCopy,
  handleUrl,
  evalFunction,
  isPromise,
  hqlMatch,
  getCategoryPropertyValue,
  rootUrl,
  mousePoint,
  duration,
  errorMessage,
  isIE,
  fitWidth,
  ipLike,
  isIpAddress,
  isMac,
  parseIp,
  isEndIPGreaterThanStartIP,
  ipToInt,
  isInCIDR,
  isInIPRange,
  isIPInRanges,
  trimInstanceSystemProperties,
  base64,
  copy,
  orderBy,
  arrayDeduplication
};
