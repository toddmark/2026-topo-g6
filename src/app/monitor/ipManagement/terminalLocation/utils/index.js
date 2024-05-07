export const getDefaultIpHistoryDialog = () => {
  const defaultIpHistoryDialog = {
    visible: false,
    loading: false,
    form: {
      ip: "",
    },
    tableConfig: {
      selectMode: false,
      refresh: {
        topics: "ip_data_change",
      },
      columns: [
        { name: "mac", label: "MAC地址", width: 120 },
        { name: "linkIp", label: "接入设备", width: 120 },
        { name: "linkPortName", label: "接入端口", width: 120 },
        { name: "linkVlan", label: "接入VLAN", width: 120 },
        {
          name: "createdTime",
          label: "更新时间",
          type: Date,
          width: 180,
          widthFixed: true,
        },
      ],
      sort: { column: "id", order: "desc" },
    },
    page: [],
  };

  return defaultIpHistoryDialog;
};
