export const getList = () => {
  return [
    {
      className: "online",
      title: "在线：",
      description:
        "Ping成功、网络ARP包含本IP、TCP端口握手成功，任一满足即为IP在线",
    },
    {
      className: "offline",
      title: "离线：",
      description:
        "Ping失败、网络ARP不包含本IP、TCP端口握手失败，以上全部满足即为IP离线",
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
