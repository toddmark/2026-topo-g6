export const validateIp = (rule, value, callback) => {
  const { required, message } = rule;
  console.log(rule, value, callback);

  if (required && !value) {
    return callback(message);
  } else {
    const vs = typeof value === 'string' && value.trim() ? value.split('.') : [];

    const ip1 = vs[0] || '';
    const ip2 = vs[1] || '';
    const ip3 = vs[2] || '';
    const ip4 = vs[3] || '';

    // 是否没有输入完整ip
    const ifNotEnterFullIp = [ip1, ip2, ip3, ip4].some((ip) => ip === '');

    if (ifNotEnterFullIp) {
      return callback("请输入完整的ip地址");
    }
  }

  callback();
};