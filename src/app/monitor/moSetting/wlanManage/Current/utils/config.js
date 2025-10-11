export const getTableConfig = (args = {}) => {
  const { vm } = args;

  return {
    selectMode: false,
    columns: [
      {
        name: "username",
        label: "用户名",
        width: 200,
      },
      {
        name: "ip",
        label: "IP地址",
        width: 150,
        widthFixed: true,
      },
      {
        name: "mac",
        label: "MAC地址",
        width: 160,
        widthFixed: true,
      },
      {
        name: "onlineStatus",
        label: "状态",
        type: "template",
        enum: "ip_monitor_status",
        width: 80,
        widthFixed: true,
      },
      {
        name: "apName",
        label: "AP",
        width: 150,
      },
      // {
      //   name: "port",
      //   label: "接入端口",
      //   width: 150,
      //   widthFixed: true,
      // },
      {
        name: "vlan",
        label: "VLAN",
        width: 150,
        widthFixed: true,
      },
      {
        name: "_onlineTimeCN",
        label: "在线时长",
        width: 200,
        search: false,
        sortable: false,
      },
    ],
  };
};
