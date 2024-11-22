export const getTableConfig = (args = {}) => {
  const { vm } = args;

  return {
    selectMode: false,
    rowKey: "id",
    height: 600,
    refresh: {
      topics: "new_discovery_status_change",
    },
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
        name: "sourceIp",
        label: "接入设备IP",
        width: 150,
        type: "IP",
      },
      {
        name: "portIfindex",
        label: "接入端口",
        width: 150,
      },
      {
        name: "discoveryTime",
        label: "发现时间",
        type: "Date",
        width: 170,
        widthFixed: true,
      },
      {
        name: "sourceType",
        label: "来源",
        search: false,
        type: "enum",
        options: [
          { value: 1, label: "新设备发现" },
          { value: 2, label: "摄像头嗅探" },
        ],
        width: 110,
        widthFixed: true,
      },
      {
        name: "status",
        label: "状态",
        type: "enum",
        options: [
          { value: 0, label: "未确认" },
          { value: 1, label: "已确认" },
          { value: 2, label: "自动入库" },
        ],
        width: 80,
        widthFixed: true,
        search: false,
      },
    ],
    operation: {
      width: 80,
      actions: [
        {
          name: "import",
          label: "入库",
          icon: "&#xe65c;",
          act: vm.addToLib,
          validate: (row, index) => {
            return row.status == 0;
          },
        },
        {
          name: "del",
          label: "删除",
          icon: "&#xe6c4;",
          act: vm.delNewDevice,
          hide: true,
          validate: (row, index) => {
            return row.status == 1 || row.status == 2;
          },
        },
        {
          name: "ignore",
          label: "忽略",
          icon: "&#xe6c5;",
          act: vm.delNewDevice,
          hide: true,
          validate: (row, index) => {
            return row.status == 0;
          },
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };
};

export const getAddToLibDialogCfg = () => {
  return {
    visible: false,
    id: null,
  };
};
