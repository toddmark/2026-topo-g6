import { getArray, isNotEmptyStrOrNull } from "@/utils/index";

export const getOperationTop = (args = {}) => {
  const { row } = args;
  const operationTop = getArray(row.operationTop);
  const _operationTop = operationTop.map((item) => {
    const { module, action, count } = item;
    let value = "";

    if (isNotEmptyStrOrNull(module)) {
      value += module;
    }

    if (isNotEmptyStrOrNull(action)) {
      value += `：${action}`;
    }

    if (isNotEmptyStrOrNull(count)) {
      value += `(${count})`;
    }

    return { value };
  });

  return _operationTop;
};
