import { insertString } from "@/utils/index";
import { KEY_CODE, IPTHRESHOLD } from "./config";

export const getDecimalNumber = (value) => {
  return Number(`0x${value}`);
};

export const macValidator = ({ value }) => {
  // 支持以下格式：
  // 1. 标准格式：00:1A:2B:3C:4D:5E
  // 2. 带连字符：00-1A-2B-3C-4D-5E
  // 3. Cisco格式：001A.2B3C.4D5E
  // 4. 无分隔符：001A2B3C4D5E
  const macPattern =
    /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$|^([0-9A-Fa-f]{4}\.){2}[0-9A-Fa-f]{4}$|^[0-9A-Fa-f]{12}$/;

  return macPattern.test(value);
};

export const extractMacAddresses = (str) => {
  const macPattern =
    /([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})|([0-9A-Fa-f]{4}\.){2}[0-9A-Fa-f]{4}|([0-9A-Fa-f]{12})/gi;
  return str.match(macPattern) || [];
};

export const extractIPAddresses = ({ text, type }) => {
  const result = extractMacAddresses(text);
  return result;
};

export const splitMacAddress = ({ mac }) => {
  // 检查分隔符是 `:` 还是 `-`
  const separator = mac.includes(":") ? ":" : "-";
  // 按分隔符分割并返回数组
  return mac.split(separator);
};

export const getCursorPosition = (el) => {
  let cursorPos = 0;
  let selectRange = null;
  /* istanbul ignore if */
  if (document?.selection) {
    selectRange = document?.selection?.createRange();
    selectRange?.moveStart("character", -el.value.length);
    cursorPos = selectRange?.text?.length;
  }
  /* istanbul ignore if */
  if (el.selectionStart || el.selectionStart === "0") {
    cursorPos = el.selectionStart;
  }

  return cursorPos;
};

const checkError1 = ({
  Tab,
  Space,
  NumpadDecimal,
  NumpadComma,
  keyCode,
  value,
}) => [Tab, Space, NumpadDecimal, NumpadComma].includes(keyCode) && value;

// NEXT 屏蔽选中时，替换值大于255
const checkError2 = (newValue) => {
  if (newValue) {
    const decimalNumber = getDecimalNumber(newValue);
    return isNaN(decimalNumber) || decimalNumber > IPTHRESHOLD.Max;
  } else {
    return false;
  }
};

// NEXT 当内容长度大于2时，屏蔽输入
const checkError3 = ({ isfilterKeyCodes, isSelected, newValueStr }) => {
  // 增加MAC地址段长度校验
  const isOverLength = newValueStr.length > 2;

  return !isfilterKeyCodes && !isSelected && isOverLength;
};

// NEXT 当内容加输入的数字大于255时，屏蔽输入
const checkError4 = ({
  isfilterKeyCodes,
  isSelected,
  Min = IPTHRESHOLD.Min,
  Max = IPTHRESHOLD.Max,
  newValueStr,
}) => {
  return (
    !isfilterKeyCodes &&
    !isSelected &&
    newValueStr.length === 2 &&
    (getDecimalNumber(newValueStr) < Min || getDecimalNumber(newValueStr) > Max)
  );
};

// NEXT 屏蔽非十六进制数字键
const checkError5 = ({ key, isfilterKeyCodes, ctrlKey, keyCode, KeyV }) => {
  // 允许的字符：0-9、a-f、A-F
  const isHexChar = /^[0-9A-Fa-f]$/.test(key);

  return !isHexChar && !isfilterKeyCodes && !(ctrlKey && keyCode === KeyV);
};

export const isError = ({
  key,
  value,
  isSelected,
  isfilterKeyCodes,
  ctrlKey,
  keyCode,
  newValue,
  cursorPosition,
  Min,
  Max,
}) => {
  const { Tab, Space, NumpadDecimal, NumpadComma, KeyV } = KEY_CODE;
  const newValueStr = insertString({
    index: cursorPosition,
    originalStr: value,
    insertStr: key,
  });

  const error1 = checkError1({
    Tab,
    Space,
    NumpadDecimal,
    NumpadComma,
    keyCode,
    value,
  });
  const error2 = checkError2(newValue);
  const error3 = checkError3({ isfilterKeyCodes, isSelected, newValueStr });
  const error4 = checkError4({
    isfilterKeyCodes,
    isSelected,
    Min,
    Max,
    newValueStr,
  });
  const error5 = checkError5({
    key,
    isfilterKeyCodes,
    value,
    ctrlKey,
    keyCode,
    KeyV,
  });

  // console.log(error1, error2, error3, error4, error5);

  return error1 || error2 || error3 || error4 || error5;
};
