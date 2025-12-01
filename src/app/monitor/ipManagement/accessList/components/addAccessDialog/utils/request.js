/**
 * 新增IP访问范围请求模块
 */
import ipManagementService from "@/api/monitor/ipManagementService";

/**
 * 新增IP访问范围
 * @param {Object} args - 请求参数
 * @param {Object} args.data - 要添加的IP访问范围数据
 * @returns {Promise<Object>} 返回添加结果
 */
export const addAccess = async (args = {}) => {
  const { data } = args;
  // 初始化返回结果对象
  const result = { success: false, res: null, message: "" };

  try {
    const res = await ipManagementService.addIpAccess(data);

    if (res.status === 200) {
      result.success = true;  // 设置成功标记
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
