export const getDefaultForm = () => {
  return {
    // noticeType: "alarm", // 通知类型(alarm:告警通知，report:报表通知)
    label: "通知方式名称",
    flag: "1",
    noticeMethod: ["desk"], // 通知方式(desk:桌面，email:邮件)
    enable: true, // 管理状态
    body: {},
    accountIds: [],
    accountGroupIds: [],
    receiverType: 0, //(0：全部，1：自定义)
  };
};
