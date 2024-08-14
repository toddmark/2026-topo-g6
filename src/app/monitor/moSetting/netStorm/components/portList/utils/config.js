export const getPortTableConfig = ({ vm }) => {
  return {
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
        widthFixed: true,
      },
    ],
    operation: {
      width: 80,
      actions: [
        {
          label: "删除",
          icon: "delete",
          act: vm.singleDeletePort,
        },
      ],
    },
  };
};
