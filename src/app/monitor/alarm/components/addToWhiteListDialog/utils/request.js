import { addIpAccessToAll } from "@/app/monitor/ipManagement/accessList/components/allWhiteAddDialog/utils/request";
import { bind } from "@/app/monitor/ipManagement/accessList/components/addBindingDialog/utils/request";
import { getArray } from "@/utils/index";
import { getDividedList } from "./index";

export const save = async (args = {}) => {
  const result = { success: false, message: "" };
  const list = getArray(args.list);
  const { addingToWhiteList, addingToBinding } = getDividedList(list);

  const promiseList = [];

  // 加入白名单
  const p0 = addIpAccessToAll({
    ipList: addingToWhiteList.map((item) => item.resourceIp),
  });

  // 绑定监控
  const p1 = bind({
    data: addingToBinding.map((item) => ({
      ip: item.resourceIp,
      mac: item.resourceMac,
    })),
  });

  promiseList.push(p0, p1);

  const [p0Res, p1Res] = await Promise.all(promiseList);

  result.success = p0Res.success && p1Res.success;

  if (!p0Res.success) {
    result.message = p0Res.message;
  } else if (!p1Res.success) {
    result.message = p1Res.message;
  }

  return result;
};
