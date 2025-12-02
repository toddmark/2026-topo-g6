/**
 * 获取默认表单数据
 * @returns {Object} 表单默认值
 */
export const getDefaultForm = () => {
  return {
    ips: [],  // IP列表
  };
};

/**
 * 获取表单验证规则
 * @returns {Object} 验证规则对象
 */
export const getRules = () => {
  return {
    ips: [{ required: true, type: "array", message: "请输入IP范围" }],  // IP列表为必填项，且必须是数组
  };
};
