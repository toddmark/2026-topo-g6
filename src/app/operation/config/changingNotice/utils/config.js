export const getChangingNoticeForm = () => {
  return {
    // noticeType: "alarm", // 通知类型(alarm:告警通知，report:报表通知)
    label: "",
    flag: "1",
    noticeMethod: ["desk"], // 通知方式(desk:桌面，email:邮件)
    enable: true, // 管理状态
    body: {},
    accountIds: [],
    accountGroupIds: [],
    receiverType: 0, //(0：全部，1：自定义)
  };
};

export const receiverTypeOptions = [
  {
    label: "全部(具备资源管理权限的所有用户)",
    value: 0,
  },
  {
    label: "自定义",
    value: 1,
  },
];
