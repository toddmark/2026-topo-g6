export const getDefaultConfig = () => {
  return {
    tool: {},
    visible: false,
    params: {},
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
    props: {
      visitKeyItems: null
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
      ipAddress: "",
      userName: "",
      password: "",
      // ipAddress: "192.168.7.26",
      // userName: "root",
      // password: "Centos76",
      port: 22,
      samplingId: null
    },
  };
};

export const getConfigMap = () => {
  const configMap = {
    "ping": getPingConfig(),
    "snmp": getSnmpConfig(),
    "ssh": getSSHConfig(),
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

export const handlerTypeOpts = [
  {
    value: 1,
    label: 'Get'
  },
  {
    value: 2,
    label: 'Get Next'
  },
  {
    value: 3,
    label: 'Table View'
  },
  {
    value: 4,
    label: 'Set'
  },
];

export const versionOpts = [
  { value: 1, label: 'v1' },
  { value: 2, label: 'v2c' },
  { value: 3, label: 'v3' },
];
