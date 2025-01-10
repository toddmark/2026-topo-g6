import userService from "@/api/userService";
import { levelOrderTraversal } from "@/utils/tree";
import { getArray } from "@/utils";

export const getData = (promise) => {
  const { status, value: res } = promise;
  let data = 0;

  if (status === "fulfilled" && res.status === 200) {
    data = typeof res.data === "number" ? res.data : 0;
  }

  return data;
};

export const getAllCount = async () => {
  try {
    const groupCountRes = await userService.getGroupCount();

    let alarmReadCount = 0;
    let alarmUnreadCount = 0;
    let noticeReadCount = 0;
    let noticeUnreadCount = 0;
    let configReadCount = 0;
    let configUnreadCount = 0;

    if (groupCountRes.status === 200) {
      const data = getArray(groupCountRes.data);

      data.forEach((item) => {
        const { type, status, count } = item;
        if (type === "1" && status === "1") {
          alarmReadCount = count;
        } else if (type === "1" && status === "2") {
          alarmUnreadCount = count;
        } else if (type === "2" && status === "1") {
          noticeReadCount = count;
        } else if (type === "2" && status === "2") {
          noticeUnreadCount = count;
        } else if (type === "3" && status === "1") {
          configReadCount = count;
        } else if (type === "3" && status === "2") {
          configUnreadCount = count;
        }
      });
    }

    return {
      alarmReadCount,
      alarmUnreadCount,
      noticeReadCount,
      noticeUnreadCount,
      configReadCount,
      configUnreadCount,
    };
  } catch (err) {
    return {
      alarmReadCount: 0,
      alarmUnreadCount: 0,
      noticeReadCount: 0,
      noticeUnreadCount: 0,
      configReadCount: 0,
      configUnreadCount: 0,
    };
  }
};

export const getTreeData = ({
  alarmReadCount = 0,
  alarmUnreadCount = 0,
  noticeReadCount = 0,
  noticeUnreadCount = 0,
  configReadCount = 0,
  configUnreadCount = 0,

} = {}) => {
  const treeData = [
    {
      label: "告警消息",
      type: 1,
      noticeType: "alarm",
      count: alarmUnreadCount + alarmReadCount,
      children: [
        {
          label: "未读",
          type: 1,
          noticeType: "alarm",
          status: 2,
          count: alarmUnreadCount,
        },
        {
          label: "已读",
          type: 1,
          noticeType: "alarm",
          status: 1,
          count: alarmReadCount,
        },
      ],
    },
    {
      label: "报表消息",
      type: 2,
      noticeType: "report",
      count: noticeUnreadCount + noticeReadCount,
      children: [
        {
          label: "未读",
          type: 2,
          noticeType: "report",
          status: 2,
          count: noticeUnreadCount,
        },
        {
          label: "已读",
          type: 2,
          noticeType: "report",
          status: 1,
          count: noticeReadCount,
        },
      ],
    },
    {
      label: "配置消息",
      type: 3,
      noticeType: "config",
      count: configUnreadCount + configReadCount,
      children: [
        {
          label: "未读",
          type: 3,
          noticeType: "config",
          status: 2,
          count: configUnreadCount,
        },
        {
          label: "已读",
          type: 3,
          noticeType: "config",
          status: 1,
          count: configReadCount,
        },
      ],
    },
  ];
  let initialId = 1;

  levelOrderTraversal({
    root: treeData,
    cb({ node }) {
      node.id = initialId++;
    },
  });

  return { treeData };
};

export const getTreeDataWithCount = async () => {
  const counts = await getAllCount();
  const { treeData } = getTreeData(counts);

  return { treeData, counts };
};
