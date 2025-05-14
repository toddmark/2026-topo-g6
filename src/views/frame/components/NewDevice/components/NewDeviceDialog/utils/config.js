import { canBeAdded, canBeDeleted, canBeIgnored } from "./index";

export const getTableConfig = (args = {}) => {
  const { vm } = args;

  return {
    selectMode: "multi",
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
        name: "mac",
        label: "MAC地址",
        width: 145,
        widthFixed: true,
      },
      {
        name: "macManufacturer",
        label: "MAC地址厂商",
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
      },
    ],
    operation: {
      width: 80,
      actions: [
        {
          name: "import",
          label: "入库",
          icon: "&#xe65c;",
          act: vm.singleAdd,
          validate: (row) => canBeAdded(row),
        },
        {
          name: "del",
          label: "删除",
          icon: "&#xe6c4;",
          act: vm.singleDel,
          hide: true,
          validate: (row) => canBeDeleted(row),
        },
        {
          name: "ignore",
          label: "忽略",
          icon: "&#xe6c5;",
          act: vm.singleIgnore,
          hide: true,
          validate: (row) => canBeIgnored(row),
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };
};

export const getSelectTopoDialogCfg = () => {
  return {
    visible: false,
    selection: [],
  };
};

export const getImportFailedDialogCfg = () => {
  return {
    visible: false,
    list: [],
  };
};

export const getProgressingCfg = (args = {}) => {
  const { text = "入库中" } = args;
  return {
    loading: false,
    text,
  };
};

export const getDelProgressingCfg = (args = {}) => {
  const { text = "入库中，请不要关闭弹窗" } = args;
  return {
    loading: false,
    text,
    textDot: "true",
    progress: { percentage: 0 },
  };
};
