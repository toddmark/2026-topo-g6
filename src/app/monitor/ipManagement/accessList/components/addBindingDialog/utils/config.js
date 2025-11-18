/**
 * 获取表格配置
 * @returns {Object} 表格配置对象
 */
export const getTableConfig = () => {
  return {
    propHeight: 500,  // 表格高度
    selectMode: "multi",  // 多选模式
    refresh: {
      topics: "ip_manager_white_list",  // 刷新主题
    },
    columns: [
      {
        name: "ip",  // IP地址字段
        label: "IP地址",
        width: 160,
      },
      {
        name: "mac",  // MAC地址字段
        label: "MAC地址",
        width: 140,
      },
    ],
    sort: { column: "updatedTime", order: "desc" },  // 默认按更新时间降序
    total: 0,  // 总数据条数
  };
};

/**
 * 获取默认表单数据
 * @returns {Object} 表单默认值
 */
export const getDefaultForm = () => {
  return {
    keywords: "",  // 搜索关键词
  };
};
