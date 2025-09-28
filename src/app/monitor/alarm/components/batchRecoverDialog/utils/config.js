export const getRules = () => {
  return {
    "confirmData.confirmInfo": [
      { required: true, message: "不能为空", trigger: "blur" },
    ],
    timeout: [
      {
        required: true,
        type: "number",
        message: "不能为空",
        trigger: "change",
      },
    ],
  };
};

export const getDelayTimeOptions = () => {
  return [
    {
      label: "不延迟",
      value: 0,
    },
    {
      label: "10分钟",
      value: 600,
    },
    {
      label: "30分钟",
      value: 1800,
    },
    {
      label: "1小时",
      value: 3600,
    },
    {
      label: "6小时",
      value: 21600,
    },
    {
      label: "12小时",
      value: 43200,
    },
  ];
};

export const getTrapRuleDialogCfg = () => {
  return {
    visible: false,
    form: {},
    title: "Trap规则详情",
  };
};

export const getSyslogRuleDialogCfg = () => {
  return {
    visible: false,
    form: {},
    title: "Syslog规则详情",
  };
};
