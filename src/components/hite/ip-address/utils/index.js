import { insertString } from "@/utils/index";
import { KEY_CODE, IPTHRESHOLD } from "./config";

export const isIP6 = (str) => /^IPv6$/i.test(str);
export const isIP4 = (str) => /^IPv4$/i.test(str);
export const ipValidator = ({ value, type }) => {
  let result = true;

  if (type) {
    if (isIP6(type)) {
      result =
        /^(((([\da-fA-F]{1,4}):){7}([\da-fA-F]{1,4}))|(((([\da-fA-F]{1,4}):){1,7}:)|((([\da-fA-F]{1,4}):){6}:([\da-fA-F]{1,4}))|((([\da-fA-F]{1,4}):){5}:(([\da-fA-F]{1,4}):)?([\da-fA-F]{1,4}))|((([\da-fA-F]{1,4}):){4}:(([\da-fA-F]{1,4}):){0,2}([\da-fA-F]{1,4}))|((([\da-fA-F]{1,4}):){3}:(([\da-fA-F]{1,4}):){0,3}([\da-fA-F]{1,4}))|((([\da-fA-F]{1,4}):){2}:(([\da-fA-F]{1,4}):){0,4}([\da-fA-F]{1,4}))|((([\da-fA-F]{1,4}):){1}:(([\da-fA-F]{1,4}):){0,5}([\da-fA-F]{1,4}))|(::(([\da-fA-F]{1,4}):){0,6}([\da-fA-F]{1,4}))|(::([\da-fA-F]{1,4})?))|(((([\da-fA-F]{1,4}):){6}(((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5]))\.){3}((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5])))|((([\da-fA-F]{1,4}):){5}:(((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5]))\.){3}((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5])))|((([\da-fA-F]{1,4}):){4}:(([\da-fA-F]{1,4}):)?(((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5]))\.){3}((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5])))|((([\da-fA-F]{1,4}):){3}:(([\da-fA-F]{1,4}):){0,2}(((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5]))\.){3}((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5])))|((([\da-fA-F]{1,4}):){2}:(([\da-fA-F]{1,4}):){0,3}(((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5]))\.){3}((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5])))|(([\da-fA-F]{1,4})::(([\da-fA-F]{1,4}):){0,4}(((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5]))\.){3}((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5])))|(::(([\da-fA-F]{1,4}):){0,5}(((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5]))\.){3}((1?[1-9]?\d)|(10\d)|(2[0-4]\d)|(25[0-5])))))$/.test(
          value
        );
    } else if (isIP4(type)) {
      result =
        /^((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3}$/.test(
          value
        );
    }
  }

  return result;
};

export const extractIPv4Addresses = (str) => {
  // 提取IPv4地址
  const ipv4Matches =
    str.match(
      /(\b25[0-5]|\b2[0-4][0-9]|\b1[0-9]{2}|\b[1-9]?[0-9])\.(\b25[0-5]|\b2[0-4][0-9]|\b1[0-9]{2}|\b[1-9]?[0-9])\.(\b25[0-5]|\b2[0-4][0-9]|\b1[0-9]{2}|\b[1-9]?[0-9])\.(\b25[0-5]|\b2[0-4][0-9]|\b1[0-9]{2}|\b[1-9]?[0-9])\b/g
    ) || [];
  return ipv4Matches;
};

export const extractIPv6Addresses = (str) => {
  // 提取IPv6地址
  const ipv6Matches =
    str.match(
      /([0-9a-fA-F]{1,4}:){7}([0-9a-fA-F]{1,4})|([0-9a-fA-F]{1,4}:){1,7}:|::([0-9a-fA-F]{1,4}:){0,6}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,6}:([0-9a-fA-F]{1,4})/g
    ) || [];
  return ipv6Matches;
};

export const extractIPAddresses = ({ text, type }) => {
  let result = [];

  if (type) {
    if (isIP6(type)) {
      result = extractIPv6Addresses(text);
    } else if (isIP4(type)) {
      result = extractIPv4Addresses(text);
    }
  }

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
const checkError2 = (newValue) =>
  newValue && (isNaN(newValue) || newValue > IPTHRESHOLD.Max);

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

  // console.log(value, newValue);

  return !isfilterKeyCodes && !isSelected && (newValue < Min || newValue > Max);
};

// NEXT 屏蔽非数字键
const checkError5 = ({
  key,
  isfilterKeyCodes,
  value,
  ctrlKey,
  keyCode,
  KeyV,
}) => {
  return isNaN(key) && !isfilterKeyCodes && !(ctrlKey && keyCode === KeyV);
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
  const error3 = checkError3({ isfilterKeyCodes, isSelected, value });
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

  // console.log(error1, error2, error3, error4, error5);

  return error1 || error2 || error3 || error4 || error5;
};
