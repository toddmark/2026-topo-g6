export const isShowOpenPort = ({ model }) => {
  return true;
};

export const isShowClosePort = ({ model }) => {
  return true;
};

export const isShowOpenSTP = ({ model }) => {
  if (!model) {
    return false;
  }

  const { resourceClass } = model;
  const excludeClass = ["fiberroad"];

  return !excludeClass.includes(resourceClass);
};

export const isShowCloseSTP = ({ model }) => {
  if (!model) {
    return false;
  }

  const { resourceClass } = model;
  const excludeClass = ["fiberroad"];

  return !excludeClass.includes(resourceClass);
};

export const isShowPortBindMac = ({ model }) => {
  if (!model) {
    return false;
  }

  const { resourceClass } = model;
  const excludeClass = ["fiberroad"];

  return !excludeClass.includes(resourceClass);
};

export const isShowConfigStaticRoute = ({ model }) => {
  if (!model) {
    return false;
  }

  const { resourceClass } = model;
  const excludeClass = ["fiberroad"];

  return !excludeClass.includes(resourceClass);
};

export const isShowSyncNTP = ({ model }) => {
  if (!model) {
    return false;
  }

  const { resourceClass } = model;
  const excludeClass = ["fiberroad"];

  return !excludeClass.includes(resourceClass);
};

export const isShowConfigTrap = ({ model }) => {
  if (!model) {
    return false;
  }

  const { resourceClass } = model;
  const excludeClass = ["fiberroad"];

  return !excludeClass.includes(resourceClass);
};

export const isShowCreateUser = ({ model }) => {
  if (!model) {
    return false;
  }

  const { resourceClass } = model;
  const excludeClass = ["fiberroad"];

  return !excludeClass.includes(resourceClass);
};

export const isShowConfigSNMP = ({ model }) => {
  if (!model) {
    return false;
  }

  const { resourceClass } = model;
  const excludeClass = ["fiberroad"];

  return !excludeClass.includes(resourceClass);
};

export const isShowQos = ({ model }) => {
  if (!model) {
    return false;
  }

  const { resourceClass } = model;
  const excludeClass = ["hiscom", "fiberroad"];

  return !excludeClass.includes(resourceClass);
};

export const isShowAcl = ({ model }) => {
  if (!model) {
    return false;
  }

  const { resourceClass } = model;
  const excludeClass = ["hiscom", "fiberroad"];

  return !excludeClass.includes(resourceClass);
};
