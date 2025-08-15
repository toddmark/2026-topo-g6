export const getTableConfig = () => {
  return {
    selectMode: false,
    propHeight: 550,
    columns: [
      {
        name: "metaClass",
        label: "资源类型",
        type: "meta",
        width: 110,
        widthFixed: true,
      },
      {
        name: "label",
        label: "资源名称",
        width: 169,
      },
      {
        name: "ip",
        label: "IP地址",
        width: 150,
        type: "IP",
        widthFixed: true,
      },
      {
        name: "mac",
        label: "MAC地址",
        width: 150,
        widthFixed: true,
      },
      {
        name: "reason",
        label: "失败原因",
        width: 250,
        search: false,
        sortable: false,
      },
    ],
  };
};
