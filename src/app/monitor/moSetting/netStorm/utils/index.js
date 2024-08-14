import { trimString } from "@/utils/index";
import {
  IN_PKT_ENABLE,
  OUT_PKT_ENABLE,
  IN_DISCARD_ENABLE,
  OUT_DISCARD_ENABLE,
  CONNECTED_ENABLE,
  CPU_ENABLE,
  COLLECTOR_IN_PKT_ENABLE,
} from "./config";

export const countTrue = ({ data, keys }) => {
  return keys.reduce((total, key) => {
    if (Boolean(data[key])) {
      ++total;
    }

    return total;
  }, 0);
};

export const getDevice = ({ stormNodeConfigList, form }) => {
  const openedItemsNum = countTrue({
    data: form,
    keys: [CPU_ENABLE, CONNECTED_ENABLE],
  });

  return stormNodeConfigList.length * openedItemsNum;
};

export const getPort = ({ stormNodeConfigList, form }) => {
  const openedItemsNum = countTrue({
    data: form,
    keys: [
      IN_PKT_ENABLE,
      OUT_PKT_ENABLE,
      IN_DISCARD_ENABLE,
      OUT_DISCARD_ENABLE,
    ],
  });

  const allPortList = stormNodeConfigList.reduce((allPortList, resource) => {
    allPortList = [...allPortList, ...resource.portList];

    return allPortList;
  }, []);

  return allPortList.length * openedItemsNum;
};

export const getAllVlanList = ({ stormNodeConfigList }) => {
  let record = new Map();

  const allVlanList = stormNodeConfigList.reduce((allVlanList, resource) => {
    resource.portList.forEach((item) => {
      const value = trimString(item.portVlan);
      if (value != "" && !record.has(value)) {
        allVlanList.push(value);
        record.set(value, true);
      }
    });

    return allVlanList;
  }, []);

  record = null;

  return allVlanList;
};
