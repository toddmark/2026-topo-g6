export const getPortTableConfig = ({ vm }) => {
  const tableConfig = {
    selectMode: "multi",
    rowKey: "id",
    columns: [
      {
        name: "portLabel",
        label: "端口",
        width: 140,
        sortable: false,
      },
      {
        name: "portVlan",
        label: "Vlan",
        sortable: false,
      },
      {
        name: "_peerIp",
        label: "对端IP",
      },
      {
        name: "_peerResCls",
        label: "对端设备类型",
        type: "meta",
      },
    ],
  };

  if (!vm.readonly) {
    tableConfig.operation = {
      width: 80,
      actions: [
        {
          label: "删除",
          icon: "delete",
          act: vm.singleDeletePort,
        },
      ],
    };
  }

  return tableConfig;
};
