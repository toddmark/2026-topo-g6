import moment from "moment";

export const getTableConfig = () => {
  return {
    selectMode: false,
    height: 600,
    columns: [
      {
        name: "operator",
        label: "用户名",
        width: 120,
        widthFixed: true,
        sortable: false,
      },
      {
        name: "loginCount",
        label: "登录次数",
        width: 120,
        type: "template",
        sortable: false,
      },
      {
        name: "loginTimeCount",
        label: "登录时长",
        width: 110,
        type: "template",
        sortable: false,
      },
      {
        name: "loginIps",
        label: "登录过的IP",
        width: 180,
        type: "template",
        sortable: false,
      },
      {
        name: "_operationTop",
        label: "操作Top10",
        width: 120,
        type: "list",
        listKey: "_operationTop",
        path: "value",
        sortable: false,
      },
    ],
    sort: {},
  };
};

export const getDefaultForm = () => {
  const start = moment()
    .date(moment().date())
    .subtract(1, "months")
    .format("yyyy-MM-DD HH:mm:ss");

  const end = moment().date(moment().date()).format("yyyy-MM-DD HH:mm:ss");

  return {
    timeRange: [start, end],
  };
};

export const getDefaultRules = () => {
  return {
    timeRange: [
      {
        required: true,
        type: "array",
        message: "请选择时间范围",
        trigger: "change",
      },
    ],
  };
};

export const getLoginCountDialogConfig = () => {
  return {
    visible: false,
    operator: "",
    loginCount: 0,
    loginTimeCount: 0,
    startTime: null,
    endTime: null,
  };
};
