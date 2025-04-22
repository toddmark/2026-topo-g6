export const getTableConfig = () => {
  return {
    selectMode: false,
    height: 230,
    columns: [
      {
        name: "state",
        label: "状态",
        type: "template",
        width: 100,
        sortable: false,
      },
      {
        name: "method",
        label: "检测方法",
        type: "enum",
        enum: "ip_check_type",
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
