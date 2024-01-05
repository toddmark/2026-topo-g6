import Mock from 'mockjs';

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
    groupScores: [100,100,80,50,90,100]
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
    groupScores: [60,90,100,60,80,70]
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
    groupScores: [100,100,100,100,100,100]
  }
];

function success(data) {
  return {
    "data": data,
    "message": "操作成功.",
    "status": 200
  };
}

Mock.mock('/monitor/api/v1/health/report/page', 'post', function () {
  return success({
    rows: reports,
    total: reports.length
  });
});

Mock.mock('/monitor/api/v1/health/report', 'delete', function (options) {
  const ids = JSON.parse(options.body);
  reports = reports.filter(report => !ids.includes(report.id));
  return success({
    fail: 0,
    success: ids.length,
    message: "success"
  });
});

Mock.mock(RegExp('/monitor/api/v1/health/report/\\d+'), 'get', function (options) {
  const id = parseInt(RegExp('report/(\\d+)$').exec(options.url)[1]);
  return success(reports.find(report => report.id===id));
});


Mock.setup({
  timeout: '200-600', // 设置响应时间的范围
});
