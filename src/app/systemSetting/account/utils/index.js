import { copySampleArray } from "@/utils/index";

export const isSelectedRolesChange = (params = {}) => {
  const originalTableRoleSelected = copySampleArray(
    params.originalTableRoleSelected
  );
  const currentTableRoleSelected = copySampleArray(
    params.currentTableRoleSelected
  );

  if (originalTableRoleSelected.length !== currentTableRoleSelected.length) {
    return true;
  }

  const originalTableRoleSelectedMap = originalTableRoleSelected.reduce(
    (map, item) => {
      const { id } = item;

      if (id != null && id !== "") {
        map.set(id, true);
      }

      return map;
    },
    new Map()
  );

  for (let i = 0; i < currentTableRoleSelected.length; i++) {
    const currentSelectedItem = currentTableRoleSelected[i];
    const { id } = currentSelectedItem;
    const hasIdInOriginal = originalTableRoleSelectedMap.get(id) === true;

    if (!hasIdInOriginal) {
      return true;
    }
  }

  return false;
};

export const checkRoleType = ({selectionAll, tableRoleSelected}) => {
  // selectionAll, tableRoleSelected 这两个数组包含的数据均为不定数量的字符串，有：'custom', 'ipRange', 'resource'
  // 先要求如下：合并 selectionAll, tableRoleSelected 的结果, 需要满足如下条件，
  /**
   * 1. 如果有ipRange，那么有且只有一个 ipRange
   * 2. 如果有resource，那么所有的元素均为 resource
  // 如果满足条件，返回 true ，否则返回flase
  */

  // 合并两个数组
  const allElements = [...selectionAll, ...tableRoleSelected];

  // 如果数组为空，返回true
  if (allElements.length === 0) {
    return true;
  }

  // 统计各元素出现次数
  const ipRangeCount = allElements.filter(item => item.type === 'ipRange').length;
  const resourceCount = allElements.filter(item => item.type === 'resource').length;

  // 条件1: 如果有ipRange，那么有且只有一个ipRange
  if (ipRangeCount > 0) {
    // 如果ipRange数量不等于1，或者还有其他元素，返回false
    if (ipRangeCount !== 1 || allElements.length > 1) {
      return false;
    }
  }

  // 条件2: 如果有resource，那么所有的元素均为 resource
  if (resourceCount > 0) {
    // 如果resource数量不等于数组长度，说明还有其他元素，返回false
    if (resourceCount !== allElements.length) {
      return false;
    }
  }

  // 如果只有custom元素或者满足上述条件，返回true
  return true;
};
