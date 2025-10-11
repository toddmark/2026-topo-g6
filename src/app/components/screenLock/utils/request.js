import accountService from "@/api/systemSetting/account/accountService";

export const validatePassword = async (data) => {
  const result = { data: false, message: "密码错误" };
  const res = await accountService.checkPassword(data);

  if (res.status === 200) {
    result.data = res.data;
  } else {
    result.data = false;
    result.message = res.message || result.message;
  }

  return result;
};
