const isDeleteable = (row) => !row.scanning && row.resourceId != null;

export const getTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: "multi",
    selectable: (row) => isDeleteable(row),
    columns: [
      {
        name: "subnet",
        label: "子网地址",
        width: 200,
        type: "template",
        className: "router-tool-tip-color",
        showOverflowTooltip: true,
        widthFixed: true,
      },
      {
        name: "_resourceLabel",
        label: "资源名称",
        width: 170,
        type: "router",
        router: {
          name: "resourceView",
          params: [
            { template: "resource" },
            { paramKey: "meta", key: "_resourceClass" },
            { paramKey: "id", key: "resourceId" },
          ],
        },
        sortable: false,
      },
      {
        name: "onlineRate",
        label: "在线率",
        width: 156,
        type: "template",
        sortable: false,
        search: false,
      },
      {
        name: "onlineCount",
        label: "在线",
        width: 169,
        sortable: false,
        search: false,
        widthFixed: true,
        type: "template",
      },
      {
        name: "offlineCount",
        label: "离线",
        width: 169,
        sortable: false,
        search: false,
        widthFixed: true,
        type: "template",
      },
      {
        name: "unknownCount",
        label: "未检测",
        width: 169,
        sortable: false,
        search: false,
        widthFixed: true,
        type: "template",
      },
      {
        name: "scanning",
        label: "扫描状态",
        type: "template",
        width: 95,
        search: false,
        widthFixed: true,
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
        {
          name: "delete",
          label: "删除",
          icon: "delete",
          act: vm.singleDel,
          validate: (row, index) => {
            return isDeleteable(row);
          },
        },
      ],
    },
    sort: {},
  };
};
