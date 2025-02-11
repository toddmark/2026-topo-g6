export const getTableConfig = () => {
  return {
    selectMode: false,
    columns: [
      {
        name: "state",
        label: "状态",
        type: "enum",
        options: [
          { value: 1, label: "连接" },
          { value: 0, label: "断开" },
        ],
        width: 100,
        sortable: false,
      },
      {
        name: "method",
        label: "检测方法",
        type: "enum",
        options: [
          { value: "PING", label: "IP扫描" },
          { value: "SCAN_PORT", label: "端口扫描" },
          { value: "FROM", label: "多IP设备" },
          { value: "ARP", label: "ARP问询" },
        ],
        width: 100,
        sortable: false,
      },
      { name: "params", label: "检测参数", width: 200, sortable: false },
      {
        name: "updated",
        label: "时间",
        type: "Date",
        width: 200,
        widthFixed: true,
        sortable: false,
      },
    ],
  };
};

export const getProperties = () => [
  {
    label: "启用",
    key: "enabled",
    type: "enum",
    options: [
      { value: true, label: "是" },
      { value: false, label: "否" },
    ],
  },
  {
    label: "来源",
    key: "sources",
  },
];
