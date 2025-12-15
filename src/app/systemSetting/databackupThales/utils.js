// 辅助函数：从数组中删除指定元素（如果存在）
/**
 * 此处的关联功能应是
1、选拓扑图，资源、角色必须选
2、选角色，资源、拓扑图必须选
3、选账号，资源、拓扑图、角色必须选
反向：
去勾选资源，自动去勾选拓扑图、角色、账号
去勾选拓扑图，自动去勾选角色、账号
去勾选角色，自动去勾选拓扑图、账号
去勾选账号，不做关联
 */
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
  return result;
};
