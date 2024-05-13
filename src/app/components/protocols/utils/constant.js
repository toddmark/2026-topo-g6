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

export const opcuaAuthTypes = [
  { value: 1, label: "匿名" },
  { value: 2, label: "用户认证" },
  // { value: "certificate", label: "证书认证" },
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
  {value: 1, label: "无"},
  {value: 2, label: "仅签名"},
  {value: 3, label: "签名且加密"},
];
