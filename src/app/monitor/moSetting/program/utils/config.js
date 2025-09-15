export const protocol2Name = {
  snmp: "snmp",
  shell: "ssh",
  opcua: "opcua",
};

export const couldTestProtocols = Object.keys(protocol2Name);

export const isShowTestBtn = (val) => {
  return couldTestProtocols.includes(val);
};
