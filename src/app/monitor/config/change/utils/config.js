export const getManagementTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: "multi",
    refresh: {
      topics: "config_update_log_change",
    },
    columns: [
      {
        name: "resourceLabel",
        label: "资源名称",
        search: false,
        type: "template",
        width: 150,
      },
      {
        name: "ip",
        label: "管理IP",
        width: 150,
        type: "IP",
        widthFixed: true,
      },
      {
        name: "recordLabel",
        label: "当前配置名称",
        width: 250,
      },
      {
        name: "compareRecordLabel",
        label: "比对配置名称",
        width: 250,
      },
      {
        name: "updatedTime",
        type: "Date",
        width: 170,
        label: "变更监测时间",
        widthFixed: true,
      },
    ],
    operation: {
      width: 120,
      actions: [
        {
          name: "detail",
          label: "配置对比详情",
          icon: "&#xe669",
          act: vm.toDetail,
        },
        {
          name: "del",
          label: "删除",
          icon: "&#xe691",
          act: vm.singleDel,
          permission: "configBackup:log:del",
          validate: (row) => {
            return row.status !== "2" && row.flag === "1"; //非执行中 且 自定义
          },
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };
};

export const getExportData = () => {
  return {
    selection: [], // 选中项
    exportedCount: 0, // 已导出计数
    exporting: false, // 是否正在导出，按钮loading
    ifShowDiffShot: false, // 是否显示diffShot
    fileName: "", // 导出文件名
    sourceContent: "", // 左边内容
    targetContent: "", // 右边内容
    sourceTitle: "", // 左边标题
    targetTitle: "", // 右边标题
    exportQueue: [], // 待导出数据的队列
  };
};

export const getExportingCfg = () => {
  return {
    loading: false,
    text: "导出中",
    textDot: "true",
    progress: { percentage: 0 },
  };
};
