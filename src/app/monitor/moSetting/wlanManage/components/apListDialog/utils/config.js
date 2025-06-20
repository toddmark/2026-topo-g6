export const getTableConfig = () => {
  return {
    selectMode: false,
    height: 600,
    rowKey: "_id",
    columns: [
      {
        name: "acLabel",
        label: "资源名称",
        type: "template",
        width: 150,
      },
      {
        name: "ip",
        label: "IP地址",
        width: 150,
        widthFixed: true,
      },
      {
        name: "apTypeInfo",
        label: "型号",
        width: 150,
      },
      {
        name: "softWareVersion",
        label: "软件版本",
        width: 150,
      },
      {
        name: "runState",
        label: "运行状态",
        type: "template",
        width: 100,
        widthFixed: true,
      },
    ],
    total: 0,
  };
};
