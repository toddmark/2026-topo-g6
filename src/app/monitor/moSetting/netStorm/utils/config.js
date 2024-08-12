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
