import { cloneDeep } from "lodash";
import { splitString, joinArray } from "@/utils";
import { levelOrderTraversal } from "@/utils/tree";

export const getForm = (data) => {
  const _alarmType = splitString({ data: data.alarmType });
  const _alarmStatus = splitString({ data: data.alarmStatus });
  const form = {
    ...data,
    _alarmType,
    _alarmStatus,
  };

  return form;
};

export const extractForm = ({ form, resourceTree }) => {
  const { _alarmType, _alarmStatus, ...data } = cloneDeep(form);

  data.alarmType = joinArray({ data: _alarmType });
  data.alarmStatus = joinArray({ data: _alarmStatus });

  if (data.performanceEnable) {
    const resourceClassMap = splitString({ data: data.resourceClass }).reduce(
      (map, resourceClass) => {
        map[resourceClass] = true;
        return map;
      },
      {}
    );
    // 选中性能项
    let performanceConfig = [];

    levelOrderTraversal({
      root: resourceTree,
      cb({ node, parent }) {
        const { _indicators, name } = node;
        const ifSelectedNode = resourceClassMap[name];
        const item = {
          metaClass: node.name,
          parent: parent?.name,
          indicators: ifSelectedNode ? _indicators : [],
        };
        performanceConfig.push(item);
      },
    });

    data.performanceConfig = JSON.stringify(performanceConfig);
  } else {
    // 取消性能项
    data.performanceTopic = null;
    data.performanceFrequency = null;
    data.performanceConfig = null;
  }

  if (!data.alarmEnable) {
    // 取消告警项
    data.alarmTopic = null;
    data.alarmSyncEnable = null;
    data.alarmFrequency = null;
    data.alarmType = null;
    data.alarmStatus = null;
  }

  return data;
};

const defaultIndicatorDialog = {
  visible: false,
  loading: false,
  form: {
    _indicators: [],
    _checkAllIndicators: false,
  },
  rules: {},
  indicatorOptions: [],
};

export const getDefaultIndicatorDialog = () => {
  return cloneDeep(defaultIndicatorDialog);
};
