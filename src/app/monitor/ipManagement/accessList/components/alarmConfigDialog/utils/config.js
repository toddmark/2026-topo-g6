/**
 * 获取默认表单数据
 * @returns {Object} 表单默认值
 */
export const getDefaultForm = () => {
  return {
    ipAccess: false,  // IP访问告警开关
    macBinding: false,  // MAC绑定告警开关
    portBinding: false,  // 端口绑定告警开关
    ipAccessAlertLevel: 3,  // IP访问告警级别
    macBindingAlertLevel: 3,  // MAC绑定告警级别
    portBindingAlertLevel: 3,  // 端口绑定告警级别
  };
};
