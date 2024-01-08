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
  const alarmUnreadCountReq = userService.getMessageCount({ type: 1, status: 2 });
  const requestList = [alarmReadCountReq, alarmUnreadCountReq];

  try {
    const promiseList = await Promise.allSettled(requestList);
    const [alarmReadCountProm, alarmUnreadCountProm] = promiseList;
    const alarmReadCount = getData(alarmReadCountProm);
    const alarmUnreadCount = getData(alarmUnreadCountProm);

    return { alarmReadCount, alarmUnreadCount };
  } catch (err) {
    return { alarmReadCount: 0, alarmUnreadCount: 0 }
  }
};

export const getTreeData = ({ alarmReadCount = 0, alarmUnreadCount = 0 } = {}) => {
  const treeData = [
    {
      label: '告警',
      type: 1,
      children: [
        {
          label: '未读',
          type: 1,
          status: 2,
          count: alarmUnreadCount,
        },
        {
          label: '已读',
          type: 1,
          status: 1,
          count: alarmReadCount,
        },
      ],
    },
  ];
  let initialId = 1;

  levelOrderTraversal({
    root: treeData,
    cb({ node }) {
      node.id = initialId++;
    }
  })

  return { treeData };
};

export const getTreeDataWithCount = async () => {
  try {
    const counts = await getAllCount();
    const { treeData } = getTreeData(counts);

    return { treeData, counts };
  } catch (err) {
    console.err(err);
    const counts = { alarmReadCount: 0, alarmUnreadCount: 0 };
    const treeData = getTreeData(counts);
    return { treeData, counts };
  }
};
