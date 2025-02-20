import fruTypeService from "@/api/dev/fruTypeService";

export const save = async ({ data }) => {
  const result = { success: false, res: null, message: "" };
  const requestMethod =
    data.id == null ? fruTypeService.create : fruTypeService.update;

  try {
    const res = await requestMethod(data);

    result.success = res.status === 200;
    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err;
  }

  return result;
};
