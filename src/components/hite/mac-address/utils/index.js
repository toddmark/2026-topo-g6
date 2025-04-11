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

  // 基础格式验证
  const isValidFormat = macPattern.test(value);

  // 增强验证：排除全0地址
  const isAllZero = /^(00[:-]?){5}00$|^0000\.0000\.0000$|^000000000000$/i.test(
    value
  );

  // 组播地址校验(第1字节最后1位为1)
  const firstByte = parseInt(value.substr(0, 2), 16);
  const isMulticast = !!(firstByte & 0x01);

  return isValidFormat && !isAllZero && !isMulticast;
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

// NEXT 当内容为"0"时，屏蔽输入
const checkError3 = ({ isfilterKeyCodes, isSelected, value }) =>
  !isfilterKeyCodes && !isSelected && value === "0";

// NEXT 当内容加输入的数字大于255时，屏蔽输入
const checkError4 = ({
  isfilterKeyCodes,
  isSelected,
  value,
  key,
  cursorPosition,
  Min = IPTHRESHOLD.Min,
  Max = IPTHRESHOLD.Max,
}) => {
  const newValue = insertString({
    index: cursorPosition,
    originalStr: value,
    insertStr: key,
  });

  // 增加MAC地址段长度校验
  const isOverLength = newValue.length > 2;

  // console.log(value, newValue);

  return (
    isOverLength ||
    (!isfilterKeyCodes &&
      !isSelected &&
      (getDecimalNumber(newValue) < Min || getDecimalNumber(newValue) > Max))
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
  const error1 = checkError1({
    Tab,
    Space,
    NumpadDecimal,
    NumpadComma,
    keyCode,
    value,
  });
  const error2 = checkError2(newValue);
  // const error3 = checkError3({ isfilterKeyCodes, isSelected, value });
  const error4 = checkError4({
    isfilterKeyCodes,
    isSelected,
    value,
    key,
    cursorPosition,
    Min,
    Max,
  });
  const error5 = checkError5({
    key,
    isfilterKeyCodes,
    value,
    ctrlKey,
    keyCode,
    KeyV,
  });

  // console.log(error1, error2, error4, error5);

  return error1 || error2 || error4 || error5;
};
