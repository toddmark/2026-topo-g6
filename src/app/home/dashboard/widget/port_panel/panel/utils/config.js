import { getObject } from "@/utils/index";
import { getCredential } from "./request";

export const getSelCredDialogCfg = () => {
  return {
    visible: false, // 对话框是否可见
    options: [], // 选项列表
    portData: null, // 端口数据
    type: null, // 操作类型，如编辑VLAN、编辑端口状态等
  };
};

const formatPortName = (str) => {
  if (!str) {
    return "";
  }
  let name = str;
  if (name.includes("Module")) {
    name = str.split("-");
    name = name[0];
    name = name.split("Port:");
    name[0] = name[0].replace("Module:", "");
    name = parseInt(name[0]) + "/" + parseInt(name[1]);
  } else {
  }
  return name;
};

export const getContextMenuProps = () => {
  return {
    visible: false,
    x: 0,
    y: 0,
    options: [],
  };
};

export const getSecurityConfigParams = async (args = {}) => {
  const { ifAdminStatus, portData, resourceId, credentialObj } = args;
  const { credential: credentialName, protocol } = credentialObj;
  const params = {
    resourceId, // 资源ID
    shellType: protocol, // 凭据名称，用于指定操作的凭据类型
    operate: ifAdminStatus == 1 ? "closePort" : "openPort", // 操作类型，根据 ifAdminStatus 确定
  };

  const credentialRes = await getCredential({ name: credentialName });

  if (credentialRes.data) {
    const { parameters } = credentialRes.data;

    if (parameters) {
      const { username, password, port, enablePassword } =
        getObject(parameters);

      params.username = username; // 用户名
      params.password = password; // 密码
      params.port = port; // 端口

      if (enablePassword) {
        params.privilegePassword = enablePassword;
      }
    }
  } else {
    console.error("Failed to get credential data");
  }

  params.params = [
    { portName: formatPortName(portData.name), portIndex: portData.index },
  ];

  return params;
};

export const getParamsByOtherCredential = async (args = {}) => {
  const { portData, editPortForm, resourceId, credentialObj } = args;
  const { credential: credentialName, protocol } = credentialObj;
  const params = {
    resourceId, // 资源ID
    shellType: protocol, // 凭据名称，用于指定操作的凭据类型
    operate: "updateVlan", // 操作类型
    params: [
      {
        portName: formatPortName(portData.name),
        vlan: editPortForm.value,
        portIndex: portData.index,
      },
    ],
  };

  const credentialRes = await getCredential({ name: credentialName });

  if (credentialRes.data) {
    const { parameters } = credentialRes.data;

    if (parameters) {
      const { username, password, port, enablePassword } =
        getObject(parameters);

      params.username = username; // 用户名
      params.password = password; // 密码
      params.port = port; // 端口

      if (enablePassword) {
        params.privilegePassword = enablePassword;
      }
    }
  } else {
    console.error("Failed to get credential data");
  }

  return params;
};
