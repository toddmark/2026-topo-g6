export const getPortTableConfig = ({ vm }) => {
  return {
    selectMode: "multi",
    propHeight: "100%",
    rowKey: "id",
    columns: [
      {
        name: "portLabel",
        label: "端口",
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
      {
        name: "_peerResCls",
        label: "对端设备类型",
        type: "meta",
      },
    ],
  };
};
