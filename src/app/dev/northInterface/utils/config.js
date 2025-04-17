export const MQTT = "MQTT";
export const OPCUA = "OPCUA";
export const IOM = "IOM";

export const getTableConfig = function () {
  return {
    selectMode: "multi",
    refresh: {
      topics: "",
    },
    columns: [
      {
        name: "label",
        label: "名称",
        width: 150,
        type: "router",
        router: {
          name: "northInterfaceDetail",
          params: [{ paramKey: "id", key: "id" }],
        },
      },
      {
        name: "type",
        label: "类型",
        width: 156,
      },
      {
        name: "lastTime",
        label: "上次发送时间",
        width: 170,
      },
      {
        name: "state",
        label: "管理状态",
        type: "template",
        width: 95,
        search: false,
        sortable: false,
      },
      {
        name: "description",
        label: "描述",
        width: 156,
      },
      {
        name: "updatedTime",
        label: "更新时间",
        type: "Date",
        width: 170,
      },
    ],
    sort: { column: "updatedTime", order: "desc" },
  };
};

export const getDefaultHistoryDialog = ({ vm } = {}) => {
  const methodOpts = [
    {
      label: "资源",
      value: ENUM.resource,
    },
    {
      label: "性能",
      value: ENUM.performance,
    },
    {
      label: "告警",
      value: ENUM.alarm,
    },
  ];

  const methodMap = methodOpts.reduce((map, opt) => {
    map.set(opt.value, opt);
    return map;
  }, new Map());

  const defaultHistoryDialog = {
    visible: false,
    loading: false,
    form: {
      outboundId: "",
    },
    tableConfig: {
      selectMode: "multi",
      refresh: {
        topics: "",
      },
      columns: [
        { name: "createdTime", type: "Date", label: "发送时间", width: 170 },
        {
          name: "content",
          label: "发送内容",
          type: "template",
          options: methodOpts,
          width: 120,
        },
        { name: "count", label: "数据数量", width: 120 },
        {
          name: "state",
          label: "状态",
          type: "template",
          width: 120,
          options: [
            {
              label: "成功",
              value: "1",
            },
            {
              label: "失败",
              value: "0",
            },
          ],
        },
        {
          name: "duration",
          type: "template",
          label: "耗时",
          width: 180,
          sortable: false,
          search: false,
        },
      ],
      operation: {
        actions: [
          {
            label: "删除",
            icon: "delete",
            permission: "sso:northInterface:del",
            act: vm.singleDelHistory,
          },
        ],
      },
      sort: { column: "id", order: "desc" },
    },
    page: [],
    methodMap,
  };
  return defaultHistoryDialog;
};

export const typeOpts = [
  {
    label: "MQTT",
    value: MQTT,
  },
  {
    label: "OPCUA",
    value: OPCUA,
  },
  {
    label: "IOM",
    value: IOM,
  },
];

export const ENUM = {
  resource: "resource",
  performance: "performance",
  alarm: "alarm",
};

export const methodOpts = [
  {
    label: "资源",
    value: ENUM.resource,
    disabled: true,
    component: "Resource",
  },
  {
    label: "性能",
    value: ENUM.performance,
    component: "Performance",
  },
  {
    label: "告警",
    value: ENUM.alarm,
    component: "Alarm",
  },
];

export const methodMap = methodOpts.reduce((map, opt) => {
  map.set(opt.value, opt);
  return map;
}, new Map());

export const getDefaultForm = () => {
  return {
    label: "",
    flag: "1",
    type: MQTT,
    state: true,
    description: "",
    host: "",
    port: "",
    userName: "",
    password: "",
    resourceClass: null,
    resourceEnable: true,
    resourceTopic: "",
    resourceFrequency: null,
    resourceNext: "",
    performanceEnable: false,
    performanceTopic: "",
    performanceConfig: "",
    performanceFrequency: null,
    performanceNext: "",
    alarmEnable: false,
    alarmSyncEnable: false,
    alarmTopic: "",
    alarmFrequency: null,
    alarmNext: "",
    _alarmType: [],
    _alarmStatus: ["ALARM"],
  };
};

export const getRules = () => {
  return {
    label: [{ required: true, message: "不能为空" }],
    type: [{ required: true, message: "不能为空" }],
    host: [{ required: true, message: "不能为空" }],
    port: [{ required: true, message: "不能为空" }],
    resourceTopic: [{ required: true, message: "不能为空" }],
    resourceFrequency: [{ required: true, message: "不能为空" }],
    performanceTopic: [{ required: true, message: "不能为空" }],
    performanceFrequency: [{ required: true, message: "不能为空" }],
    alarmTopic: [{ required: true, message: "不能为空" }],
    alarmFrequency: [{ required: true, message: "不能为空" }],
    _alarmType: [{ required: true, type: "array", message: "不能为空" }],
    _alarmStatus: [{ required: true, type: "array", message: "不能为空" }],
    resourceClass: [{ required: true, message: "不能为空" }],
  };
};
