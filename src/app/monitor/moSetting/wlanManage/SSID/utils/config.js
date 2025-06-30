export const getTableConfig = (args = {}) => {
  const { vm } = args;

  return {
    selectMode: false,
    columns: [
      {
        name: "ssid",
        label: "SSID",
        width: 150,
      },
      {
        name: "acLabel",
        label: "AC",
        width: 150,
        type: "template",
      },
      {
        name: "apName",
        label: "AP",
        width: 150,
        type: "list",
        listKey: "apList",
        path: "apName",
        search: false,
      },
      {
        name: "bssid",
        label: "BSSID",
        width: 150,
        type: "list",
        listKey: "apList",
        path: "bssid",
        search: false,
      },
    ],
  };
};
