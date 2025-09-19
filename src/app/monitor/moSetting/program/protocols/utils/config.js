export const getDefaultConfig = () => {
  return {
    tool: {},
    visible: false,
    params: {},
  };
};

export const getSnmpConfig = () => {
  return {
    tool: {
      name: "snmp",
      label: "SNMP",
    },
    params: {
      ip: "",
      scriptContent: "",
      resourceClass: "resource",
      protocol: "snmp",
      appId: null,
      parameters: {
        snmpVersion: "",
        communityRead: "",
        port: 161,
      },
      snmpSetParam: {
        dataType: "",
        value: "",
      },
    },
    props: {
      visitKeyItems: null,
    },
  };
};

export const getSSHConfig = () => {
  return {
    tool: {
      name: "ssh",
      label: "SSH",
    },
    params: {
      ip: "",
      scriptContent: "",
      resourceClass: "resource",
      protocol: "ssh",
      appId: null,
      parameters: {
        username: "",
        password: "",
        port: 22,
      },
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getOpcUaConfig = () => {
  return {
    tool: {
      name: "opcua",
      type: "opcua",
      label: "OPC-UA",
    },
    params: {
      ip: "",
      scriptContent: "",
      resourceClass: "resource",
      protocol: "opcua",
      parameters: {
        port: 4840,
        securityPolicy: "None",
        messageSecurityMode: "None",
        authType: 1,
        username: "",
        password: "",
      },
    },
    props: {},
  };
};

export const getConfigMap = () => {
  const configMap = {
    snmp: getSnmpConfig(),
    ssh: getSSHConfig(),
    opcua: getOpcUaConfig(),
  };

  return configMap;
};

export const name2Config = (name) => {
  let config = null;
  const configMap = getConfigMap();
  const targetConfig = configMap[name];

  if (targetConfig) {
    config = targetConfig;
  }

  return config;
};

export const resetConfig = (config) => {
  config.tool = {};
  config.params = {};
  config.messages.splice(0, config.messages.length);
};

export const handlerTypeOpts = [
  {
    value: 1,
    label: "Get",
  },
  {
    value: 2,
    label: "Get Next",
  },
  {
    value: 3,
    label: "Table View",
  },
  {
    value: 4,
    label: "Set",
  },
];

export const versionOpts = [
  { value: "1", label: 'V1' },
  { value: "2c", label: 'V1/V2C' },
  { value: "3", label: 'V3' },
];
