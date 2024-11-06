export const getTableConfig = () => {
  return {
    selectMode: false,
    columns: [
      {
        name: "resourceLabel",
        label: "资源名称",
        width: 150,
        sortable: false,
      },
      {
        name: "ip",
        label: "管理IP",
        width: 160,
        widthFixed: true,
        type: "IP",
        sortable: false,
      },
      {
        name: "manufacturer",
        label: "厂商",
        width: 131,
        widthFixed: true,
        sortable: false,
      },
      {
        name: "model",
        label: "型号",
        width: 150,
        sortable: false,
      },
      {
        name: "_baseline",
        label: "最近配置与基线配置比对",
        sortable: false,
        type: "nest",
        nestColumns: [
          {
            name: "compareWithBaseline",
            label: "",
            width: 220,
            widthFixed: true,
            type: "template",
            headerType: "template",
            sortable: false,
          },
        ],
      },
      {
        name: "_last",
        label: "最近配置与上一次比对",
        sortable: false,
        type: "nest",
        nestColumns: [
          {
            name: "compareWithLast",
            label: "",
            width: 220,
            widthFixed: true,
            type: "template",
            headerType: "template",
            sortable: false,
          },
        ],
      },
    ],
    sort: {},
  };
};
