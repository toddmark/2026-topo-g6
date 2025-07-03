import { cloneDeep } from "lodash";

export const getOpcuaParams = (args = {}) => {
  const { params = {} } = args;
  const data = cloneDeep(params);

  let {
    ipAddress,
    port,
    opcuaAuthType: authType,
    opcuaSecurityPolicy: securityPolicy,
    opcuaMessageSecurityMode: messageSecurityMode,
    username,
    password,
  } = data;

  if (messageSecurityMode === 1) {
    messageSecurityMode = "None";
  }

  return {
    ipAddress,
    port,
    authType,
    securityPolicy,
    messageSecurityMode,
    username,
    password,
  };
};
