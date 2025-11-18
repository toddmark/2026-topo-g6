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
        width: 145,
        widthFixed: true,
      },
      {
        name: "mac",
        label: "MAC地址",
        width: 145,
        widthFixed: true,
      },
      {
        name: "sourceIp",
        label: "接入设备IP",
        width: 150,
        type: "list",
        listKey: "details",
        path: "sourceIp",
        clickable: true,
        highlight: true,
        widthFixed: true,
      },
      {
        name: "portName",
        label: "接入端口",
        width: 150,
        type: "list",
        listKey: "details",
        path: "portName",
        widthFixed: true,
        tooltipSwitchOpening: false,
      },
    ],
    sort: { column: "updatedTime", order: "desc" },
  };
};
