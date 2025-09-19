export const protocol2Name = {
  onvif: "onvif",
};

export const snmp2SnmpVersion = [
  { value: "1", label: "V1" },
  { value: "2c", label: "V1/V2C" },
  { value: "3", label: "V3" },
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

export const opcuaAuthTypes = [
  { value: 1, label: "匿名" },
  { value: 2, label: "用户认证" },
];
