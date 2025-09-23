import { ADD, EDIT, COPY } from "./constant";

export const getNameKeyDialogCfg = () => {
  return {
    visible: false,
    id: null,
  };
};

export const getMode2Label = () => {
  return { [ADD]: "新增", [EDIT]: "设置", [COPY]: "复制" };
};

export const hasUptimeIndicators = Object.freeze([
  "host_info", // 主机
  "system", // 系统
  "middleware_system", // 中间件
  "database_system", // 数据库
  "snmp_system", // SNMP设备
  "apache_server_status", // Apache服务器
]);
