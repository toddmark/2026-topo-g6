import { syslogLevel, syslogType } from "../constant";

export const getDefaultSamplingForm = () => {
  return {
    ipRange: [],
    metaClassList: [],
    description: "",
    parameters: {},
  };
};

export const getDefaultTrapReceiveForm = () => {
  return {
    id: null,
    enable: true,
    validity: 31,
    port: [],
    ip: [],
  };
};

export const getDefaultSyslogReceiveForm = () => {
  return {
    id: null,
    enable: false,
    // 保存时间字段使用枚举值（枚举项：1周、1个月<默认>、3个月）
    validity: 31,
    port: [],
    ip: [],
    config: {},
    // 等级默认勾选第一排4个
    level: syslogLevel.slice(0, 4).map((item, index) => index.toString()),
    // 类型默认全部勾选
    type: syslogType.map((item, index) => index.toString()),
    conditions: [],
  };
};

export const isShowStartServiceBtn = (args = {}) => {
  const { row } = args;
  const isSamplingOpenned = row._parentRow.status === "1";
  const isOutServicing = row.status === "0";

  return isSamplingOpenned && isOutServicing;
};

export const isShowStopServiceBtn = (args = {}) => {
  const { row } = args;
  const isSamplingOpenned = row._parentRow.status === "1";
  const isServicing = row.status === "1";

  return isSamplingOpenned && isServicing;
};
