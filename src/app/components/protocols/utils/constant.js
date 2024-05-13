export const protocolOptions = [
  {
    label: "SSH-1",
    value: "1",
  },
  {
    label: "SSH-2",
    value: "2",
  },
  {
    label: "自动",
    value: "-1",
  },
];

export const handlerTypeOpts = [
  {
    value: 1,
    label: "Get",
  },
  {
    value: 2,
    label: "Get Next",
  },
  {
    value: 3,
    label: "Table View",
  },
  {
    value: 4,
    label: "Set",
  },
];

export const versionOpts = [
  { value: 2, label: "V1/V2C" },
  { value: 3, label: "V3" },
  // { value: 3, label: "v3" },
];

export const fangwenxieyiOpts = [
  { value: "onvif", label: "onvif" }
];

export const opcuaAuthModes = [
  { value: "anonymous", label: "匿名" },
  { value: "user", label: "用户认证" },
  // { value: "certificate", label: "证书认证" },
];
