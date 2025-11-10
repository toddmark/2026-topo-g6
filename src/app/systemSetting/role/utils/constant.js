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
  "message",
  "topology",
  "performance",
  "alarm",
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
  // "knowledge",
  // "kbManagement",
  "reportItems",
  "about",
];
export const checkedKeysSet = new Set(defaultCheckedKeys);

export const defaultIpRangeRoleCheckedKeys = [
  // "monitor",
  "topology",
  "performance",
  "alarm",
  "configChange",
  "trap",
  "syslog",
  "monitorDevice",
  // "resource",
  "resourceDB",
  "discoveryRecord",
  "discoveryPlan",
  "visitKey",
  // "operation",
  "tool",
  "mib",
  // "configManagement",
  "configCheck",
  "configBackupTasks",
  "configDistribute",
  "configHistory",
  "configChangingNotice",
  "oidTranslateLib",
  "trapTranslate",
  "kb",
  "knowledge",
  "kbManagement",
  "kbType",
  "kbLabel",

  // "report",
  "reportItems",
  "reportRule",
  "reportTemplate",
  "reportNotice",
  // "systemSetting",
  "account",
  "accountGroup",
  "role",
  "person",
  "organization",
  "dictionary",
  "menu",
  "about",
];

export const onlyReadMenuIpRange = [
  "account",
  "accountGroup",
  "role",
  "person",
  "organization",
  "dictionary",
  "menu",
  "about"]

export const defaultResourceCheckedKeys = [
  "topology",
  "performance",
  "alarm",
  "trap",
  "syslog",
]

export const onlyReadMenuResource = [
  "topology",
];
