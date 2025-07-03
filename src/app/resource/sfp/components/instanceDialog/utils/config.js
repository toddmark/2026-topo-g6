export const getTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: "multi",
    propHeight: "100%",
    rowKey: "_uuid",
    columns: [
      {
        name: "resourceLabel",
        label: "资源名称",
        width: 190,
        widthFixed: true,
        sortable: false,
      },
      {
        name: "resourceIp",
        label: "管理IP",
        type: "IP",
        width: 150,
        widthFixed: true,
        sortable: false,
      },
      {
        name: "portName",
        label: "端口名称",
        width: 200,
        widthFixed: true,
        sortable: false,
      },
      {
        name: "rxPowerHighAlarm",
        label: "接收功率过高告警阈值",
        width: 165,
        sortable: false,
      },
      {
        name: "txPowerHighAlarm",
        label: "发送功率过高告警阈值",
        width: 165,
        sortable: false,
      },
      {
        name: "rxPowerLowAlarm",
        label: "接收功率过低告警阈值",
        width: 165,
        sortable: false,
      },
      {
        name: "txPowerLowAlarm",
        label: "发送功率过低告警阈值",
        width: 165,
        sortable: false,
      },
    ],
    operation: {
      width: 70,
      actions: [
        {
          name: "reset",
          label: "重置阈值",
          icon: "&#xe697;",
          act: vm.singleReset,
        },
      ],
    },
  };
};
