export const protocol2Name = {
  snmp: "snmp_conn",
  ssh: "ssh",
  winrm: "winrm",
  wmic: "wmic",
  onvif: "onvif",
  opcua:"opcua",
};

export const couldTestProtocols = Object.keys(protocol2Name);

export const isShowTestBtn = (val) => {
  return couldTestProtocols.includes(val);
};

export const snmp2SnmpVersion = [
  { value: "2c", label: "V1/V2C" },
  { value: "3", label: "V3" },
];

export const opcuaAuthModes = [
  { value: "anonymous", label: "匿名" },
  { value: "user", label: "用户认证" },
  // { value: "certificate", label: "证书认证" },
];

export const hasUsernameProtocols = ['ssh', 'jdbc', 'wmi', 'onvif', 'winrm', 'wmic'];
export const hasPasswordProtocols = ['ssh', 'jdbc', 'wmi', 'onvif', 'winrm', 'wmic'];
