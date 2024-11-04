export const getConfigTableConfig = (params = {}) => {
  const { vm } = params;

  const configTableConfig = {
    selectMode: "multi",
    columns: [
      {
        name: "content.content",
        label: "消息内容",
        search: false,
        width: 150,
        sortable: false,
      },
      {
        name: "content.resourceLabel",
        label: "资源名称",
        search: false,
        type: "template",
        className: "router-tool-tip-color",
        width: 150,
      },
      { name: "time", label: "消息时间", type: Date, width: 180, widthFixed: true },
      {
        name: "content.currentLabel",
        label: "当前配置名称",
        search: false,
        width: 100,
        sortable: false,
      },
      {
        name: "content.compareLabel",
        label: "对比配置名称",
        search: false,
        width: 100,
        sortable: false,
      },
      {
        name: "content.monitorTime",
        label: "变更检测时间",
        search: false,
        type: "Date",
        width: 180,
        widthFixed: true,
      },
      {
        name: "status",
        label: "状态",
        enum: "message_status",
        type: "template",
        width: 70,
        widthFixed: true,
        hidden: () => {
          return vm.selectedData.status != null;
        },
      },
    ],
    operation: {
      actions: [
        {
          name: "del",
          label: "删除",
          icon: "&#xe691",
          act: vm.del,
        },
        {
          name: "read",
          label: "已读",
          icon: "&#xe636",
          act: vm.read,
          hide: true,
          validate: (row, index) => {
            return row.status == "2";
          },
        },
      ],
    },
  };

  return configTableConfig;
};
