export const protocol2Name = {
  snmpv3: "snmp",
  snmp: "snmp",
  ssh: "ssh",
  ssh1: "ssh",
  ssh2: "ssh",
  winrm: "winrm",
  wmic: "wmic",
  onvif: "onvif",
};

export const sshProtocal2Value = {
  ssh1: "1",
  ssh2: "2",
  ssh: "-1",
};

export const couldTestProtocols = Object.keys(protocol2Name);

export const isShowTestBtn = (val) => {
  return couldTestProtocols.includes(val);
};

export const snmp2SnmpVersion = {
  snmp: "2c",
  snmpv3: "3",
};

export const hasUsernameProtocols = ['ssh', 'ssh1', 'ssh2', 'jdbc', 'snmpv3', 'wmi', 'onvif', 'winrm', 'wmic'];
export const hasPasswordProtocols = ['ssh', 'ssh1', 'ssh2', 'jdbc', 'wmi', 'onvif', 'winrm', 'wmic'];
