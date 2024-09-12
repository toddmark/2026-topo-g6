export const getList = () => {
  return [
    {
      className: "online",
      title: "在线：",
      description:
        "自网管服务器（采集器）向目标IP地址发起ICMP（Ping）检测，目标IP地址响应正常",
    },
    {
      className: "offline",
      title: "离线：",
      description:
        "自网管服务器（采集器）向目标IP地址发起ICMP（Ping）检测，目标IP地址响应超时",
    },
    {
      className: "unknown",
      title: "未检测：",
      description:
        "系统刚启动，系统暂未轮询到该IP地址，或目标IP地址网段已停用采集",
    },
    {
      className: "used",
      title: "已分配：",
      description: "目标IP地址已绑定具体使用人或业务系统分类",
    },
    {
      className: "unused",
      title: "未分配：",
      description: "目标IP地址未定义具体使用人或业务系统分类",
    },
  ];
};
