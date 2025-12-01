import { tryParse } from "@/utils/index";
import {
  setBeenRequestedPermissionFlag,
  getBeenRequestedPermissionFlag,
} from "./systemNoticeFlag";
import {
  getAlarmLabelItem,
  getAlarmLevelItem,
  getAlarmTimeItem,
  getAlarmTypeItem,
  getTrapLabel,
  getSyslogContent,
  getIndicatorLabelItem,
  getAlarmLabelText,
  getAlarmLevelText,
  getAlarmTimeText,
  getAlarmTypeText,
  getTrapLabelText,
  getSyslogContentText,
  getIndicatorLabelText,
} from "./config";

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
      duration: 5000,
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
      duration: 5000,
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
      duration: 5000,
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
      duration: 5000,
    });
  }, 0);
};

// 界面提示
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

export const openTrapNotification = ({ vm, data }) => {
  const title = data.alarmStatus === "RECOVER" ? "恢复告警" : "产生告警";
  const alarmLabelText = getAlarmLabelText({ data });
  const alarmLevelText = getAlarmLevelText({ vm, data });
  const alarmTimeText = getAlarmTimeText({ data });
  const alarmTypeText = getAlarmTypeText({ vm, data });
  const trapLabelText = getTrapLabelText({ data });
  const body = [
    alarmLabelText,
    alarmLevelText,
    alarmTimeText,
    alarmTypeText,
    trapLabelText,
  ].join("\n");

  new Notification(title, { body });
};

export const openSyslogNotification = ({ vm, data }) => {
  const title = data.alarmStatus === "RECOVER" ? "恢复告警" : "产生告警";
  const alarmLabelText = getAlarmLabelText({ data });
  const alarmLevelText = getAlarmLevelText({ vm, data });
  const alarmTimeText = getAlarmTimeText({ data });
  const alarmTypeText = getAlarmTypeText({ vm, data });
  const syslogContentText = getSyslogContentText({ data });
  const body = [
    alarmLabelText,
    alarmLevelText,
    alarmTimeText,
    alarmTypeText,
    syslogContentText,
  ].join("\n");

  new Notification(title, { body });
};

export const openIpNotification = ({ vm, data }) => {
  const title = data.alarmStatus === "RECOVER" ? "恢复告警" : "产生告警";
  const alarmLabelText = getAlarmLabelText({ data });
  const alarmLevelText = getAlarmLevelText({ vm, data });
  const alarmTimeText = getAlarmTimeText({ data });
  const alarmTypeText = getAlarmTypeText({ vm, data });
  const body = [
    alarmLabelText,
    alarmLevelText,
    alarmTimeText,
    alarmTypeText,
  ].join("\n");

  new Notification(title, { body });
};

export const openCommonNotification = ({ vm, data }) => {
  const title = data.alarmStatus === "RECOVER" ? "恢复告警" : "产生告警";
  const alarmLabelText = getAlarmLabelText({ data });
  const alarmLevelText = getAlarmLevelText({ vm, data });
  const alarmTimeText = getAlarmTimeText({ data });
  const alarmTypeText = getAlarmTypeText({ vm, data });
  const indicatorLabelText = getIndicatorLabelText({ data });
  const body = [
    alarmLabelText,
    alarmLevelText,
    alarmTimeText,
    alarmTypeText,
    indicatorLabelText,
  ].join("\n");

  new Notification(title, { body });
};

// 系统提示
export const openNotification = async ({ vm, data }) => {
  const beenRequestedPermissionFlag = getBeenRequestedPermissionFlag();

  // 如果当前开启了系统提示，那么调用系统通知
  if (Notification.permission === "granted") {
    data = JSON.parse(JSON.stringify(data));
    data.alarmValue = tryParse(data.alarmValue);
    const { alarmType } = data;

    // 使用时间间隔以避免某些浏览器（包括 Firefox）在特定时间内出现过多通知时会阻止通知
    setTimeout(() => {
      if (alarmType === "trap") {
        openTrapNotification({ vm, data });
      } else if (alarmType === "syslog") {
        openSyslogNotification({ vm, data });
      } else if (alarmType === "ip") {
        openIpNotification({ vm, data });
      } else {
        openCommonNotification({ vm, data });
      }
    }, 200);
  } else {
    // 如果没有开启系统提示，先判断是否询问过用户是否需要开启
    // 如果没有询问过
    if (!beenRequestedPermissionFlag) {
      // 存储询问结果为已询问
      setBeenRequestedPermissionFlag();
      // 询问用户是否开启
      const status = await Notification.requestPermission();
      const newSupportNotice = status === "granted";

      if (newSupportNotice) {
        // 如果用户选择开启通知，那么重新推送一遍本条消息
        return openNotification({ vm, data });
      } else {
        // 打开引导用户开启通知的弹窗
        vm.$store.dispatch("app/openDetectNoticeDialog");
      }
    }
  }
};
