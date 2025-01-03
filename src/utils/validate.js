/**
 * Created by PanJiaChen on 16/11/18.
 */

/**
 * @param {string} path
 * @returns {Boolean}
 */
export function isExternal(path) {
  return /^(https?:|mailto:|tel:)/.test(path);
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validUsername(str) {
  const valid_map = ["admin", "editor"];
  return valid_map.indexOf(str.trim()) >= 0;
}

/**
 * @param {string} url
 * @returns {Boolean}
 */
export function validURL(url) {
  const reg =
    /^(https?|ftp):\/\/([a-zA-Z0-9.-]+(:[a-zA-Z0-9.&%$-]+)*@)*((25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]?)(\.(25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])){3}|([a-zA-Z0-9-]+\.)*[a-zA-Z0-9-]+\.(com|edu|gov|int|mil|net|org|biz|arpa|info|name|pro|aero|coop|museum|[a-zA-Z]{2}))(:[0-9]+)*(\/($|[a-zA-Z0-9.,?'\\+&%$#=~_-]+))*$/;
  return reg.test(url);
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validLowerCase(str) {
  const reg = /^[a-z]+$/;
  return reg.test(str);
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validUpperCase(str) {
  const reg = /^[A-Z]+$/;
  return reg.test(str);
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validAlphabets(str) {
  const reg = /^[A-Za-z]+$/;
  return reg.test(str);
}

/**
 * @param {string} email
 * @returns {Boolean}
 */
export function validEmail(email) {
  const reg =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return reg.test(email);
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function isString(str) {
  if (typeof str === "string" || str instanceof String) {
    return true;
  }
  return false;
}

/**
 * @param {Array} arg
 * @returns {Boolean}
 */
export function isArray(arg) {
  if (typeof Array.isArray === "undefined") {
    return Object.prototype.toString.call(arg) === "[object Array]";
  }
  return Array.isArray(arg);
}

const hasConsecutiveNumbers = (value) => {
  for (let i = 0; i < value.length - 2; i++) {
    if (
      /\d/.test(value[i]) &&
      /\d/.test(value[i + 1]) &&
      /\d/.test(value[i + 2])
    ) {
      if (
        (parseInt(value[i + 1]) === parseInt(value[i]) + 1 &&
          parseInt(value[i + 2]) === parseInt(value[i + 1]) + 1) ||
        (parseInt(value[i + 1]) === parseInt(value[i]) - 1 &&
          parseInt(value[i + 2]) === parseInt(value[i + 1]) - 1)
      ) {
        return true;
      }
    }
  }
  return false;
};

export const validatePassword = (rule, value, callback) => {
  const errors =
    "密码要求8-20位,含有大写字母、小写字母和特殊字符,且不能有连续数字";
  let hasError = false;
  if (value.length < 8) {
    hasError = true;
  } else if (value.length > 20) {
    hasError = true;
  } else if (!/[A-Z]/.test(value)) {
    hasError = true;
  } else if (!/[a-z]/.test(value)) {
    hasError = true;
  } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
    hasError = true;
  } else if (hasConsecutiveNumbers(value)) {
    hasError = true;
  }
  if (hasError) {
    callback(new Error(errors));
  } else {
    callback();
  }
};

export const validatePwdExpired = (rule, value, callback) => {
  if (value) {
    const now = Date.now();
    const valTs = new Date(value);
    const away = valTs - now;

    if (away > 0) {
      callback();
    } else {
      callback("过期时间要大于当前时间");
    }
  } else {
    callback();
  }
};
