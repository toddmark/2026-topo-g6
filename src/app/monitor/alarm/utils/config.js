export const getVideoDialogCfg = () => {
  return {
    visible: false,
  };
};

export const getRecoverDialogCfg = () => {
  return {
    visible: false,
    ids: [],
    tip: "是否恢复所选告警？",
    recoverAll: false,
    alarmType: null,
  };
};

export const getStatus2SourceKey = () => {
  return {
    ALARM: "alarmSource",
    RECOVER: "recoverSource",
  };
};

export const getDefaultTrapRuleForm = (args = {}) => {
  const { flag } = args;

  return {
    alarmConfig: {
      filters: [],
    },
    enable: true,
    ip: "",
    label: "",
    flag: flag || "1",
    level: 1,
    oid: "",
    alarmSpecific: "",
    restoreConfig: {
      filters: [],
    },
    trapType: "",
    restoreTrapType: "",
    restoreOid: "",
    restoreCustom: false,
    restoreSpecific: "",
    version: "V1",
    noticeMethodId: null,
  };
};
export const formatIpCollectedValue = (args = {}) => {
  let { value } = args;

  value = value != null && value != "" ? value : {};

  value.variable =
    value.variable != null && value.variable != "" ? value.variable : {};

  return value;
};

export const formatCollectedValue = (args = {}) => {
  let { value } = args;

  value = value != null && value != "" ? JSON.parse(value) : {};

  value.variable =
    value.variable != null && value.variable != ""
      ? JSON.parse(value.variable)
      : {};

  return value;
};

export const getBatchRecoverDialogCfg = () => {
  return {
    visible: false,
    form: {
      alarmIds: [],
      delayTime: 0,
      confirmData: {
        confirmInfo: "",
      },
      deleted: false,
      timing: false,
      timeout: null,
      detectorId: null,
      detectorLabel: "",
    },
  };
};

export const getAddToWhiteListDialogCfg = () => {
  return {
    visible: false,
    list: [],
  };
};

export const getImportAlarmDialogCfg = () => {
  return {
    visible: false,
  };
};
