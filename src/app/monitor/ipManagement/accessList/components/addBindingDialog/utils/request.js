/**
 * 新增绑定请求模块
 */
import ipManagementService from "@/api/monitor/ipManagementService";
import { getObject, getArray, getNumber } from "@/utils/index";
import { queryPage as queryWhiteList } from "../../bindingTable/utils/request";

/**
 * 绑定IP到白名单
 * @param {Object} params - 请求参数
 * @param {Array} params.data - 要绑定的IP数据列表
 * @returns {Promise<Object>} 返回绑定结果
 */
export const bind = async ({ data }) => {
  // 初始化返回结果对象
  const result = { success: false, res: null, message: "" };

  try {
    const res = await ipManagementService.addWhiteList(data);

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

/**
 * 查询未绑定的IP地址分页数据
 * @param {Object} args - 请求参数
 * @param {Object} args.config - 分页配置
 * @param {Object} args.vm - Vue组件实例
 * @returns {Promise<Object>} 返回分页数据
 */
export const queryPage = async (args = {}) => {
  const { config, vm } = args;
  // 初始化返回结果对象
  const result = { success: false, res: null, page: [], total: 0, message: "" };

  // 构建查询白名单的配置
  const whiteListModel = {
    page: 1,
    pageSize: 9999,
    filters: [],
  };
  // 查询已绑定的白名单
  const queryWhiteListRes = await queryWhiteList({ config: whiteListModel });

  // 如果有白名单数据，排除已绑定的IP
  if (queryWhiteListRes.success && queryWhiteListRes.page.length > 0) {
    const excludeIps = queryWhiteListRes.page.map((item) => item.ip);
    // 添加排除已绑定IP的过滤条件
    const filters = [
      vm.__newFilter({
        column: "ip",
        comparison: "N_I",  // 不包含
        params: excludeIps,
        condition: "AND",
      }),
    ];
    config.filters = vm.__andFilters(config.filters, filters);
  }

  try {
    const res = await ipManagementService.queryPage(config);

    if (res.status === 200) {
      const data = getObject(res.data);

      result.success = true;
      result.page = getArray(data.rows);
      result.total = getNumber(data.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
