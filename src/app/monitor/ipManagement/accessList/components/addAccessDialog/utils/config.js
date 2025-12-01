/**
 * 获取默认表单数据
 * @returns {Object} 表单默认值
 */
export const getDefaultForm = () => {
  return {
    ipRange: "",  // IP范围字段
  };
};

/**
 * 获取表单验证规则
 * @returns {Object} 验证规则对象
 */
export const getRules = () => {
  return {
    ipRange: [{ required: true, message: "请输入IP范围" }],  // IP范围为必填项
  };
};
