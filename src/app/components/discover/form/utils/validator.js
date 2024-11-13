import { getArray } from "@/utils/index";

export const ipRangesValidator = ({ value, callback, vm }) => {
  const { ifMethodDirect } = vm;
  value = getArray(value);

  if (ifMethodDirect && value.length === 0) {
    callback(new Error("不能为空"));
  } else {
    callback();
  }
};
