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
        name: "ipRange",  // IP范围字段
        label: "IP范围",
        width: 160,
      },
      {
        name: "whiteList",  // 白名单字段
        label: "白名单",
        type: "template",
        width: 140,
      },
      {
        name: "updatedTime",  // 更新时间字段
        label: "设置时间",
        type: "Date",
        width: 180,
        widthFixed: true,
      },
    ],
    operation: {
      actions: [
        {
          name: "moveOut",
          label: "白名单",
          icon: "&#xe6a1;",
          permission: "monitor:accessList:config",  // 权限控制
          act: vm.openSingleWhiteListDialog,  // 打开白名单对话框
        },
        {
          name: "delete",
          label: "删除",
          icon: "delete",
          permission: "monitor:accessList:config",
          act: vm.singleDel,  // 单条删除操作
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },  // 默认按更新时间降序
    total: 0,  // 总数据条数
  };
};

/**
 * 获取新增IP访问范围对话框配置
 * @returns {Object} 对话框配置对象
 */
export const getAddAccessDialogConfig = () => {
  return {
    visible: false,  // 默认不显示
  };
};

/**
 * 获取全局白名单对话框配置
 * @returns {Object} 对话框配置对象
 */
export const getAllWhiteListDialogConfig = () => {
  return {
    visible: false,  // 默认不显示
  };
};

/**
 * 获取单个访问范围白名单对话框配置
 * @returns {Object} 对话框配置对象
 */
export const getSingleWhiteListDialogConfig = () => {
  return {
    visible: false,  // 默认不显示
    row: null,  // 当前选中的行数据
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
