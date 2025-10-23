// 导入相关服务
import alarmService from "@/api/monitor/alarmService.js";
import trapSettingService from "@/api/monitor/trapSettingService.js";
import syslogSettingService from "@/api/monitor/syslogSettingService.js";

/**
 * 确认延迟告警
 * @param {Object} data - 确认告警所需的数据
 * @returns {Object} 返回处理结果对象，包含success(是否成功)、res(响应数据)、message(消息)
 */
export const ensureDelayAlarm = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await alarmService.ensureDelayAlarm(data);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

/**
 * 获取规则详情
 * @param {Object} args - 参数对象
 * @param {string} args.id - 规则ID
 * @param {string} args.currTreeType - 当前树类型(trap/syslog)
 * @returns {Object} 返回处理结果对象，包含success(是否成功)、data(规则数据)、res(响应数据)、message(消息)
 */
export const getRuleDetail = async (args = {}) => {
  const { id, currTreeType } = args;
  const result = { success: false, data: null, res: null, message: "" };
  const methodMap = {
    trap: trapSettingService.getTrapAlarm,
    syslog: syslogSettingService.syslogAlarmConfigId,
  };
  const method = methodMap[currTreeType];

  try {
    const res = await method(id);

    if (res.status === 200) {
      result.success = true;
      result.data = res.data;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

/**
 * 保存规则
 * @param {Object} args - 参数对象
 * @param {Object} args.ruleData - 规则数据
 * @param {string} args.currTreeType - 当前树类型(trap/syslog)
 * @returns {Object} 返回处理结果对象，包含success(是否成功)、res(响应数据)、message(消息)
 */
const saveRule = async (args = {}) => {
  const { ruleData, currTreeType } = args;
  const result = { success: false, res: null, message: "" };
  const methodMap = {
    trap: trapSettingService.editTrapAlarm,
    syslog: syslogSettingService.editSyslogAlarmConfig,
  };
  const method = methodMap[currTreeType];

  try {
    const res = await method(ruleData);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

/**
 * 确认告警主函数
 * @param {Object} args - 参数对象
 * @param {Object} args.reqData - 请求数据
 * @param {string} args.currTreeType - 当前树类型(trap/syslog)
 * @param {boolean} args.isTrapOrSyslog - 是否是trap或syslog类型
 * @param {boolean} args.isSingle - 是否是单条数据
 * @returns {Object} 返回处理结果对象
 * 1. 先确认延迟告警
 * 2. 如果是trap/syslog且是单条数据，则更新对应规则
 * 3. 返回最终处理结果
 */
export const confirmAlarm = async (args = {}) => {
  const { reqData, currTreeType, isTrapOrSyslog, isSingle } = args;
  let result = { success: false, res: null, message: "" };

  try {
    const ensureResult = await ensureDelayAlarm(reqData);

    if (!ensureResult.success) {
      return ensureResult;
    }

    // 只有syslog或者trap，且是单条数据，才需要更新规则
    if (!isTrapOrSyslog || !isSingle) {
      return ensureResult;
    }

    const ruleDetailResult = await getRuleDetail({
      id: reqData.detectorId,
      currTreeType,
    });

    if (!ruleDetailResult.success) {
      return ruleDetailResult;
    }

    // 如果规则的定时恢复和当前请求的定时恢复一致，直接返回
    if (ruleDetailResult.data.timing === reqData.timing) {
      return ensureResult;
    }

    const ruleData = {
      ...ruleDetailResult.data,
      timing: reqData.timing,
      timeout: reqData.timeout,
    };
    const saveRuleResult = await saveRule({ ruleData, currTreeType });

    if (!saveRuleResult.success) {
      return saveRuleResult;
    }

    return ensureResult;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
