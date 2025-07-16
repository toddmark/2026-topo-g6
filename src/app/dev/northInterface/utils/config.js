export const MQTT = "MQTT";
export const OPCUA = "OPCUA";
export const OPCDA = "OPCDA";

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
    {
      label: "通断",
      value: ENUM.state,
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

export const getTypeOpts = (args = {}) => {
  const { isWin = false } = args;

  const typeOpts = [
    {
      label: "MQTT",
      value: MQTT,
    },
    {
      label: "OPCUA",
      value: OPCUA,
    },
  ];

  if (isWin) {
    typeOpts.push({
      label: "OPCDA",
      value: "OPCDA",
    });
  }

  return typeOpts;
};

export const ENUM = {
  resource: "resource",
  performance: "performance",
  alarm: "alarm",
  state: "state",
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
  {
    label: "通断",
    value: ENUM.state,
    component: "State",
  },
];

export const getDefaultPerfData = () => {
  return {
    performanceSyncEnable: false,
    performanceTopic: "performance",
    performanceConfig: "",
    performanceFrequency: 5,
    performanceNext: "",
  };
};

export const getDefaultAlarmData = () => {
  return {
    alarmSyncEnable: false,
    alarmTopic: "alarm",
    alarmFrequency: 1,
    alarmNext: "",
    _alarmType: ["perf"],
    _alarmStatus: ["ALARM"],
  };
};

export const getDefaultStateData = () => {
  return {
    stateSyncEnable: false,
    stateTopic: "state",
    stateResourceClass: null,
    stateFrequency: 1,
    stateNext: "",
  };
};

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
    resourceTopic: "resource",
    resourceFrequency: 60,
    resourceNext: "",

    performanceEnable: false,
    ...getDefaultPerfData(),

    alarmEnable: false,
    ...getDefaultAlarmData(),

    stateEnable: true,
    ...getDefaultStateData(),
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
    stateTopic: [{ required: true, message: "不能为空" }],
    stateFrequency: [{ required: true, message: "不能为空" }],
  };
};
