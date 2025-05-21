import ipRuleService from "@/api/monitor/ipRuleService";
import { querySamplingList } from "@/app/components/sampling-select/utils/request";
import { getObject } from "@/utils/index";

export const getSamplingByIp = async (args = {}) => {
  const { ip } = args;
  const result = { success: false, data: null, res: null, message: "" };

  try {
    const res = await ipRuleService.getConfigByIp({ ip });

    if (res.status === 200) {
      result.success = true;
      result.data = getObject(res.data);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

/**
 * @description 根据 IP 查询绑定的采集器，如果不存在，则返回采集器列表的第一个采集器
 * @param {Object} args - 函数参数对象
 * @param {string} args.ip - IP 地址
 * @returns {Promise<Object>} - 返回一个包含 success、samplingId、res 和 message 的对象
 **/
export const getBindingSampling = async (args = {}) => {
  const result = { success: false, data: null, message: "" };
  const promiseList = []; // 存储所有的 Promise 对象

  // 根据 IP 查询其对应的采集器信息
  promiseList.push(getSamplingByIp(args));
  // 查询所有的采集器列表
  promiseList.push(querySamplingList());

  try {
    const [samplingResult, samplingListResult] = await Promise.all(promiseList);

    if (!samplingResult.success) {
      result.success = false;
      result.message = samplingResult.message;
      return result;
    }

    if (!samplingListResult.success) {
      result.success = false;
      result.message = samplingListResult.message;
      return result;
    }

    const { data } = samplingResult;
    const { list } = samplingListResult;

    // 查找对应的采集器 ID 是否存在于采集器列表中
    const sampling = list.find((item) => item.value === data.sampling);

    // 如果存在，则返回对应的采集器
    if (sampling) {
      result.data = sampling._data;
    } else {
      // 如果不存在，则返回第一个采集器的
      result.data = list[0]._data;
    }

    result.success = true;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
