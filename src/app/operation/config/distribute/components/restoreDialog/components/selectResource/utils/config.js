export const getResourceDialog = () => {
  const resourceDialog = {
    show: false,
    loading: false,
    selectedResourceIds: [],
    metaClass: "",
    config: {
      selectMode: "multi",
      columns: [],
      sort: { column: "updatedTime", order: "desc" },
    },
    page: [],
  };

  return resourceDialog;
};

export const getCredentialDialog = () => {
  const credentialDialog = {
    visible: false,
    resourceId: null,
  };

  return credentialDialog;
};

export const getTestingCfg = () => {
  return {
    loading: false,
    text: "测试中",
    textDot: "true",
    progress: { percentage: 0 },
  };
};
