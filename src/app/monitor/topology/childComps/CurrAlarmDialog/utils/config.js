export const getTableConfig = (args = {}) => {
  const { vm } = args;

  return {
    height: 500,
    selectMode: false,
    columns: [
      {
        name: "alarmLabel",
        label: "告警名称",
        width: 120,
        type: "template",
      },
      {
        name: "alarmLevel",
        label: "告警等级",
        type: "template",
        enum: "monitor_detector_level",
        width: 100,
        widthFixed: true,
      },
      {
        name: "indicatorLabel",
        label: "指标名称",
        type: "template",
        width: 170,
        widthFixed: true,
      },
      {
        name: "alarmTime",
        label: "告警时间",
        type: Date,
        width: 170,
        widthFixed: true,
      },
      {
        name: "duration",
        label: "持续时长",
        width: 150,
        widthFixed: true,
        search: false,
        sortable: false,
      },
      {
        name: "recoverTime",
        label: "恢复时间",
        type: Date,
        width: 170,
        widthFixed: true,
      },
      {
        name: "recoverReason",
        label: "恢复原因",
        type: "enum",
        enum: "alarm_recover_reason",
        width: 100,
        widthFixed: true,
        hideQuickFilter: true,
      },
    ],
    operation: {
      width: 70,
      actions: [
        {
          label: "留言",
          icon: "&#xe6a4;",
          act: vm.popConfirmAlarm,
          permission: "monitor:alarm:message",
        },
        {
          label: "删除",
          icon: "delete",
          act: vm.singleDel,
        },
      ],
    },
    sort: { column: "alarmTime", order: "desc" },
    total: 0,
  };
};
