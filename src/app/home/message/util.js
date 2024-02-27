import userService from "@/api/userService";
import { levelOrderTraversal } from "@/utils/tree";

export const getData = (promise) => {
  const { status, value: res } = promise;
  let data = 0;

  if (status === "fulfilled" && res.status === 200) {
    data = typeof res.data === "number" ? res.data : 0;
  }

  return data;
};

export const getAllCount = async () => {
  // 获取已读告警数
  const alarmReadCountReq = userService.getMessageCount({ type: 1, status: 1 });
  // 获取未读告警数
  const alarmUnreadCountReq = userService.getMessageCount({
    type: 1,
    status: 2,
  });
  // 获取已读通知数
  const noticeReadCountReq = userService.getMessageCount({
    type: 2,
    status: 1,
  });
  // 获取未读通知数
  const noticeUnreadCountReq = userService.getMessageCount({
    type: 2,
    status: 2,
  });
  const requestList = [
    alarmReadCountReq,
    alarmUnreadCountReq,
    noticeReadCountReq,
    noticeUnreadCountReq,
  ];

  try {
    const promiseList = await Promise.allSettled(requestList);
    const [
      alarmReadCountProm,
      alarmUnreadCountProm,
      noticeReadCountProm,
      noticeUnreadCountProm,
    ] = promiseList;
    const alarmReadCount = getData(alarmReadCountProm);
    const alarmUnreadCount = getData(alarmUnreadCountProm);
    const noticeReadCount = getData(noticeReadCountProm);
    const noticeUnreadCount = getData(noticeUnreadCountProm);

    return {
      alarmReadCount,
      alarmUnreadCount,
      noticeReadCount,
      noticeUnreadCount,
    };
  } catch (err) {
    return {
      alarmReadCount: 0,
      alarmUnreadCount: 0,
      noticeReadCount: 0,
      noticeUnreadCount: 0,
    };
  }
};

export const getTreeData = ({
  alarmReadCount = 0,
  alarmUnreadCount = 0,
  noticeReadCount = 0,
  noticeUnreadCount = 0,
} = {}) => {
  const treeData = [
    {
      label: "告警",
      type: 1,
      count: alarmUnreadCount + alarmReadCount,
      children: [
        {
          label: "未读",
          type: 1,
          status: 2,
          count: alarmUnreadCount,
        },
        {
          label: "已读",
          type: 1,
          status: 1,
          count: alarmReadCount,
        },
      ],
    },
    {
      label: "通知",
      type: 2,
      count: noticeUnreadCount + noticeReadCount,
      children: [
        {
          label: "未读",
          type: 2,
          status: 2,
          count: noticeUnreadCount,
        },
        {
          label: "已读",
          type: 2,
          status: 1,
          count: noticeReadCount,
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
  try {
    const counts = await getAllCount();
    const { treeData } = getTreeData(counts);

    return { treeData, counts };
  } catch (err) {
    console.err(err);
    const counts = {
      alarmReadCount: 0,
      alarmUnreadCount: 0,
      noticeUnreadCount: 0,
      noticeReadCount: 0,
    };
    const treeData = getTreeData(counts);
    return { treeData, counts };
  }
};
