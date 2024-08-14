export const getIndicatorCheckList = () => {
  const indicatorCheckList = [
    {
      label: "入广播包",
      key: "inPktEnable",
    },
    {
      label: "出广播包",
      key: "outPktEnable",
    },
    {
      label: "入丢包",
      key: "inDiscardEnable",
    },
    {
      label: "出丢包",
      key: "outDiscardEnable",
    },
    {
      label: "通断",
      key: "connectedEnable",
    },
    {
      label: "CPU",
      key: "cpuEnable",
    },
    {
      label: "采集器",
      key: "collectorInPktEnable",
    },
  ];

  return indicatorCheckList;
};

export const resourceIndicatorKeys = [
  "cpuEnable",
  "inPktEnable",
  "outPktEnable",
  "inDiscardEnable",
  "outDiscardEnable",
];

export const getDefaultForm = () => {
  return {
    id: null,
    noticeMethodId: null,
    label: "",
    alarmLevel: 5,
    interval: 5,
    collectorId: null,
    collectorInPkt: "1500",
    inPkt: "1500",
    inPktEnable: true,
    outPkt: "1500",
    outPktEnable: true,
    inDiscard: "1000",
    inDiscardEnable: true,
    outDiscard: "1000",
    outDiscardEnable: true,
    cpu: "85",
    cpuEnable: true,
    connectedEnable: true,
    stormNodeConfigList: [],
    collectorCount: 0,
    stormRate: 30,
    enable: true,
  };
};

export const getTestResultTable = () => {
  return {
    selectMode: "single",
    columns: [
      {
        name: "label",
        label: "资源名称",
        width: 40,
        type: "input",
        sortable: false,
      },
      {
        name: "ip",
        label: "IP",
        width: 40,
        type: "input",
        sortable: false,
      },
    ],
  };
};
