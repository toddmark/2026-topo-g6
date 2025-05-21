const isAllEmpty = ({ keys, form }) => {
  return keys.every((key) => {
    return form[key] == null;
  });
};

const isSomeOneZero = ({ keys, form }) => {
  return keys.some((key) => {
    return form[key] === 0;
  });
};

// 校验接收功率
export const validateTx = (args = {}) => {
  const { form } = args;
  const keys = [
    "txPowerLowAlarm",
    "txPowerHighAlarm",
    "txPowerLowWarning",
    "txPowerHighWarning",
  ];

  const empty = isAllEmpty({ keys, form });
  const someOneZero = isSomeOneZero({ keys, form });

  return { empty, someOneZero };
};

// 校验发送功率
export const validateRx = (args = {}) => {
  const { form } = args;
  const keys = [
    "rxPowerLowAlarm",
    "rxPowerHighAlarm",
    "rxPowerLowWarning",
    "rxPowerHighWarning",
  ];

  const empty = isAllEmpty({ keys, form });
  const someOneZero = isSomeOneZero({ keys, form });

  return { empty, someOneZero };
};

// 校验温度
export const validateTemp = (args = {}) => {
  const { form } = args;
  const keys = [
    "tempLowAlarm",
    "tempHighAlarm",
    "tempLowWarning",
    "tempHighWarning",
  ];

  const empty = isAllEmpty({ keys, form });
  const someOneZero = isSomeOneZero({ keys, form });

  return { empty, someOneZero };
};
