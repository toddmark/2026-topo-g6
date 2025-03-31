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
