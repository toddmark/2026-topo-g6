export const getVideoDialogCfg = () => {
  return {
    visible: false,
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
