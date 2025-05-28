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

export const getDefaultTrapRuleForm = () => {
  return {
    alarmConfig: {
      filters: []
    },
    enable: true,
    ip: "",
    label: "",
    flag: "1",
    level: 1,
    oid: "",
    alarmSpecific: "",
    restoreConfig: {
      filters: []
    },
    trapType: "",
    restoreTrapType: "",
    restoreOid: "",
    restoreCustom: false,
    restoreSpecific: "",
    version: "V1",
    noticeMethodId: null,
  };
}
