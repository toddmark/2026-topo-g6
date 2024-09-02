import { splitString, trimString } from "@/utils/index";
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

export const getRealDeviceNum = ({ stormNodeConfigList }) => {
  return stormNodeConfigList.length;
};

export const getDevice = ({ stormNodeConfigList, form }) => {
  const openedItemsNum = countTrue({
    data: form,
    keys: [CPU_ENABLE, CONNECTED_ENABLE],
  });

  return getRealDeviceNum({ stormNodeConfigList }) * openedItemsNum;
};

export const getRealPortNum = ({ stormNodeConfigList }) => {
  const allPortList = stormNodeConfigList.reduce((allPortList, resource) => {
    allPortList = [...allPortList, ...resource.portList];

    return allPortList;
  }, []);

  return allPortList.length;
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

  return getRealPortNum({ stormNodeConfigList }) * openedItemsNum;
};

export const getAllVlanList = ({ stormNodeConfigList }) => {
  let record = new Map();

  const allVlanList = stormNodeConfigList.reduce((allVlanList, resource) => {
    resource.portList.forEach((item) => {
      const vlans = splitString({ data: trimString(item.portVlan) });

      vlans.forEach((vlan) => {
        if (vlan != "" && !record.has(vlan)) {
          allVlanList.push(vlan);
          record.set(vlan, true);
        }
      });
    });

    return allVlanList;
  }, []);

  record = null;

  return allVlanList;
};

export const getZoom = ({ graph }) => {
  return graph.getZoom();
};

export const getTranslate = ({ graph }) => {
  // 获取位移矩阵
  const matrix = graph.get("group").getMatrix();
  // 从矩阵中提取平移和缩放信息
  const translateX = matrix[6];
  const translateY = matrix[7];
  const translate = [translateX, translateY];

  return translate;
};

export const getAllPositions = ({ graph }) => {
  const nodes = graph.getNodes();
  const positions = nodes.map((node) => {
    const model = node.getModel();
    return {
      resourceId: model.resourceId,
      x: model.x,
      y: model.y,
    };
  });

  return positions;
};
