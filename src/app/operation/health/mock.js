import Mock from 'mockjs';

/**
 * 备忘后端需要预置的数据库记录：
 * menu(2)：healthReports、healthRules
 * menu_action(5)：healthReports(del)、healthRules(add、del、edit、exec)
 * sso_permission(5): health:report:del、health:rule:add、health:rule:del、health:rule:edit、health:rule:exec
 * enum(3): health_rule_resource_type、health_rule_status、health_category
 */

function success(data) {
  return {
    "data": data ? data : "ok",
    "message": "操作成功.",
    "status": 200
  };
}

let reports = [
  {
    id: 1,
    label: "规则1-2024/01/03",
    healthRuleLabel: "规则1",
    score: 90,
    createdTime: "2024-01-03 10:00:00",
    title: "海得工业网管智能软件监测报告",
    resourceCount: 100,
    issueCount: 3,
    groupScores: [100, 100, 80, 50, 90, 100]
  },
  {
    id: 2,
    label: "规则2-2024/01/02",
    healthRuleLabel: "规则2",
    score: 50,
    createdTime: "2024-01-02 10:00:00",
    title: "矿井网络安全报告",
    resourceCount: 200,
    issueCount: 10,
    groupScores: [60, 90, 100, 60, 80, 70]
  },
  {
    id: 3,
    label: "规则2-2024/01/01",
    healthRuleLabel: "规则2",
    score: 100,
    createdTime: "2024-01-01 10:00:00",
    title: "未知的报告",
    resourceCount: 10,
    issueCount: 0,
    groupScores: [100, 100, 100, 100, 100, 100]
  }
];

const reportUrl = "/monitor/api/v1/monitor/health/report";
Mock.mock(reportUrl + '/list', 'post', function () {
  return success({
    rows: reports,
    total: reports.length
  });
});

Mock.mock(reportUrl, 'delete', function (options) {
  const ids = JSON.parse(options.body);
  reports = reports.filter(report => !ids.includes(report.id));
  return success({
    fail: 0,
    success: ids.length,
    message: "success"
  });
});

Mock.mock(RegExp(reportUrl + '/\\d+'), 'get', function (options) {
  const id = parseInt(RegExp('report/(\\d+)$').exec(options.url)[1]);
  return success(reports.find(report => report.id === id));
});

let rules = [
  {
    id: 1,
    label: "规则1",
    title: "海得工业网管智能软件监测报告",
    description: "",
    resourceType: "all",
    categoryList: ["broadcast_suppression","topology","resource","hardware_status","performance","fault_statistics"],
    resourceIdList: [],
    ipList: [],
    status: "1",
    flag: "0",
    createdTime: "2024-01-03 10:00:00"
  },
  {
    id: 2,
    label: "规则2",
    title: "海得工业网管智能软件监测报告",
    description: "",
    resourceType: "custom",
    categoryList: ["broadcast_suppression","topology","resource"],
    resourceIdList: [6635,6652],
    ipList: ['192.168.200.1-192.168.200.255', '192.168.100.1/16', '192.168.0.1'],
    status: "1",
    flag: "1",
    createdTime: "2024-01-03 10:00:00"
  },
  {
    id: 3,
    label: "规则3",
    title: "海得工业网管智能软件监测报告",
    description: "",
    resourceType: "all",
    categoryList: ["broadcast_suppression","topology","resource","hardware_status","performance","fault_statistics"],
    resourceIdList: [],
    ipList: [],
    status: "2",
    flag: "0",
    createdTime: "2024-01-03 10:00:00"
  },
  {
    id: 4,
    label: "规则4",
    title: "海得工业网管智能软件监测报告",
    description: "",
    resourceType: "all",
    categoryList: ["broadcast_suppression","topology","resource","hardware_status","performance","fault_statistics"],
    resourceIdList: [],
    ipList: [],
    status: "2",
    flag: "1",
    createdTime: "2024-01-03 10:00:00"
  }
];
let index = rules.length;
const ruleUrl = "/monitor/api/v1/monitor/health/rule";

Mock.mock(ruleUrl + '/list', 'post', function () {
  return success({
    rows: rules,
    total: rules.length
  });
});

Mock.mock(RegExp(ruleUrl + '/\\d+'), 'get', function (options) {
  const id = parseInt(RegExp('rule/(\\d+)$').exec(options.url)[1]);
  let rule = rules.find(rule => rule.id === id);
  console.info(rule);
  return success(rule);
});

Mock.mock(ruleUrl, 'post', function (options) {
  let newRule = JSON.parse(options.body);
  index++;
  newRule.id = index;
  newRule.status = "1";
  rules.push(newRule);
  console.info(newRule);
  return success(newRule.id);
});

Mock.mock(ruleUrl, 'put', function (options) {
  let editRule = JSON.parse(options.body);
  let oldRule = rules.find(rule => rule.id === editRule.id);
  Object.assign(oldRule, editRule);
  console.info(oldRule);
  return success();
});

Mock.mock(ruleUrl, 'delete', function (options) {
  const ids = JSON.parse(options.body);
  rules = rules.filter(rule => !ids.includes(rule.id));
  console.info(rules);
  return success({
    fail: 0,
    success: ids.length,
    message: "success"
  });
});

Mock.mock(RegExp(ruleUrl + '/exec/\\d+'), 'put', function (options) {
  const id = parseInt(RegExp('/exec/(\\d+)$').exec(options.url)[1]);
  let oldRule = rules.find(rule => rule.id === id);
  oldRule.status = "2";
  console.info(oldRule);
  setTimeout(() => oldRule.status = "1", 10000);
  return success();
});

Mock.setup({
  timeout: '200-600', // 设置响应时间的范围
});
