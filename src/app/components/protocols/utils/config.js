export const getDefaultConfig = () => {
  return {
    tool: {},
    visible: false,
    params: {},
    messages: [],
  };
};

export const getPingConfig = () => {
  return {
    tool: {
      name: "ping",
      label: "PING",
    },
    params: {
      ipAddress: "",
      packageTimeout: 1,
      packageSize: 50,
      packageCount: 5,
      samplingId: null
    },
    messages: [],
  };
};

export const getSnmpConfig = () => {
  return {
    tool: {
      name: "snmp",
      label: "SNMP",
    },
    params: {
      oid: '',
      port: 161,
      ipAddress: '',
      version: null,
      handlerType: 1,
      readCommunity: null,
      writeCommunity: null,
      snmpV3Param: {
        authPass: null,
        authType: null,
        privPass: null,
        privType: null,
        security: null,
        userName: null
      },
      snmpSetParam: {
        dataType: "",
        value: ""
      },
      timeout: 5000,
      samplingId: null
    },
    messages: [],
    props: {
      visitKeyItems: null
    },
  };
};

export const getConfigMap = () => {
  const configMap = {
    "ping": getPingConfig(),
    "snmp": getSnmpConfig(),
  }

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
