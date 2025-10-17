export const getResourceDialog = () => {
  return {
    show: false,
  };
};

export const getCredentialDialog = () => {
  const credentialDialog = {
    visible: false,
    resourceId: null,
    resource: null,
    ip: null,
    metaClass: null,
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

export const getCredentialsSwitch = () => {
  return ["ssh", "telnet"];
};
