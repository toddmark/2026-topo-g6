export const protocol2Name = {
  snmpv3: "snmp",
  snmp: "snmp",
  ssh: "ssh",
  winrm: "winrm",
  wmic: "wmic",
  onvif: "onvif",
};

export const couldTestProtocols = Object.keys(protocol2Name);

export const isShowTestBtn = (val) => {
  return couldTestProtocols.includes(val);
};

export const snmp2SnmpVersion = {
  snmp: "2c",
  snmpv3: "3",
};

export const hasUsernameProtocols = ['ssh', 'jdbc', 'snmpv3', 'wmi', 'onvif', 'winrm', 'wmic'];
export const hasPasswordProtocols = ['ssh', 'jdbc', 'wmi', 'onvif', 'winrm', 'wmic'];
