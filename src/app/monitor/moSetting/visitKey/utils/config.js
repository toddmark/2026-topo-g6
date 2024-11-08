export const protocol2Name = {
  snmp: "snmp_conn",
  ssh: "ssh",
  winrm: "winrm",
  wmic: "wmic",
  onvif: "onvif",
  opcua: "opcua",
  telnet: "telnet",
  mongodb: "mongodb",
  http: "http",
  jedis: "jedis",
  jmx: "jmx",
  mqtt: "mqtt",
  jdbc: "jdbc",
};

export const couldTestProtocols = Object.keys(protocol2Name);

export const isShowTestBtn = (val) => {
  return couldTestProtocols.includes(val);
};

export const snmp2SnmpVersion = [
  { value: "2c", label: "V1/V2C" },
  { value: "3", label: "V3" },
];

export const opcuaAuthTypes = [
  { value: 1, label: "匿名" },
  { value: 2, label: "用户认证" },
  // { value: 3, label: "证书认证" },
];

export const opcuaSecurityPolicies = [
  { value: "None", label: "无" },
  { value: "Basic128Rsa15", label: "Basic128Rsa15" },
  { value: "Basic256", label: "Basic256" },
  { value: "Basic256Sha256", label: "Basic256Sha256" },
  { value: "Aes128_Sha256_RsaOaep", label: "Aes128_Sha256_RsaOaep" },
  { value: "Aes256_Sha256_RsaPss", label: "Aes256_Sha256_RsaPss" },
];

export const opcuaMessageSecurityModes = [
  { value: 1, label: "无" },
  { value: 2, label: "仅签名" },
  { value: 3, label: "签名且加密" },
];

export const hasUsernameProtocols = [
  "ssh",
  "jdbc",
  "wmi",
  "onvif",
  "winrm",
  "wmic",
  "telnet",
  "mongodb",
  "http",
  "jedis",
  "jmx",
  "mqtt",
];
export const requireUsernameProtocols = [
  "ssh",
  "jdbc",
  "wmi",
  "onvif",
  "winrm",
  "wmic",
  "telnet",
  "mongodb",
  "mqtt",
];

export const isUsernameRequired = ({ form }) => {
  const ifInRequire = requireUsernameProtocols.includes(form.protocol);
  const ifSnmp3 =
    form.protocol === "snmp" && form.parameters.snmpVersion == "3";
  const ifOpcua2 =
    form.protocol === "opcua" && form.parameters.opcuaAuthType == 2;

  return ifInRequire || ifSnmp3 || ifOpcua2;
};

export const hasPasswordProtocols = [
  "ssh",
  "jdbc",
  "wmi",
  "onvif",
  "winrm",
  "wmic",
  "telnet",
  "mongodb",
  "http",
  "jedis",
  "jmx",
  "mqtt",
];
export const requirePortProtocols = [
  "ssh",
  "snmp",
  "jdbc",
  "opcua",
  "telnet",
  "mongodb",
  "http",
  "jedis",
  "jmx",
  "mqtt",
];
export const hasEnablePasswordProtocols = ["ssh", "telnet"];

export const getDefaultForm = () => {
  return {
    conditions: [],
    description: "",
    flag: "1",
    name: "",
    parameters: {},
    protocol: "",
    resourceClass: "Resource",
  };
};

export const ADD = "ADD";
export const EDIT = "EDIT";
export const DETAIL = "DETAIL";

export const protocol2Root = {
  jdbc: "database",
};
