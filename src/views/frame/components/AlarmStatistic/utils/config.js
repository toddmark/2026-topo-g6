import utils from "@/utils/utils.js";

const formatterTime = (time) => {
  if (!time) {
    return "";
  }
  return utils.timestampToString(time, "YYYY-MM-dd HH:mm:ss");
};

export const levelMap = {
  5: {
    label: "紧急",
    class: "userbar-badge-urgency",
  },
  4: {
    label: "高级",
    class: "userbar-badge-senior",
  },
  3: {
    label: "普通",
    class: "userbar-badge-lurgency",
  },
  2: {
    label: "警告",
    class: "userbar-badge-general",
  },
  1: {
    label: "提示",
    class: "userbar-badge-hint",
  },
};

export const getAlarmLabelItem = ({ vm, data, scope }) => {
  const h = vm.$createElement;

  return h("hite-form-item", { props: { label: "告警名称：" } }, [
    h(
      "hite-cell-tooltip",
      {
        props: { value: data.alarmLabel, useDefaultSlot: true },
      },
      [
        h(
          "div",
          {
            class: "alarm-tip-content alarm-label",
            on: {
              click: () => {
                scope.notifyIns.close();
                scope.notifyIns = null;

                vm.$toPage({
                  name: "alarmDetail",
                  params: { id: data.alarmId },
                });
              },
            },
          },
          [data.alarmLabel]
        ),
      ]
    ),
  ]);
};

export const getAlarmLevelItem = ({ vm, data }) => {
  const h = vm.$createElement;

  return h("hite-form-item", { props: { label: "告警等级：" } }, [
    h(
      "hite-cell-tooltip",
      {
        props: { value: data.alarmLevelCode, useDefaultSlot: true },
      },
      [
        h("alarm-label", {
          class: "alarm-level-label",
          props: {
            value: data.alarmLevelCode,
          },
        }),
      ]
    ),
  ]);
};

export const getAlarmTimeItem = ({ vm, data }) => {
  const h = vm.$createElement;

  return h("hite-form-item", { props: { label: "告警时间：" } }, [
    h(
      "hite-cell-tooltip",
      {
        props: { value: formatterTime(data.alarmTime), useDefaultSlot: true },
      },
      [h("div", [formatterTime(data.alarmTime)])]
    ),
  ]);
};

export const getAlarmTypeItem = ({ vm, data }) => {
  const h = vm.$createElement;

  return h("hite-form-item", { props: { label: "告警类型：" } }, [
    h(
      "hite-cell-tooltip",
      {
        props: { value: data.alarmType, useDefaultSlot: true },
      },
      [
        h("hite-enum", {
          props: {
            enum: "monitor_detector_type",
            value: data.alarmType,
          },
        }),
      ]
    ),
  ]);
};

export const getIndicatorLabelItem = ({ vm, data }) => {
  const h = vm.$createElement;

  return h("hite-form-item", { props: { label: "指标名称：" } }, [
    h(
      "hite-cell-tooltip",
      {
        props: { value: data.indicatorLabel, useDefaultSlot: true },
      },
      [h("div", [data.indicatorLabel])]
    ),
  ]);
};

export const getTrapLabel = ({ vm, data }) => {
  const h = vm.$createElement;

  return h("hite-form-item", { props: { label: "主题：" } }, [
    h(
      "hite-cell-tooltip",
      {
        props: {
          value: data.alarmValue.label,
          useDefaultSlot: true,
        },
      },
      [h("div", [data.alarmValue.label])]
    ),
  ]);
};

export const getSyslogContent = ({ vm, data }) => {
  const h = vm.$createElement;

  return h("hite-form-item", { props: { label: "日志内容：" } }, [
    h(
      "hite-cell-tooltip",
      {
        props: {
          value: data.alarmValue.content,
          useDefaultSlot: true,
        },
      },
      [h("div", [data.alarmValue.content])]
    ),
  ]);
};

export const getAlarmLabelText = (args = {}) => {
  const { data, title = "告警名称" } = args;
  const value = data.alarmLabel || "--";
  return `${title}：${value}`;
};

export const getAlarmLevelText = (args = {}) => {
  const { vm, data, title = "告警等级" } = args;
  const value =
    vm.__translateByEnum("monitor_detector_level", data.alarmLevelCode) || "--";
  return `${title}：${value}`;
};

export const getAlarmTimeText = (args = {}) => {
  const { data, title = "告警时间" } = args;
  const value = formatterTime(data.alarmTime) || "--";
  return `${title}：${value}`;
};

export const getAlarmTypeText = (args = {}) => {
  const { vm, data, title = "告警类型" } = args;
  const value =
    vm.__translateByEnum("monitor_detector_type", data.alarmType) || "--";
  return `${title}：${value}`;
};

export const getTrapLabelText = (args = {}) => {
  const { data, title = "主题" } = args;
  const value = data.alarmValue.label || "--";
  return `${title}：${value}`;
};

export const getSyslogContentText = (args = {}) => {
  const { data, title = "日志内容" } = args;
  const value = data.alarmValue.content || "--";
  return `${title}：${value}`;
};

export const getIndicatorLabelText = (args = {}) => {
  const { data, title = "指标名称" } = args;
  const value = data.indicatorLabel || "--";
  return `${title}：${value}`;
};
