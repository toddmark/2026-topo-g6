export const getTableConfig = (args = {}) => {
  return {
    selectMode: false,
    propHeight: "100%",
    rowKey: "id",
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
        width: 145,
        widthFixed: true,
      },
    ],
    sort: { column: "updatedTime", order: "desc" },
  };
};
