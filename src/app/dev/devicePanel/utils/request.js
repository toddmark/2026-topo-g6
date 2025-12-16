import devicePanelService from "@/api/dev/devicePanelService.js";

export const download = async ({ id }) => {
  return devicePanelService.download({ id });
};

export const upload = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await devicePanelService.upload(data);

    if (res.status == 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
