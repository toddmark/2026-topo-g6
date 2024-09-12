export const getTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: "multi",
    columns: [
      {
        name: "subnet",
        label: "子网地址",
        width: 150,
        type: "template",
        className: "router-tool-tip-color",
        showOverflowTooltip: true,
      },
      {
        name: "onlineRate",
        label: "在线率",
        width: 156,
        type: "template",
      },
      {
        name: "onlineCount",
        label: "在线",
        width: 169,
      },
      {
        name: "offlineCount",
        label: "离线",
        width: 169,
      },
      {
        name: "unknownCount",
        label: "未检测",
        width: 169,
      },
      {
        name: "scanning",
        label: "扫描状态",
        type: "template",
        enum: "ip_monitor_status",
        width: 95,
        search: false,
        sortable: false,
      },
    ],
    operation: {
      actions: [
        {
          name: "start",
          label: "开启",
          icon: "start",
          act: vm.start,
          hide: true,
          validate: (row, index) => {
            return !row.scanning;
          },
        },
        {
          name: "stop",
          label: "关闭",
          icon: "stop",
          act: vm.stop,
          hide: true,
          validate: (row, index) => {
            return row.scanning;
          },
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };
};
