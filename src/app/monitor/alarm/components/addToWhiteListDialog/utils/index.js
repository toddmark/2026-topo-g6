// 按照ipAlarmStrategy分组，ipAlarmStrategy的值是ip_access, ip_mac_binding, port_binding，其中ip_access表示加入白名单，ip_mac_binding、port_binding表示绑定监控为一类
export const getDividedList = (list = []) => {
  return list.reduce(
    (acc, item) => {
      if (item.ipAlarmStrategy === "ip_access") {
        acc.addingToWhiteList.push(item);
      } else {
        acc.addingToBinding.push(item);
      }
      return acc;
    },
    { addingToWhiteList: [], addingToBinding: [] }
  );
};
