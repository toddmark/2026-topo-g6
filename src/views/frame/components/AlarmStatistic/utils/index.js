import utils from "@/utils/utils.js";

const formatterTime = (time) => {
  if (!time) {
    return "";
  }
  return utils.timestampToString(time, "YYYY-MM-dd HH:mm:ss");
};

export const openNotify = ({ vm, data }) => {
  // 下次循环执行
  setTimeout(() => {
    const h = vm.$createElement;

    let notifyIns = vm.$hiteNotify({
      customClass: "hite-notification__alarm-tip",
      title: "当前告警",
      message: h(
        "hite-form",
        { props: { labelPosition: "right", labelWidth: "70px" } },
        [
          h("hite-row", {}, [
            h("hite-col", { props: { span: 24 } }, [
              h("hite-form-item", { props: { label: "告警名称：" } }, [
                h(
                  "hite-placeholder",
                  {
                    props: { value: data.alarmLabel, useDefaultSlot: true },
                    on: {
                      click: () => {
                        notifyIns.close();
                        notifyIns = null;

                        vm.$toPage({
                          name: "alarmDetail",
                          params: { id: data.alarmId },
                        });
                      },
                    },
                  },
                  [
                    h(
                      "div",
                      {
                        class: "alarm-tip-content alarm-label",
                      },
                      [data.alarmLabel]
                    ),
                  ]
                ),
              ]),
            ]),
          ]),
          h("hite-row", {}, [
            h("hite-col", { props: { span: 11 } }, [
              h("hite-form-item", { props: { label: "告警等级：" } }, [
                h(
                  "hite-placeholder",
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
              ]),
            ]),
            h("hite-col", { props: { span: 13 } }, [
              h("hite-form-item", { props: { label: "告警时间：" } }, [
                h(
                  "hite-placeholder",
                  {
                    props: { value: data.alarmTime, useDefaultSlot: true },
                  },
                  [h("div", [formatterTime(data.alarmTime)])]
                ),
              ]),
            ]),
          ]),
          h("hite-row", {}, [
            h("hite-col", { props: { span: 11 } }, [
              h("hite-form-item", { props: { label: "指标名称：" } }, [
                h(
                  "hite-placeholder",
                  {
                    props: { value: data.indicatorLabel, useDefaultSlot: true },
                  },
                  [h("div", [data.indicatorLabel])]
                ),
              ]),
            ]),
            h("hite-col", { props: { span: 13 } }, [
              h("hite-form-item", { props: { label: "告警类型：" } }, [
                h(
                  "hite-placeholder",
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
              ]),
            ]),
          ]),
        ]
      ),
      position: "bottom-right",
      duration: 5000,
    });
  }, 0);
};
