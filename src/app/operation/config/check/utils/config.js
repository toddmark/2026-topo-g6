export const getManagementTableConfig = (params = {}) => {
  const { vm } = params;
  const ruleLabelColumn = {
    name: "ruleLabel",
    label: "规则名称",
    search: false,
    sortable: false,
  }
  if (vm.$hasPermission("monitor:alarm:view")) {
    ruleLabelColumn.type = "router";
    ruleLabelColumn.router = { name: "alarmDetail", params: "id" };
  }
  return {
    selectMode: "multi",
    filters: [],
    columns: [
      ruleLabelColumn,
      {
        name: "resourceLabel",
        label: "资源名称",
        search: false,
        sortable: false,
      },
      {
        name: "ip",
        label: "管理IP",type: "IP", width: 150, widthFixed: true,
      },
      {
        name: "quantity",
        label: "备份数量",
        type: "router",
        router: {
          name: "configCheckBackup",
          params: [
            { paramKey: "id", key: "id" },
            { paramKey: "resourceLabel", key: "resourceLabel" },
          ],
        },
        width: 150,
        widthFixed: true,
      },
      {
        name: "monitorState",
        label: "配置变更监测",
        search: false,
        type: "template",
        width: 130,
        widthFixed: true,
        sortable: false,
      },
      { name: "backupTime", type: "Date", label: "最近备份时间", width: 180, widthFixed: true },
    ],
    operation: {
      width: 120,
      actions: [
        {
          name: "del",
          label: "删除",
          icon: "delete",
          act: vm.singleDel,
          permission: "configBackup:resource:del",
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
      // {
      //   name: "resourceLabel",
      //   label: "资源名称",
      //   type: "template",
      //   width: 150,
      // },
      {
        name: "ip",
        label: "管理IP",type: "IP", width: 150,
      },
      {
        name: "quantity",
        label: "备份数量",
        type: "router",
        router: { name: "configHistoryBackup", params: "id" },
        width: 150,
        widthFixed: true,
      },
      { name: "createdTime", label: "配置转移时间", type: "Date", width: 180 },
      {
        name: "reason",
        label: "配置转移原因",
        width: 170,
        type: "enum",
        options: [
          { label: "任务调整", value: "任务调整" },
          { label: "任务删除", value: "任务删除" },
          { label: "资源删除", value: "资源删除" },
        ],
      },
    ],
    operation: {
      width: 120,
      actions: [
        {
          name: "del",
          label: "删除",
          icon: "delete",
          permission: "configBackupHistory:resource:del",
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
