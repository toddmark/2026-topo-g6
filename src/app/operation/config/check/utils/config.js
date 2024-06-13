export const getManagementTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: "multi",
    columns: [
      {
        name: "label",
        label: "规则名称",
        type: "router",
        router: { name: "configBackupTasksDetail", params: "id" },
      },
      {
        name: "resourceLabel",
        label: "资源名称",
      },
      {
        name: "ip",
        label: "管理IP",
      },
      {
        name: "label",
        label: "备份数量",
        type: "router",
        router: { name: "configCheckBackup", params: "id" },
      },
      {
        name: "status",
        label: "配置变更监测",
        type: "template",
        options: [
          { value: "0", label: "执行失败" },
          { value: "1", label: "未执行" },
          { value: "2", label: "进行中" },
        ],
      },
      { name: "description", label: "最近备份时间" },
    ],
    operation: {
      width: 120,
      actions: [
        {
          name: "del",
          label: "删除",
          icon: "delete",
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

export const getHistoryTableConfig = (params = {}) => {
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
        name: "label",
        label: "备份数量",
        type: "router",
        router: { name: "configCheckBackup", params: "id" },
      },
      {
        name: "status",
        label: "配置变更监测",
        type: "template",
        options: [
          { value: "0", label: "执行失败" },
          { value: "1", label: "未执行" },
          { value: "2", label: "进行中" },
        ],
      },
      { name: "description", label: "最近备份时间" },
    ],
    operation: {
      width: 120,
      actions: [
        {
          name: "del",
          label: "删除",
          icon: "delete",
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
