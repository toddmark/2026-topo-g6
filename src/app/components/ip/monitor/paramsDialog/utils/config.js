export const getMonitorParamsDialogCfg = () => {
  return {
    visible: false,
  };
};

export const getSettings = () => {
  return {
    interval: 10,
    otherInterval: 300,
    timeout: 1000,
    packageCount: 3,
    packageSize: 50,
    tcpPorts: ["80", "22"],
    arpTimeout: 1,
    arpEnable: true,
  };
};

export const getRules = () => {
  const checkTcpPorts = (rule, value, callback) => {
    if (value == null || value.length == 0) {
      callback(new Error("端口不能为空"));
    } else {
      const reg = /^[0-9]+$/;
      for (let v of value) {
        if (!reg.test(v)) {
          callback(new Error("端口必须为数字"));
        }
      }
      callback();
    }
  };
  return {
    tcpPorts: [{ required: true, validator: checkTcpPorts, trigger: "change" }],
  };
};
