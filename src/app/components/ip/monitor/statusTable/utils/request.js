// 导入API服务
import ipManagementService from "@/api/ip/ipManagementService.js"; // IP管理服务
import ipRuleService from "@/api/monitor/ipRuleService.js"; // IP规则监控服务
// 导入工具函数
import { getObject, getArray, getString } from "@/utils/index";
// 导入配置常量
import { SOURCE_IP, SOURCE_RESOURCE } from "./config";

/**
 * 分页查询IP和MAC状态历史记录
 * @param {Object} params - 查询参数
 * @param {string} params.ip - IP地址
 * @param {string} params.mac - MAC地址
 * @param {string} params.queryBy - 查询方式："ip" 或 "mac"
 * @returns {Object} 查询结果对象
 * @returns {boolean} result.success - 查询是否成功
 * @returns {Array} result.ipStatusList - IP状态列表
 * @returns {Array} result.macInfoList - MAC信息列表
 * @returns {string} result.message - 响应消息
 * @returns {Object} result.res - 原始响应对象
 */
export const queryPage = async ({ ip, mac, queryBy }) => {
  // 初始化返回结果对象
  const result = {
    success: false,
    res: null,
    mac: "",
    ip: "",
    ipStatusList: [],
    macInfoList: [],
    message: "",
  };

  try {
    let res = null;

    // 根据查询方式选择不同的API接口
    if (queryBy === "mac") {
      // 根据MAC地址查询状态历史
      res = await ipManagementService.queryMacStatusHistory(mac);
    } else {
      // 默认根据IP查询状态历史
      res = await ipManagementService.queryIpStatusHistory(ip);
    }

    // 检查响应状态
    if (res.status == 200) {
      const resData = getObject(res.data);
      // 提取并设置IP状态列表
      result.ipStatusList = getArray(resData.ipStatusList);
      // 提取并设置MAC信息列表
      result.macInfoList = getArray(resData.macInfoList);
      result.ip = getString(resData.ip);
      result.mac = getString(resData.mac);
      result.success = true;
    }

    // 设置响应消息和原始响应
    result.message = res.message;
    result.res = res;
  } catch (err) {
    // 捕获并记录错误
    console.error(err);
    result.message = err;
  }

  return result;
};

/**
 * 查询最近的IP状态信息
 * @param {Object} params - 查询参数
 * @param {string} params.ip - IP地址
 * @param {string} params.defaultSource - 默认数据源
 * @returns {Object} 查询结果对象
 * @returns {boolean} result.success - 查询是否成功
 * @returns {Object} result.data - 状态数据
 * @returns {string} result.message - 响应消息
 * @returns {Object} result.res - 原始响应对象
 */
export const queryRecentStatus = async ({ ip, defaultSource }) => {
  // 构建查询配置
  const config = {
    pageNum: 1, // 页码
    pageSize: 15, // 每页数量
    filters: [
      {
        column: "ip", // 查询字段
        comparison: "EQ", // 比较方式：等于
        params: ip, // 查询参数：IP地址
        condition: "AND", // 条件连接符
        enumMultiple: false, // 非多选枚举
        meta: false, // 非元数据
        type: "IP", // 字段类型
      },
    ],
    order: "", // 排序字段（空表示不排序）
    sort: { column: "updatedTime", order: "desc" }, // 按更新时间降序排列
  };

  // 初始化返回结果对象
  const result = { success: false, res: null, data: null, message: "" };

  try {
    // 调用IP规则服务的分页查询接口
    const res = await ipRuleService.page(config);

    // 检查响应状态
    if (res.status == 200) {
      const resData = getObject(res.data);
      let rows = getArray(resData.rows);

      // 处理查询结果
      if (rows.length === 0) {
        // 如果没有查询到数据，添加默认数据源
        rows = [{ sources: [defaultSource] }];
      } else {
        // 限制结果数量为1条（取最新的记录）
        rows = rows.slice(0, 1);
      }

      // 处理每条记录的数据源信息
      rows.forEach((item) => {
        const sources = getArray(item.sources);

        if (sources.length > 0) {
          // 检查是否包含默认数据源
          const isIncludeDefault = sources.some((source) => {
            return source && source.toUpperCase() === defaultSource;
          });
          const isExcludeDefault = !isIncludeDefault;

          // 如果不包含默认数据源，则添加到开头
          if (isExcludeDefault) {
            sources.unshift(defaultSource);
          }
        } else {
          // 如果没有数据源，添加默认数据源
          sources.push(defaultSource);
        }

        // 将数据源代码转换为中文名称
        const cnList = sources.reduce((cnList, source) => {
          if (source && source.toUpperCase() === SOURCE_IP) {
            cnList.push("IP管理");
          } else if (source && source.toUpperCase() === SOURCE_RESOURCE) {
            cnList.push("资源管理");
          }
          return cnList;
        }, []);

        // 设置中文数据源名称（用逗号连接）
        item.sources = cnList.join("，");
        // 确保enabled字段为布尔值
        item.enabled = Boolean(item.enabled);

        return item;
      });

      // 设置返回数据（取第一条记录）
      result.data = getObject(rows[0]);
      result.success = true;
    }

    // 设置响应消息和原始响应
    result.message = res.message;
    result.res = res;
  } catch (err) {
    // 捕获并记录错误
    console.error(err);
    result.message = err;
  }

  return result;
};
