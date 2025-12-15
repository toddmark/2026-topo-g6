// 辅助函数：从数组中删除指定元素（如果存在）
const removeItem = (arr, item) => {
  const index = arr.findIndex((ele) => ele === item);
  if (index !== -1) {
    arr.splice(index, 1);
  }
};

export const checkRule = (value, e, data) => {
  let newCheck = [...data];
  if (value === "topology") {
    if (e === true) {
      newCheck.push(...["resource", "role"]);
    } else {
      removeItem(newCheck, "account");
      removeItem(newCheck, "role");
    }
  }
  if (value === "role") {
    if (e === true) {
      newCheck.push(...["resource", "topology"]);
    } else {
      removeItem(newCheck, "account");
      removeItem(newCheck, "topology");
    }
  }
  if (value === "account") {
    if (e === true) {
      newCheck.push(...["resource", "topology", "role"]);
    } else {
    }
  }
  if (value === "resource") {
    if (e === true) {
      // 资源选中时不需要额外操作
    } else {
      removeItem(newCheck, "topology");
      removeItem(newCheck, "role");
      removeItem(newCheck, "account");
    }
  }
  const result = [...new Set(newCheck)];
  console.log("🍟 result", result);
  return result;
};
