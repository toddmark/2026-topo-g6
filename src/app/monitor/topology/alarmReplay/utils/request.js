import { alarmPlayback } from "@/api/topology";

export const alarmPlaybackReq = async (params) => {
  const result = { success: false, data: null, message: "" };

  try {
    const res = await alarmPlayback(params);
    if (res.status === 200) {
      result.success = true;
    }

    result.data = res.data;
    result.status = res.status;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
