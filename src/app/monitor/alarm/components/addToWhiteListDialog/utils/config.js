/**
 * 获取表格配置
 * @param {Object} args - 参数对象
 * @param {Object} args.vm - Vue组件实例
 * @returns {Object} 表格配置对象
 */
export const getTableConfig = (args = {}) => {
  return {
    selectMode: false,
    height: 500, // 表格高度
    columns: [
      {
        label: "IP地址",
        name: "resourceIp", // IP地址字段
      },
      {
        label: "MAC地址",
        name: "resourceMac", // MAC地址字段
      },
      {
        label: "类型",
        name: "ipAlarmStrategy", // MAC地址字段
        type: "enum",
        options: [
          {
            label: "绑定监控",
            value: "port_binding",
          },
          {
            label: "绑定监控",
            value: "ip_mac_binding",
          },
          {
            label: "准入白名单",
            value: "ip_access",
          },
        ],
      },
    ],
  };
};
