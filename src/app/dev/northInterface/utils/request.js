import userService from "@/api/userService";

export const queryIsWin = async () => {
  const result = { success: false, res: null, data: false, message: "" };

  try {
    const res = await userService.isWin();

    result.success = res.status === 200;
    result.res = res;
    result.data = Boolean(res.data);
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err.message;
  }

  return result;
};
