export const getDefaultPlan = ({ vm }) => {
  const { ifAddMode } = vm;
  let defaultPlan = {};

  if (ifAddMode) {
    defaultPlan = {
      label: "",
      importMode: "manual",
      method: "direct",
      ipRanges: [],
      excludeIpRanges: [],
      metaClasses: [],
      excludeMetaClasses: [],
      depthLimit: 3,
      discoverLink: 1, // 发现链路，0：不发现，1：发现
      credentialList: [], // 访问凭据列表
    };
  }

  return defaultPlan;
};

export const getAutoDiscoveryDialogCfg = () => {
  return {
    visible: false,
  };
};

export const getResultCfg = () => {
  return {
    visible: false,
    id: null,
  };
};
