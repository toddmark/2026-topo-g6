import utils from "@/utils/utils";
const { isEndIPGreaterThanStartIP } = utils;

/**
 * 获取默认表单数据
 * @returns {Object} 表单默认值
 */
export const getDefaultForm = () => {
  return {
    keywords: "", // 搜索关键词
  };
};

/**
 * 获取表格配置
 * @param {Object} args - 参数对象
 * @param {Object} args.vm - Vue组件实例
 * @returns {Object} 表格配置对象
 */
export const getTableConfig = (args = {}) => {
  const { vm } = args;

  return {
    height: 500, // 表格高度
    rowKey: "ip", // 行唯一标识
    columns: [
      {
        label: "IP地址",
        name: "ip", // IP地址字段
        sortable: true,
        sortMethod: (a, b, type) => {
          if (type === "asc") {
            return isEndIPGreaterThanStartIP({ startIP: a.ip, endIP: b.ip })
              ? 1
              : -1;
          } else {
            return isEndIPGreaterThanStartIP({ startIP: a.ip, endIP: b.ip })
              ? -1
              : 1;
          }
        },
      },
    ],
    operation: {
      width: 80, // 操作列宽度
      actions: [
        {
          label: "移出",
          icon: "&#xe691",
          act: vm.singleDel,  // 移出操作
        },
      ],
    },
  };
};

/**
 * 获取新增对话框配置
 * @param {Object} args - 参数对象
 * @returns {Object} 对话框配置对象
 */
export const getAddDialogConfig = (args = {}) => {
  return {
    visible: false, // 默认不显示
  };
};
