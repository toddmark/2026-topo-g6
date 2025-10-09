export const snmp2SnmpVersion = Object.freeze([
  { value: "1", label: "V1" },
  { value: "2c", label: "V1/V2C" },
  { value: "3", label: "V3" },
]);

export const securityOpts = Object.freeze([
  {
    label: "authNoPriv",
    value: 2,
  },
  {
    label: "authPriv",
    value: 3,
  },
]);

export const authTypeOpts = Object.freeze([
  {
    label: "SHA",
    value: 0,
  },
  {
    label: "MD5",
    value: 1,
  },
  {
    label: "SHA256",
    value: 2,
  },
]);

export const privTypeOpts = Object.freeze([
  {
    label: "DES",
    value: 0,
  },
  {
    label: "DESEDE",
    value: 1,
  },
  {
    label: "AES128",
    value: 2,
  },
  {
    label: "AES192",
    value: 3,
  },
  {
    label: "AES256",
    value: 4,
  },
]);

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
    "parameters.snmpVersion": [
      { required: true, message: "不能为空", trigger: "change" },
    ],
    "parameters.username": [
      { required: true, message: "不能为空", trigger: "change" },
    ],
    "parameters.port": [
      { required: true, message: "不能为空", trigger: "change" },
    ],
    "parameters.communityRead": [
      { required: true, message: "不能为空", trigger: "blur" },
    ],
  };

  return rules;
};
