export const topo = "topology";
export const _viewId = "_viewId";
export const _updateId = "_updateId";
export const _deleteId = "_deleteId";
export const type2Key = {
  view: _viewId,
  update: _updateId,
  delete: _deleteId,
};

const defaultCheckedKeys = [
  "overview",
  "industrialScreen",
  "message",
  "topology",
  "performance",
  "alarm",
  "terminalLocation",
  "subnetManagement",
  "dataFetchingDevice",
  "accessList",
  "trap",
  "syslog",
  "resourceDB",
  "discoveryRecord",
  "healthReports",
  "tool",
  "mib",
  "knowledge",
  "reportItems",
  "about",
];

export const checkedKeysSet = new Set(defaultCheckedKeys);
