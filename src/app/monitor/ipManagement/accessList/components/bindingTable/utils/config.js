/**
 * 获取表格配置
 * @param {Object} args - 参数对象
 * @param {Object} args.vm - Vue组件实例
 * @returns {Object} 表格配置对象
 */
export const getTableConfig = (args = {}) => {
  const { vm } = args;
  return {
    selectMode: "multi",  // 多选模式
    refresh: {
      topics: "ip_manager_white_list",  // 刷新主题
    },
    columns: [
      {
        name: "ip",  // IP地址字段
        label: "IP地址",
        width: 160,
        type: "IP",
        widthFixed: true,
      },
      {
        name: "mac",  // MAC地址字段
        label: "MAC地址",
        width: 140,
        widthFixed: true,
      },
      {
        name: "resourceLabel",  // 资源名称字段
        label: "资源名称",
        width: 170,
        type: "template",
        className: "router-tool-tip-color",
      },
      {
        name: "metaClass",  // 资源类型字段
        label: "资源类型",
        type: "meta",
        width: 120,
        widthFixed: true,
      },
      {
        name: "linkIp",  // 接入设备字段
        label: "接入设备",
        width: 260,
        sortable: false,
      },
      {
        name: "linkPort",  // 接入端口字段
        label: "接入端口",
        width: 260,
        sortable: false,
      },
      {
        name: "linkVlan",  // 接入Vlan字段
        label: "接入Vlan",
        width: 150,
        sortable: false,
      },
      {
        name: "ipStatus",  // Ping状态字段
        label: "Ping状态",
        type: "template",
        enum: "ip_monitor_status",
        width: 100,
        widthFixed: true,
      },
      {
        name: "createdTime",  // 授权时间字段
        label: "授权时间",
        type: "Date",
        width: 180,
        widthFixed: true,
      },
    ],
    operation: {
      actions: [
        {
          name: "moveOut",
          label: "解除绑定",
          icon: "&#xe712",
          permission: "monitor:accessList:config",  // 权限控制
          act: vm.singleRemove,  // 移出操作
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },  // 默认按更新时间降序
  };
};

/**
 * 获取新增绑定对话框配置
 * @returns {Object} 对话框配置对象
 */
export const getAddBindingDialogConfig = () => {
  return {
    visible: false,  // 默认不显示
  };
};

/**
 * 获取告警配置对话框配置
 * @returns {Object} 对话框配置对象
 */
export const getAlarmConfigDialogConfig = () => {
  return {
    visible: false,  // 默认不显示
  };
};
