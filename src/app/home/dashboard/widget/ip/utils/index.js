export const checkIncludeList = (rule, value, callback) => {
  if (!value || value.length === 0) {
    callback(new Error("请填写生效范围"));
  } else {
    let flag = true;
    for (let item of value) {
      if (item == null && item == "") {
        flag = false;
        break;
      }
    }
    if (!flag) {
      callback(new Error("请填写生效范围"));
    } else {
      callback();
    }
  }
};

export const checkExcludeList = (rule, value, callback) => {
  if (value && value.length != 0) {
    let flag = true;
    for (let item of value) {
      if (item == null && item == "") {
        flag = false;
        break;
      }
    }
    if (!flag) {
      callback(new Error("请填写排除范围"));
    } else {
      callback();
    }
  } else {
    callback();
  }
};
