export const protocol2Name = {
  snmpv3: "snmp",
  snmp: "snmp",
};

export const couldTestProtocols = Object.keys(protocol2Name);

export const isShowTestBtn = (val) => {
  return couldTestProtocols.includes(val);
};