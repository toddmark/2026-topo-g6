export const getTableConfig = () => {
  return {
    rowKey: "_id",
    selectMode: false,
    height: 300,
    columns: [
      {
        name: "ip",
        label: "IP",
        width: 100,
      },
      {
        name: "port",
        label: "端口",
        width: 100,
      },
      {
        name: "address",
        label: "地址",
        width: 100,
      },
    ],
    sort: { column: "updatedTime", order: "desc" },
  };
};
