import userService from "@/api/userService";
import store from "@/store/index";

export const readMessage = async (...args) => {
  const res = await userService.readMessage(...args);

  // 消息读取成功，刷新未读消息数量
  if (res.status === 200) {
    store.dispatch("user/getMessageCount");
  }

  return res;
};

export const readAllMessage = async (...args) => {
  const res = await userService.readAllMessage(...args);

  // 消息读取成功，刷新未读消息数量
  if (res.status === 200) {
    store.dispatch("user/getMessageCount");
  }

  return res;
};
