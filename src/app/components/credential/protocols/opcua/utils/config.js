export const getFormRules = (args = {}) => {
  const { isConditionsRequired } = args;
  const rules = {
    name: [
      {
        required: true,
        message:
          "标识不能为空，要求以字母开头，仅可以包含字母、数字、下划线，长度限制3-20个字符",
        trigger: "blur",
        pattern: "^[a-zA-Z][a-zA-Z0-9_]{2,19}$",
      },
    ],
    protocol: [{ required: true, message: "不能为空", trigger: "blur" }],
    conditions: [
      {
        required: isConditionsRequired,
        type: "array",
        message: "不能为空",
        trigger: "change",
      },
    ],
    "parameters.username": [
      { required: true, message: "不能为空", trigger: "change" },
    ],
    "parameters.port": [
      { required: true, message: "不能为空", trigger: "change" },
    ],
    "parameters.opcuaAuthType": [
      { required: true, message: "不能为空", trigger: "change" },
    ],
    "parameters.opcuaSecurityPolicy": [
      { required: true, message: "不能为空", trigger: "change" },
    ],
    "parameters.opcuaMessageSecurityMode": [
      { required: true, message: "不能为空", trigger: "change" },
    ],
  };

  return rules;
};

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
