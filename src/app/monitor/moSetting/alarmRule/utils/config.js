export const getTableConfig = (args = {}) => {
  const { vm } = args;

  return {
    selectMode: "multi",
    refresh: {
      topics: "monitor_detector",
    },
    cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
      if (column.property == "level") {
        if (row.level == "1") {
          return { color: "#44B2FF" };
        } else if (row.level == "2") {
          return { color: "#F2EB40" };
        } else if (row.level == "3") {
          return { color: "#F88240" };
        } else if (row.level == "4") {
          return { color: "#AC2DE9" };
        } else if (row.level == "5") {
          return { color: "#F84040" };
        }
      } else if (column.property == "indicator") {
        return { color: "#18AFFF" };
      } else if (column.property == "enable") {
        if (row.enable) {
          return { color: "#59E443" };
        } else {
          return { color: "#E46043" };
        }
      }
    },
    columns: [
      {
        name: "label",
        label: "告警规则",
        width: 120,
        type: "router",
        router: { name: "alarmRuleDetail", params: "id" },
      },
      {
        name: "level",
        label: "告警等级",
        type: "template",
        enum: "monitor_detector_level",
        width: 115,
        widthFixed: true,
      },
      {
        name: "enable",
        label: "规则状态",
        type: "template",
        options: [
          { value: 1, label: "启用" },
          { value: 0, label: "停用" },
        ],
        width: 100,
        widthFixed: true,
      },
      {
        name: "indicator",
        label: "指标名称",
        width: 120,
        type: "template",
        search: false,
      },
      // {name: "type", label: "告警类型", type: "enum", enum: "monitor_detector_type", width: 80},
      {
        name: "flag",
        label: "标记",
        type: "enum",
        enum: "system_flag",
        width: 80,
        widthFixed: true,
        hideQuickFilter: true,
      },
      {
        name: "updatedTime",
        label: "更新时间",
        type: Date,
        width: 180,
        widthFixed: true,
      },
    ],
    operation: {
      width: 155,
      actions: [
        {
          label: "启用",
          icon: "start",
          permission: "monitor:alarmRule:enable",
          act: (row) => vm.enDisableAlarmRule({ rows: [row], enable: true }),
          hide: true,
          validate: (row, index) => {
            return row.enable == false;
          },
        },
        {
          label: "停用",
          icon: "stop",
          permission: "monitor:alarmRule:enable",
          act: (row) => vm.enDisableAlarmRule({ rows: [row], enable: false }),
          hide: true,
          validate: (row, index) => {
            return row.enable == true;
          },
        },
        {
          name: "edit",
          label: "编辑",
          icon: "edit",
          permission: "monitor:alarmRule:edit",
          act: vm.alarmRuleEdit,
          validate: (row, index) => {
            return row.enable == false;
          },
        },
        {
          name: "editLevel",
          label: "修改告警等级",
          icon: "&#xe6f2;",
          permission: "monitor:alarmRule:edit",
          act: vm.showEditLevelDialog,
        },
        {
          name: "copy",
          label: "复制",
          icon: "&#xe6ea;",
          permission: "monitor:alarmRule:edit",
          act: vm.showCopyDialog,
        },
        {
          name: "del",
          label: "删除",
          icon: "delete",
          permission: "monitor:alarmRule:del",
          act: vm.delAlarmRule,
          validate: (row, index) => {
            return row.enable == false && row.flag == "1";
          },
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };
};
