export const getDefaultConfig = () => {
  return {
    tool: {},
    visible: false,
    props: {},
    params: {},
  };
};

export const getPingConfig = () => {
  return {
    tool: {
      name: "ping",
      type: "ping",
      label: "Ping测试",
    },
    params: {
      ipAddress: "",
      packageTimeout: 1,
      packageSize: 32,
      packageCount: 5,
      samplingId: null,
    },
    props: {
      ipAddress: {
        readonlys: [false, false, false, false],
      },
      metaClass: void 0,
    },
    messages: [],
  };
};

export const getSnmpConfig = () => {
  return {
    tool: {
      name: "snmp",
      type: "snmp",
      label: "SNMP浏览",
    },
    params: {
      oid: "",
      port: 161,
      ipAddress: "",
      version: 2,
      handlerType: 1,
      readCommunity: null,
      writeCommunity: null,
      snmpV3Param: {
        authPass: null,
        authType: null,
        privPass: null,
        privType: null,
        security: null,
        userName: null,
      },
      snmpSetParam: {
        dataType: "",
        value: "",
      },
      timeout: 5000,
      samplingId: null,
    },
    props: {
      visitKeyItems: null,
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getSSHConfig = () => {
  return {
    tool: {
      name: "ssh",
      type: "ssh",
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
      samplingId: null,
      protocol: "-1",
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
      ipAddress: "",
      username: "",
      password: "",
      port: 4840,
      opcuaAuthType: 1,
      opcuaSecurityPolicy:'None',
      opcuaMessageSecurityMode:1,
      samplingId: null
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getTelnetConfig = () => {
  return {
    tool: {
      name: "telnet",
      type: "telnet",
      label: "Telnet连接",
    },
    params: {
      ipAddress: "",
      userName: "",
      password: "",
      // ipAddress: "192.168.7.26",
      // userName: "root",
      // password: "Centos76",
      port: 23,
      samplingId: null,
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getOnvifConfig = () => {
  return {
    tool: {
      name: "onvif",
      type: "onvif",
      label: "Onvif",
    },
    params: {
      ipAddress: "",
      username: "",
      password: "",
      port: void 0,
      // ipAddress: "192.168.200.100",
      // username: "operator",
      // password: "Hitecam9",
      samplingId: null,
    },
    props: {
      metaClass: void 0,
      showVideo: true,
      showExcuteResult: false,
      showCredential: true,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getSnmpConnConfig = () => {
  return {
    tool: {
      name: "snmp-conn",
      type: "snmp_conn",
      label: "SNMP测试",
    },
    params: {
      port: 161,
      ipAddress: "",
      version: 2,
      handlerType: 1,
      readCommunity: null,
      writeCommunity: null,
      snmpV3Param: {
        authPass: null,
        authType: null,
        privPass: null,
        privType: null,
        security: null,
        userName: null,
      },
      snmpSetParam: {
        dataType: "",
        value: "",
      },
      timeout: 5000,
      samplingId: null,
    },
    props: {
      visitKeyItems: null,
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getWebConfig = () => {
  return {
    tool: {
      name: "web",
      type: "web",
      label: "WEB访问",
    },
    params: {
      resourceId: null,
    },
    props: {
      metaClass: void 0,
    },
  };
};

export const getWinrmConfig = () => {
  return {
    tool: {
      name: "winrm",
      type: "winrm",
      label: "WinRM连接",
    },
    params: {
      ipAddress: "",
      userName: "",
      password: "",
      // ipAddress: "192.168.7.26",
      // userName: "root",
      // password: "Centos76",
      port: 5985,
      samplingId: null,
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getWmicConfig = () => {
  return {
    tool: {
      name: "wmic",
      type: "wmic",
      label: "Wmic连接",
    },
    params: {
      ipAddress: "",
      userName: "",
      password: "",
      // ipAddress: "192.168.7.26",
      // userName: "root",
      // password: "Centos76",
      samplingId: null,
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getIpmiConfig = () => {
  return {
    tool: {
      name: "ipmi",
      type: "ipmi",
      label: "Ipmi连接",
    },
    params: {
      ipAddress: "",
      userName: "",
      password: "",
      // ipAddress: "192.168.7.26",
      // userName: "root",
      // password: "Centos76",
      samplingId: null,
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getSqlConfig = () => {
  return {
    tool: {
      name: "sql",
      type: "sql_execute",
      label: "SQL执行",
    },
    params: {
      ipAddress: "",
      username: "",
      password: "",
      // ipAddress: "192.168.7.26",
      // username: "root",
      // password: "Centos76",
      database: "",
      resource: "",
      port: 3306,
      samplingId: null,
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getMongoDBConfig = () => {
  return {
    tool: {
      name: "mongodb",
      type: "mongodb",
      label: "MongoDB连接",
    },
    params: {
      ipAddress: "",
      username: "",
      password: "",
      // ipAddress: "192.168.7.26",
      // username: "root",
      // password: "Centos76",
      database: "",
      port: 27017,
      samplingId: null,
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getHttpConfig = () => {
  return {
    tool: {
      name: "http",
      type: "http",
      label: "HTTP连接",
    },
    params: {
      ipAddress: "",
      username: "",
      password: "",
      // ipAddress: "192.168.7.26",
      // username: "root",
      // password: "Centos76",
      resource: "",
      port: 8086,
      location:"",
      samplingId: null,
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getJedisConfig = () => {
  return {
    tool: {
      name: "jedis",
      type: "jedis",
      label: "JEDIS连接",
    },
    params: {
      ipAddress: "",
      username: "",
      password: "",
      // ipAddress: "192.168.7.26",
      // username: "root",
      // password: "Centos76",
      port: 6379,
      samplingId: null,
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getJmxConfig = () => {
  return {
    tool: {
      name: "jmx",
      type: "jmx",
      label: "JMX连接",
    },
    params: {
      ipAddress: "",
      username: "",
      password: "",
      // ipAddress: "192.168.7.26",
      // username: "root",
      // password: "Centos76",
      port: 6379,
      samplingId: null,
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getMqttConfig = () => {
  return {
    tool: {
      name: "mqtt",
      type: "mqtt",
      label: "MQTT连接",
    },
    params: {
      ipAddress: "",
      username: "",
      password: "",
      // ipAddress: "192.168.7.26",
      // username: "root",
      // password: "Centos76",
      port: 6379,
      samplingId: null,
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getJdbcConfig = () => {
  return {
    tool: {
      name: "jdbc",
      type: "jdbc",
      label: "JDBC测试",
    },
    params: {
      ipAddress: "",
      username: "",
      password: "",
      // ipAddress: "192.168.7.26",
      // username: "root",
      // password: "Centos76",
      database: "",
      resource: "",
      port: 3306,
      samplingId: null,
    },
    props: {
      metaClass: void 0,
      autoFetchCredential: false,
      defaultResourceId: void 0,
    },
  };
};

export const getHiviewConfig = () => {
  return {
    tool: {
      name: "hiview",
      type: "hiview",
      label: "Hiview",
    },
    params: {
      ipAddress: "",
      username: "",
      password: "",
    },
    props: {
      metaClass: "hirschmann",
      defaultResourceId: void 0,
    },
  };
};

export const getConfigMap = () => {
  const configMap = {
    ping: getPingConfig(),
    snmp: getSnmpConfig(),
    ssh: getSSHConfig(),
    telnet: getTelnetConfig(),
    onvif: getOnvifConfig(),
    snmp_conn: getSnmpConnConfig(),
    web: getWebConfig(),
    winrm: getWinrmConfig(),
    wmic: getWmicConfig(),
    opcua: getOpcUaConfig(),
    mongodb: getMongoDBConfig(),
    http: getHttpConfig(),
    jedis: getJedisConfig(),
    jmx: getJmxConfig(),
    mqtt: getMqttConfig(),
    jdbc: getJdbcConfig(),
    ipmi: getIpmiConfig(),
    sql_execute: getSqlConfig(),
    hiview: getHiviewConfig(),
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
