export const getTableConfig = () => {
  return {
    selectMode: false,
    height: 230,
    columns: [
      {
        name: "method",
        label: "监测方式",
        type: "enum",
        enum: "mac_check_method",
        width: 100,
        sortable: false,
      },
      { name: "params", label: "来源", width: 200, sortable: false },
      {
        name: "time",
        label: "时间",
        type: "Date",
        width: 200,
        widthFixed: true,
        sortable: false,
      },
    ],
  };
};
