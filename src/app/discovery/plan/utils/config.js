export const getDefaultPlan = ({ vm }) => {
  const { ifAddMode } = vm;
  let defaultPlan = {};

  if (ifAddMode) {
    defaultPlan = {
      label: "",
      mode: "res_comp",
      importMode: "manual",
      method: "direct",
      ipRanges: [],
      excludeIpRanges: [],
      metaClasses: [],
      excludeMetaClasses: [],
      depthLimit: 3,
    };
  }

  return defaultPlan;
};

export const getAutoDiscoveryDialogCfg = () => {
  return {
    visible: false,
  };
};
