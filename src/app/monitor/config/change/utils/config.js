export const getManagementTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: "multi",
    columns: [
      {
        name: "resourceLabel",
        label: "资源名称",
        type: "template",
      },
      {
        name: "ip",
        label: "管理IP",
      },
      {
        name: "recordLabel",
        label: "当前配置名称",
      },
      {
        name: "compareRecordLabel",
        label: "比对配置名称",
      },
      { name: "updatedTime", type: "Date", label: "变更监测时间" },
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
          validate: (row) => {
            return row.status !== "2" && row.flag === "1"; //非执行中 且 自定义
          },
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };
};
