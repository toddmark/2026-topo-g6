export const getIdentifyLinksDialog = () => {
  const identifyLinksDialog = {
    visible: false,
    loading: false,
    title: "链路识别",
    row: null,
  };

  return identifyLinksDialog;
};

export const getTableConfig = (params = {}) => {
  const { vm } = params;
  const tableConfig = {
    selectMode: "multi",
    columns: [
      {
        name: "_fromResourceLabel",
        label: "起点资源",
        // type: "router",
        // router: {
        //   name: "resourceShow",
        //   params: [
        //     { paramKey: "meta", key: "fromClass" },
        //     { template: "resource" },
        //     { paramKey: "id", key: "fromId" },
        //   ],
        // },
        width: 150,
      },
      {
        name: "_toResourceLabel",
        label: "终点资源",
        // type: "router",
        // router: {
        //   name: "resourceShow",
        //   params: [
        //     { paramKey: "meta", key: "toClass" },
        //     { template: "resource" },
        //     { paramKey: "id", key: "toId" },
        //   ],
        // },
        width: 150,
      },
      {
        name: "fromIp",
        label: "起点IP",
        width: 100,
      },
      {
        name: "toIp",
        label: "终点IP",
        width: 100,
      },
      {
        name: "fromPort",
        label: "起点端口",
        width: 100,
      },
      // {
      //   name: "toPort",
      //   label: "终点端口",
      //   width: 100,
      // },
      {
        name: "_type",
        label: "状态",
        width: 50,
        type: "template",
      },
    ],
    operation: {
      actions: [
        {
          name: "update",
          label: "更新链路",
          icon: "&#xe6a0",
          act: vm.singleUpdate,
        },
      ],
    },
  };

  return tableConfig;
};
