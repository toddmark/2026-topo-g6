/**
 * Created by PanJiaChen on 16/11/18.
 */
import router from "@/router/index";
import store from "@/store/index";
import utils from "@/utils/utils";
const { uuid } = utils;
export const supportSpeechSynthesis = "speechSynthesis" in window;

/**
 * Parse the time to string
 * @param {(Object|string|number)} time
 * @param {string} cFormat
 * @returns {string | null}
 */
export function parseTime(time, cFormat) {
  if (arguments.length === 0 || !time) {
    return null
  }
  const format = cFormat || '{y}-{m}-{d} {h}:{i}:{s}'
  let date
  if (typeof time === 'object') {
    date = time
  } else {
    if ((typeof time === 'string')) {
      if ((/^[0-9]+$/.test(time))) {
        // support "1548221490638"
        time = parseInt(time)
      } else {
        // support safari
        // https://stackoverflow.com/questions/4310953/invalid-date-in-safari
        time = time.replace(new RegExp(/-/gm), '/')
      }
    }

    if ((typeof time === 'number') && (time.toString().length === 10)) {
      time = time * 1000
    }
    date = new Date(time)
  }
  const formatObj = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay()
  }
  const time_str = format.replace(/{([ymdhisa])+}/g, (result, key) => {
    const value = formatObj[key]
    // Note: getDay() returns 0 on Sunday
    if (key === 'a') { return ['日', '一', '二', '三', '四', '五', '六'][value ] }
    return value.toString().padStart(2, '0')
  })
  return time_str
}


export function convertSeconds(seconds) {
  if (Number.isNaN(seconds)) {
    return seconds;
  }

  seconds = Math.round(seconds / 1000);
  var days = Math.floor(seconds / 86400);
  var hours = Math.floor((seconds % 86400) / 3600);
  var minutes = Math.floor((seconds % 3600) / 60);
  var remainingSeconds = seconds % 60;
  let result = "";
  if (days > 0) {
    result += days + "天";
  }
  if (hours > 0) {
    result += hours + "小时";
  }
  if (minutes > 0) {
    result += minutes + "分钟";
  }
  if (remainingSeconds > 0) {
    result += remainingSeconds + "秒";
  }
  return result;
}

/**
 * @param {number} time
 * @param {string} option
 * @returns {string}
 */
export function formatTime(time, option) {
  if (('' + time).length === 10) {
    time = parseInt(time) * 1000
  } else {
    time = +time
  }
  const d = new Date(time)
  const now = Date.now()

  const diff = (now - d) / 1000

  if (diff < 30) {
    return '刚刚'
  } else if (diff < 3600) {
    // less 1 hour
    return Math.ceil(diff / 60) + '分钟前'
  } else if (diff < 3600 * 24) {
    return Math.ceil(diff / 3600) + '小时前'
  } else if (diff < 3600 * 24 * 2) {
    return '1天前'
  }
  if (option) {
    return parseTime(time, option)
  } else {
    return (
      d.getMonth() +
      1 +
      '月' +
      d.getDate() +
      '日' +
      d.getHours() +
      '时' +
      d.getMinutes() +
      '分'
    )
  }
}

/**
 * @param {string} url
 * @returns {Object}
 */
export function getQueryObject(url) {
  url = url == null ? window.location.href : url
  const search = url.substring(url.lastIndexOf('?') + 1)
  const obj = {}
  const reg = /([^?&=]+)=([^?&=]*)/g
  search.replace(reg, (rs, $1, $2) => {
    const name = decodeURIComponent($1)
    let val = decodeURIComponent($2)
    val = String(val)
    obj[name] = val
    return rs
  })
  return obj
}

/**
 * @param {string} input value
 * @returns {number} output value
 */
export function byteLength(str) {
  // returns the byte length of an utf8 string
  let s = str.length
  for (var i = str.length - 1; i >= 0; i--) {
    const code = str.charCodeAt(i)
    if (code > 0x7f && code <= 0x7ff) s++
    else if (code > 0x7ff && code <= 0xffff) s += 2
    if (code >= 0xDC00 && code <= 0xDFFF) i--
  }
  return s
}

export function getArray(data, defaultValue = []) {
  return Array.isArray(data) ? data : defaultValue;
}

export function isObject(data) {
  return Object.prototype.toString.call(data) === '[object Object]';
}

export function getObject(data, defaultValue = {}) {
  return isObject(data) ? data : defaultValue;
}

export function getString(data, defaultValue = "") {
  return typeof data === "string" ? data : defaultValue;
}

export function getAllSubstrings({ str, sort }) {
  const substrings = [];
  const length = str.length;

  for (let i = 0; i < length; i++) {
    for (let j = i + 1; j <= length; j++) {
      substrings.push(str.substring(i, j));
    }
  }

  if (sort === "desc") {
    substrings.sort((a, b) => b.length - a.length);
  } else if (sort === "asc") {
    substrings.sort((a, b) => a.length - b.length);
  }

  return substrings;
}

export function isSystemUpTime({ indicatorName, itemName }) {
  const SYSTEM_UP_TIME = "system.upTime";
  return SYSTEM_UP_TIME === `${indicatorName}.${itemName}`;
};

export function getPicUrl(code) {
  code = getString(code).trim();

  if (code != null && code != "") {
    return code.includes("static") ? code : getUrlByCode(code);
  }
}

window.$getPicUrl = getPicUrl;

export function getUrlByCode(code) {
  if (code != null && code != "") {
    return $addVersionOnUrl(`ops/api/v1/icon/download/${code}`);
  }
}
window.$getUrlByCode = getUrlByCode;

export function addVersionOnUrl(url) {
  url = getString(url).trim();

  let sign = url.indexOf("?") > -1 ? "&" : "?";

  url += `${sign}v=${PRO_VERSION}`;

  return url;
}
window.$addVersionOnUrl = addVersionOnUrl;

export function tryParse(jsonString, defaultValue = {}, ifShowErr = true) {
  try {
    return JSON.parse(jsonString);
  } catch (err) {
    if (ifShowErr) {
      console.error(err);
    }

    return defaultValue;
  }
}

export function getNumber(data, defaultValue = 0) {
  return typeof data === "number" && !isNaN(data) ? data : defaultValue;
}

export function toPureNumber({ value }) {
  // 如果已经是数字类型，直接返回
  if (typeof value === "number") {
    return value;
  }

  // 如果是字符串
  if (typeof value === "string") {
    // 检查是否是纯数字字符串（可选的正负号开头，后跟数字）
    if (/^[-+]?\d+$/.test(value)) {
      return parseInt(value, 10);
    }

    // 如果不是纯数字字符串，尝试用parseInt转换
    const parsed = parseInt(value, 10);
    // 检查parseInt的结果是否是有效的数字
    if (!isNaN(parsed)) {
      return parsed;
    }
  }

  // 其他情况返回NaN或根据需求返回默认值
  return NaN; // 或者可以返回0或其他默认值
}

export function extractNumbers(str) {
  str = getString();
  // 使用正则表达式移除非数字字符
  return str.replace(/[^\d]/g, "");
};

export function getDecimalPlaces(args = {}) {
  const { num, defaultFractionDigits = 2 } = args;
  // 处理非数字输入
  if (typeof num !== "number" || isNaN(num)) {
    return defaultFractionDigits;
  }

  // 处理0和整数情况
  if (num === 0 || !isFinite(num)) {
    return defaultFractionDigits;
  }

  // 转换为字符串（保留符号）
  let str = num.toString();

  // 处理科学计数法
  if (str.includes("e")) {
    const match = str.match(/^([-]?\d)\.?(\d*)e-(\d+)$/);
    if (match) {
      const [, sign, integer, fraction, exponent] = match;
      const absInteger = integer.replace("-", "");
      const zeros = Math.max(
        0,
        parseInt(exponent) - (fraction ? fraction.length : 0) - 1
      );
      str = `${sign || ""}0.${"0".repeat(zeros)}${absInteger}${fraction || ""}`;
    }
  }

  // 使用正则表达式匹配小数部分
  const decimalMatch = str.match(/\.(\d+)/);
  if (!decimalMatch) return defaultFractionDigits;

  const decimalPart = decimalMatch[1];

  // 匹配前导零和第一个非零数字
  const leadingZeroMatch = decimalPart.match(/^(0*)([1-9](\d*))?/);
  if (!leadingZeroMatch || !leadingZeroMatch[2]) return defaultFractionDigits;

  const leadingZeros = leadingZeroMatch[1].length;
  const afterFirstNonZero = leadingZeroMatch[3] || "";

  // 计算有效数字长度（最多取2位）
  const significantDigits = Math.min(2, afterFirstNonZero.length + 1);

  // 总保留位数 = 前导零个数 + 有效数字长度
  return leadingZeros + significantDigits;
}

export function splitString({
  data,
  symbol = ",",
  isTrim = true,
  defaultValue = [],
} = {}) {
  data = getString(data);
  if (data.length > 0) {
    data = data.split(symbol);
    if (isTrim) {
      data = data.map((item) => item.trim());
    }
  } else {
    data = defaultValue;
  }

  return data;
}

export function filterBetweenArrays(params = {}) {
  const { array, excludeArrays, key = "id" } = params;
  const excludeMap = list2Map({ list: excludeArrays, key });
  const filteredArray = array.filter((item) => !excludeMap.has(item[key]));

  return filteredArray;
}

export function deduplicate ({ list, key = "value" }) {
  const map = new Map();

  return list.filter((item) => {
    const isExist = map.get(item[key]);

    if (!isExist) {
      map.set(item[key], true);
    }

    return !isExist;
  });
}

export const addIdToArrayItem = (arr, key = "_id") => {
  return arr.map((item) => {
    return {
      ...item,
      ...{
        [key]: uuid(),
      },
    };
  });
};

export const deleteIdToArrayItem = (arr, key = "_id") => {
  return arr.map((item) => {
    const { ...newItem } = item;
    delete newItem[key];
    return newItem;
  });
};

export const getEnum = (name) => {
  const dictionaryCache = store.getters.dictionaryInfo;
  return dictionaryCache[name];
}

export function trimString(data) {
  data = getString(data);
  return data.trim();
}

export function insertString({ index, originalStr, insertStr }) {
  // 将字符串转换为数组，然后在指定位置插入新字符串
  const arr = [...originalStr];
  arr.splice(index, 0, insertStr);
  return arr.join("");
}

export function callFunction(func, defaultValue) {
  if (typeof func === "function") {
    defaultValue = func();
  }

  return defaultValue;
}

export function joinArray({ data, symbol = ",", filterEmpty = false } = {}) {
  data = getArray(data);

  if (filterEmpty) {
    data = data.filter((item) => item !== "" && item != null);
  }

  return data.join(symbol);
}

export function copySampleArray(data) {
  data = getArray(data);
  return JSON.parse(JSON.stringify(data));
}

export function copyObject(data) {
  if (window.structuredClone) {
    return structuredClone(data);
  }
  return JSON.parse(JSON.stringify(data));
}

export function list2Map({ list, key }) {
  return list.reduce((map, item) => {
    map.set(item[key], item);
    return map;
  }, new Map());
}


/**
 * @param {Array} actual
 * @returns {Array}
 */
export function cleanArray(actual) {
  const newArray = []
  for (let i = 0; i < actual.length; i++) {
    if (actual[i]) {
      newArray.push(actual[i])
    }
  }
  return newArray
}

/**
 * @param {Object} json
 * @returns {Array}
 */
export function param(json) {
  if (!json) return ''
  return cleanArray(
    Object.keys(json).map(key => {
      if (json[key] === undefined) return ''
      return encodeURIComponent(key) + '=' + encodeURIComponent(json[key])
    })
  ).join('&')
}

/**
 * @param {string} url
 * @returns {Object}
 */
export function param2Obj(url) {
  const search = decodeURIComponent(url.split('?')[1]).replace(/\+/g, ' ')
  if (!search) {
    return {}
  }
  const obj = {}
  const searchArr = search.split('&')
  searchArr.forEach(v => {
    const index = v.indexOf('=')
    if (index !== -1) {
      const name = v.substring(0, index)
      const val = v.substring(index + 1, v.length)
      obj[name] = val
    }
  })
  return obj
}

/**
 * @param {string} val
 * @returns {string}
 */
export function html2Text(val) {
  const div = document.createElement('div')
  div.innerHTML = val
  return div.textContent || div.innerText
}

export function isNotEmptyStrOrNull(data) {
  return !isEmptyStrOrNull(data);
}

/**
 * Merges two objects, giving the last one precedence
 * @param {Object} target
 * @param {(Object|Array)} source
 * @returns {Object}
 */
export function objectMerge(target, source) {
  if (typeof target !== 'object') {
    target = {}
  }
  if (Array.isArray(source)) {
    return source.slice()
  }
  Object.keys(source).forEach(property => {
    const sourceProperty = source[property]
    if (typeof sourceProperty === 'object') {
      target[property] = objectMerge(target[property], sourceProperty)
    } else {
      target[property] = sourceProperty
    }
  })
  return target
}

export function path2Value({ obj, path }) {
  return path.split(".").reduce((acc, key) => {
    return acc && acc[key] != null ? acc[key] : null;
  }, obj);
}

function preprocessTextForSpeech({ text }) {
  // 针对大写字母串进行处理，防止它们被当作一个单词
  return text.replace(/[A-Z]+/g, (match) => {
    return match.split("").join(" "); // 将大写字母分开处理
  });
}

export function getUtterance(args = {}) {
  const { text, lang = "zh-CN", volume = 5, rate = 1, pitch = 1 } = args;

  const utterance = new SpeechSynthesisUtterance(
    preprocessTextForSpeech({ text })
  );
  utterance.lang = lang; // 设置语言
  utterance.volume = volume; // 设置音量
  utterance.rate = rate; // 设置速率
  utterance.pitch = pitch; // 设置音调

  const voices = window.speechSynthesis.getVoices();
  const filteredVoices = voices.filter(
    (voice) => voice.lang === "zh-CN" && voice.localService === true
  );
  const defaultVoice = filteredVoices.find((voice) => voice.default);
  const selectedVoice = defaultVoice || filteredVoices[0];
  utterance.voice = selectedVoice;

  return utterance;
}

/**
 * @param {HTMLElement} element
 * @param {string} className
 */
export function toggleClass(element, className) {
  if (!element || !className) {
    return
  }
  let classString = element.className
  const nameIndex = classString.indexOf(className)
  if (nameIndex === -1) {
    classString += '' + className
  } else {
    classString =
      classString.substr(0, nameIndex) +
      classString.substr(nameIndex + className.length)
  }
  element.className = classString
}

/**
 * @param {string} type
 * @returns {Date}
 */
export function getTime(type) {
  if (type === 'start') {
    return new Date().getTime() - 3600 * 1000 * 24 * 90
  } else {
    return new Date(new Date().toDateString())
  }
}

/**
 * @param {Function} func
 * @param {number} wait
 * @param {boolean} immediate
 * @return {*}
 */
export function debounce(func, wait, immediate) {
  let timeout, args, context, timestamp, result

  const later = function() {
    // 据上一次触发时间间隔
    const last = +new Date() - timestamp

    // 上次被包装函数被调用时间间隔 last 小于设定时间间隔 wait
    if (last < wait && last > 0) {
      timeout = setTimeout(later, wait - last)
    } else {
      timeout = null
      // 如果设定为immediate===true，因为开始边界已经调用过了此处无需调用
      if (!immediate) {
        result = func.apply(context, args)
        if (!timeout) context = args = null
      }
    }
  }

  return function(...args) {
    context = this
    timestamp = +new Date()
    const callNow = immediate && !timeout
    // 如果延时不存在，重新设定延时
    if (!timeout) timeout = setTimeout(later, wait)
    if (callNow) {
      result = func.apply(context, args)
      context = args = null
    }

    return result
  }
}

/**
 * This is just a simple version of deep copy
 * Has a lot of edge cases bug
 * If you want to use a perfect deep copy, use lodash's _.cloneDeep
 * @param {Object} source
 * @returns {Object}
 */
export function deepClone(source) {
  if (!source && typeof source !== 'object') {
    throw new Error('error arguments', 'deepClone')
  }
  const targetObj = source.constructor === Array ? [] : {}
  Object.keys(source).forEach(keys => {
    if (source[keys] && typeof source[keys] === 'object') {
      targetObj[keys] = deepClone(source[keys])
    } else {
      targetObj[keys] = source[keys]
    }
  })
  return targetObj
}

// 判断当前分辨率是不是低至1024X768
export function isLowResolution() {
  const width = window.screen.width;
  const height = window.screen.height;

  // 检查分辨率是否低于或等于1024x768
  const lowResolution = width <= 1024 && height <= 768;

  return lowResolution;
}

/**
 * @param {Array} arr
 * @returns {Array}
 */
export function uniqueArr(arr) {
  return Array.from(new Set(arr))
}

/**
 * @returns {string}
 */
export function createUniqueString() {
  const timestamp = +new Date() + ''
  const randomNum = parseInt((1 + Math.random()) * 65536) + ''
  return (+(randomNum + timestamp)).toString(32)
}

/**
 * Check if an element has a class
 * @param {HTMLElement} elm
 * @param {string} cls
 * @returns {boolean}
 */
export function hasClass(ele, cls) {
  return !!ele.className.match(new RegExp('(\\s|^)' + cls + '(\\s|$)'))
}

/**
 * Add class to element
 * @param {HTMLElement} elm
 * @param {string} cls
 */
export function addClass(ele, cls) {
  if (!hasClass(ele, cls)) ele.className += ' ' + cls
}

/**
 * Remove class from element
 * @param {HTMLElement} elm
 * @param {string} cls
 */
export function removeClass(ele, cls) {
  if (hasClass(ele, cls)) {
    const reg = new RegExp('(\\s|^)' + cls + '(\\s|$)')
    if(ele.className){
      ele.className = ele.className.replace(reg, ' ')
    }
  }
}

export function removeElement(element) {
  if (element && element.parentNode) {
    element.parentNode.removeChild(element);
  }
}

export function sortTime(args = {}) {
  const { type = "asc", a, b, key = "collectorTime" } = args;

  const aTime = getNumber(a[key]);
  const bTime = getNumber(b[key]);

  if (type === "asc") {
    return aTime - bTime;
  } else {
    return bTime - aTime;
  }
}

export function toLoginPage (args = {}) {
  console.log('1')
  const { query = {} } = args;
  const { href } = router.resolve({ path: '/login', query });
  store.dispatch("app/setLoginPageShowing", false);
  window.location.href = `${location.origin}/${href}`;
  location.reload();
}

/* 进入全屏 */
export function requestFullScreen(element = document.documentElement) {
  if (element.requestFullscreen) {
    element.requestFullscreen()
  } else if (element.mozRequestFullScreen) {
    element.mozRequestFullScreen()
  } else if (element.webkitRequestFullscreen) {
    element.webkitRequestFullscreen()
  } else if (element.msRequestFullscreen) {
    element.msRequestFullscreen()
  }
}
/* 退出全屏 */
export function exitFullscreen() {
  if (document.exitFullscreen) {
    document.exitFullscreen()
  } else if (document.mozCancelFullScreen) {
    document.mozCancelFullScreen()
  } else if (document.webkitExitFullscreen) {
    document.webkitExitFullscreen()
  }
}

export function isEmptyStrOrNull(value) {
  return value == null || value === "";
};

export function getToRouteName(args = {}) {
  const { to } = args;

  if (typeof to === "string") {
    return to;
  }

  return to.name;
}

export function getToRouteParamsAndQuery(args = {}) {
  const result = {
    params: {},
    query: {},
  };

  const { to } = args;

  if (typeof to === "string") {
    return result;
  }

  result.params = to.params;
  result.query = to.query;

  return result;
}

export function timeoutPromise(params = {}) {
  const { timeout = 0 } = params;

  return new Promise((resolve) => {
    let timer = setTimeout(() => {
      resolve();
      clearTimeout(timer);
      timer = null;
    }, timeout);
  });
}

export function replacePrefix(args = {}) {
  const { original = "", search = "", replacement = "" } = args;
  const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`^(${escaped})(.*)`);
  return original.replace(regex, replacement + "$2");
}

export function waitEventLoop(fn) {
  let isFirstEventLoop = false;

  timeoutPromise().then(() => {
    isFirstEventLoop = true;
  });

  return function (...args) {
    const context = this;

    if (isFirstEventLoop) {
      fn.apply(context, args);
    }
  };
}

export function removeEmoji(str) {
  // 匹配 Unicode 中的 emoji 范围，将其替换为空字符串
  return str.replace(
    /[\u{1F300}-\u{1F5FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{2300}-\u{23FF}\u{2B50}\u{2B55}\u{3030}\u{303D}\u{3297}\u{3299}\u{1F004}\u{1F0CF}\u{1F170}-\u{1F251}\u{1F300}-\u{1F3F7}\u{1F400}-\u{1F4FD}\u{1F500}-\u{1F644}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F773}\u{1F780}-\u{1F7D8}\u{1F7E0}-\u{1F7EB}\u{1F7F0}-\u{1F7FC}\u{1F800}-\u{1F80B}\u{1F810}-\u{1F847}\u{1F850}-\u{1F859}\u{1F860}-\u{1F887}\u{1F890}-\u{1F8AD}\u{1F900}-\u{1F90B}\u{1F910}-\u{1F96B}\u{1F980}-\u{1F991}\u{1F9C0}-\u{1F9C2}\u{1F9D0}-\u{1F9FF}]/gu,
    ""
  );
}

/**
 * 比较两个IP地址的大小
 * @param {string} ipA - 第一个IP地址
 * @param {string} ipB - 第二个IP地址
 * @returns {number} - 返回负数表示ipA < ipB，返回0表示相等，返回正数表示ipA > ipB
 */
export function compareIp(ipA, ipB) {
  const aParts = ipA.split('.').map(Number);
  const bParts = ipB.split('.').map(Number);
  for (let i = 0; i < 4; i++) {
    if (aParts[i] !== bParts[i]) {
      return aParts[i] - bParts[i];
    }
  }
  return 0;
}
