import ipManagementService from "@/api/monitor/ipManagementService.js";
import settingService from "@/api/monitor/settingService.js";
import { getArray, tryParse } from "@/utils/index";
import { getPortOptions } from "./config";
import { getName, reduceScanPorts } from "./index";

export const manualScan = async (params = {}) => {
  const { subnet } = params;
  const ports = reduceScanPorts(params.ports);

  const result = {
    res: null,
    success: false,
    data: "",
    message: "手动扫描失败",
  };

  try {
    const res = await ipManagementService.manualScan({ subnet, ports });

    if (res.status === 200) {
      result.success = true;
      result.data = res.data;
    } else {
      result.message = res.message;
    }

    result.res = res;
  } catch (err) {
    console.error(err);
    if (err) {
      result.message = `${err}`;
    }
  }

  return result;
};

export const saveForm = async ({ subnet, ports }) => {
  const result = {
    success: false,
    res: null,
    message: "",
  };

  try {
    const res = await settingService.set(getName({ subnet }), ports);

    if (res.status === 200) {
      result.success = true;
    } else {
      result.message = res.message;
    }

    result.res = res;
  } catch (err) {
    console.error(err);
    if (err) {
      result.message = `${err}`;
    }
  }

  return result;
};

export const queryForm = async ({ subnet }) => {
  const defaultOptions = getPortOptions();
  const result = {
    success: false,
    res: null,
    data: defaultOptions,
    message: "",
  };

  try {
    const res = await settingService.get(getName({ subnet }));

    if (res.status === 200) {
      let resData = getArray(tryParse(res.data, [], false));
      resData = resData.length > 0 ? resData : defaultOptions;

      result.success = true;
      result.data = resData;
    } else {
      result.message = res.message;
    }

    result.res = res;
  } catch (err) {
    console.error(err);
    if (err) {
      result.message = `${err}`;
    }
  }

  return result;
};
