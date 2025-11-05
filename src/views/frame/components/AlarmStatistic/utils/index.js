import { tryParse } from "@/utils/index";
import {
  getAlarmLabelItem,
  getAlarmLevelItem,
  getAlarmTimeItem,
  getAlarmTypeItem,
  getTrapLabel,
  getSyslogContent,
  getIndicatorLabelItem,
} from "./config";

const getDuration = (data) => {
  // 不要自动关闭，设为 0 则不会自动关闭
  if (!data.autoClose) {
    return 0;
  }

  return 5000;
};

const openTrapNotify = ({ vm, data }) => {
  // 下次循环执行
  setTimeout(() => {
    const h = vm.$createElement;
    const scope = {};

    scope.notifyIns = vm.$hiteNotify({
      customClass: "hite-notification__alarm-tip",
      title: data.alarmStatus === "RECOVER" ? "恢复告警" : "产生告警",
      message: h(
        "hite-form",
        { props: { labelPosition: "right", labelWidth: "70px" } },
        [
          h("hite-row", {}, [
            h("hite-col", { props: { span: 24 } }, [
              getAlarmLabelItem({ vm, data, scope }),
            ]),
          ]),
          h("hite-row", {}, [
            h("hite-col", { props: { span: 11 } }, [
              getAlarmLevelItem({ vm, data, scope }),
            ]),
            h("hite-col", { props: { span: 13 } }, [
              getAlarmTimeItem({ vm, data, scope }),
            ]),
          ]),
          h("hite-row", {}, [
            h("hite-col", { props: { span: 11 } }, [
              getAlarmTypeItem({ vm, data, scope }),
            ]),
            h("hite-col", { props: { span: 13 } }, [
              getTrapLabel({ vm, data, scope }),
            ]),
          ]),
        ]
      ),
      position: "bottom-right",
      duration: getDuration(data),
    });
  }, 0);
};

const openSyslogNotify = ({ vm, data }) => {
  // 下次循环执行
  setTimeout(() => {
    const h = vm.$createElement;
    const scope = {};

    scope.notifyIns = vm.$hiteNotify({
      customClass: "hite-notification__alarm-tip",
      title: data.alarmStatus === "RECOVER" ? "恢复告警" : "产生告警",
      message: h(
        "hite-form",
        { props: { labelPosition: "right", labelWidth: "70px" } },
        [
          h("hite-row", {}, [
            h("hite-col", { props: { span: 24 } }, [
              getAlarmLabelItem({ vm, data, scope }),
            ]),
          ]),
          h("hite-row", {}, [
            h("hite-col", { props: { span: 11 } }, [
              getAlarmLevelItem({ vm, data, scope }),
            ]),
            h("hite-col", { props: { span: 13 } }, [
              getAlarmTimeItem({ vm, data, scope }),
            ]),
          ]),
          h("hite-row", {}, [
            h("hite-col", { props: { span: 11 } }, [
              getAlarmTypeItem({ vm, data, scope }),
            ]),
            h("hite-col", { props: { span: 13 } }, [
              getSyslogContent({ vm, data, scope }),
            ]),
          ]),
        ]
      ),
      position: "bottom-right",
      duration: getDuration(data),
    });
  }, 0);
};

const openIpNotify = ({ vm, data }) => {
  // 下次循环执行
  setTimeout(() => {
    const h = vm.$createElement;
    const scope = {};

    scope.notifyIns = vm.$hiteNotify({
      customClass: "hite-notification__alarm-tip",
      title: data.alarmStatus === "RECOVER" ? "恢复告警" : "产生告警",
      message: h(
        "hite-form",
        { props: { labelPosition: "right", labelWidth: "70px" } },
        [
          h("hite-row", {}, [
            h("hite-col", { props: { span: 24 } }, [
              getAlarmLabelItem({ vm, data, scope }),
            ]),
          ]),
          h("hite-row", {}, [
            h("hite-col", { props: { span: 11 } }, [
              getAlarmLevelItem({ vm, data, scope }),
            ]),
            h("hite-col", { props: { span: 13 } }, [
              getAlarmTimeItem({ vm, data, scope }),
            ]),
          ]),
          h("hite-row", {}, [
            h("hite-col", { props: { span: 11 } }, [
              getAlarmTypeItem({ vm, data, scope }),
            ]),
          ]),
        ]
      ),
      position: "bottom-right",
      duration: getDuration(data),
    });
  }, 0);
};

const openCommonNotify = ({ vm, data }) => {
  // 下次循环执行
  setTimeout(() => {
    const h = vm.$createElement;
    const scope = {};

    scope.notifyIns = vm.$hiteNotify({
      customClass: "hite-notification__alarm-tip",
      title: data.alarmStatus === "RECOVER" ? "恢复告警" : "产生告警",
      message: h(
        "hite-form",
        { props: { labelPosition: "right", labelWidth: "70px" } },
        [
          h("hite-row", {}, [
            h("hite-col", { props: { span: 24 } }, [
              getAlarmLabelItem({ vm, data, scope }),
            ]),
          ]),
          h("hite-row", {}, [
            h("hite-col", { props: { span: 11 } }, [
              getAlarmLevelItem({ vm, data, scope }),
            ]),
            h("hite-col", { props: { span: 13 } }, [
              getAlarmTimeItem({ vm, data, scope }),
            ]),
          ]),
          h("hite-row", {}, [
            h("hite-col", { props: { span: 11 } }, [
              getAlarmTypeItem({ vm, data, scope }),
            ]),
            h("hite-col", { props: { span: 13 } }, [
              getIndicatorLabelItem({ vm, data, scope }),
            ]),
          ]),
        ]
      ),
      position: "bottom-right",
      duration: getDuration(data),
    });
  }, 0);
};

export const openNotify = ({ vm, data }) => {
  data = JSON.parse(JSON.stringify(data));
  data.alarmValue = tryParse(data.alarmValue);
  const { alarmType } = data;

  if (alarmType === "trap") {
    openTrapNotify({ vm, data });
  } else if (alarmType === "syslog") {
    openSyslogNotify({ vm, data });
  } else if (alarmType === "ip") {
    openIpNotify({ vm, data });
  } else {
    openCommonNotify({ vm, data });
  }
};
