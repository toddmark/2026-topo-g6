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
