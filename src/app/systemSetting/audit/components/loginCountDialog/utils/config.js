export const getTableConfig = () => {
  return {
    selectMode: false,
    height: 600,
    columns: [
      {
        name: "ip",
        label: "IP地址",
        width: 150,
        type: "IP",
        widthFixed: true,
      },
      {
        name: "action",
        label: "动作",
        width: 120,
        widthFixed: true,
      },
      {
        name: "time",
        label: "时间",
        type: Date,
        width: 180,
        widthFixed: true,
      },
      {
        name: "content",
        label: "内容",
        width: 180,
      },
    ],
    sort: {},
  };
};

export const getInfoList = () => {
  return [
    { name: "operator", label: "用户名" },
    { name: "loginCount", label: "登录次数" },
    { name: "loginTimeCount", label: "登录时长" },
  ];
};
