// import Mock from 'mockjs';
//
// /**
//  * 备忘后端需要预置的数据库记录(已完成预置)：
//  * menu(2) ：healthReports(health:report:view)、healthRules(health:rule:view)
//  * menu_action(5)：healthReports(del)、healthRules(add、del、edit、exec)
//  * sso_permission(5): health:report:view、health:report:del、health:rule:view、health:rule:add、health:rule:del、health:rule:edit、health:rule:exec
//  * enum(3): health_rule_resource_type、health_rule_status、health_category、health_category_item、health_settings_condition
//  */
//
// function success(data) {
//   return {
//     "data": data ? data : "ok",
//     "message": "操作成功.",
//     "status": 200
//   };
// }
//
// let settings = [
//   {
//     name: "broadcast_suppression",
//     weight: 25,
//     itemList: [
//       {
//         name: "storm_risk",
//         enable: true,
//         value: "none",
//         unit: "",
//         weight: 50
//       },
//       {
//         name: "single_vlan",
//         enable: true,
//         value: "2",
//         unit: "",
//         weight: 50
//       }
//     ]
//   },
//   {
//     name: "topology",
//     weight: 15,
//     itemList: [
//       {
//         name: "topology_risk",
//         enable: true,
//         value: "2",
//         unit: "",
//         weight: 100
//       }
//     ]
//   },
//   {
//     name: "resource",
//     weight: 10,
//     itemList: [
//       {
//         name: "unmanaged_resource",
//         enable: true,
//         value: "none",
//         unit: "",
//         weight: 100
//       }
//     ]
//   },
//   {
//     name: "hardware_status",
//     weight: 20,
//     itemList: [
//       {
//         name: "power_risk",
//         enable: true,
//         value: "none",
//         unit: "",
//         weight: 30
//       },
//       {
//         name: "high_temperature",
//         enable: true,
//         value: "50",
//         unit: "°C",
//         weight: 40
//       },
//       {
//         name: "fan_risk",
//         enable: true,
//         value: "none",
//         unit: "",
//         weight: 30
//       }
//     ]
//   },
//   {
//     name: "performance",
//     weight: 10,
//     itemList: [
//       {
//         name: "high_broadcast",
//         enable: true,
//         value: "1500",
//         unit: "MiB/s",
//         weight: 10
//       },
//       {
//         name: "high_frame",
//         enable: true,
//         value: "1000",
//         unit: "MiB/s",
//         weight: 10
//       },
//       {
//         name: "high_packet_loss",
//         enable: true,
//         value: "500",
//         unit: "",
//         weight: 10
//       },
//       {
//         name: "high_packet_error",
//         enable: true,
//         value: "500",
//         unit: "",
//         weight: 10
//       },
//       {
//         name: "high_cpu",
//         enable: true,
//         value: "90",
//         unit: "%",
//         weight: 20
//       },
//       {
//         name: "high_memory",
//         enable: true,
//         value: "85",
//         unit: "%",
//         weight: 20
//       },
//       {
//         name: "low_running_time",
//         enable: true,
//         value: "30",
//         unit: "天",
//         weight: 20
//       }
//     ]
//   },
//   {
//     name: "fault_statistics",
//     weight: 20,
//     itemList: [
//       {
//         name: "device_offline",
//         enable: true,
//         value: "none",
//         unit: "",
//         weight: 50
//       },
//       {
//         name: "link_offline",
//         enable: true,
//         value: "none",
//         unit: "",
//         weight: 50
//       }
//     ]
//   }
// ];
//
// const settingsUrl = "/monitor/api/v1/monitor/health/category";
// Mock.mock(settingsUrl + "/detail", 'get', function () {
//   return success(settings);
// });
// Mock.mock(settingsUrl, 'put', function (options) {
//   settings = JSON.parse(options.body);
//   return success(settings);
// });
//
// let reports = [
//   {
//     id: 1,
//     label: "规则1-2024/01/03",
//     healthRuleLabel: "规则1",
//     score: 80,
//     duration:10,
//     reportTime: "2024-01-03 10:00:00",
//     title: "海得工业网管智能软件监测报告",
//     deviceCount: 100,
//     status:1,
//     categoryList: [
//       {
//         name: "broadcast_suppression",
//         score: 90,
//         itemList: [
//           {
//             name: "storm_risk",
//             ipList: ["192.168.0.1", "192.168.0.2"]
//           }
//         ]
//       },
//       {
//         name: "topology",
//         score: 70,
//         itemList: [
//           {
//             name: "",
//             ipList: []
//           }
//         ]
//       },
//       {
//         name: "performance",
//         score: 50,
//         itemList: [
//           {
//             name: "",
//             ipList: []
//           }
//         ]
//       },
//       {
//         name: "fault_statistics",
//         score: 85,
//         itemList: [
//           {
//             name: "",
//             ipList: []
//           }
//         ]
//       },
//       {
//         name: "hardware_status",
//         score: 75,
//         itemList: [
//           {
//             name: "",
//             ipList: []
//           }
//         ]
//       },
//       {
//         name: "resource",
//         score: 95,
//         itemList: [
//           {
//             name: "",
//             ipList: []
//           }
//         ]
//       }
//     ]
//   },
//   {
//     id: 2,
//     status:0,
//     label: "规则2-2024/01/02",
//     healthRuleLabel: "规则2",
//     score: 50,
//     duration:10,
//     reportTime: "2024-01-02 10:00:00",
//     title: "矿井网络安全报告",
//     deviceCount: 200,
//     categoryList: []
//   },
//   {
//     id: 3,
//     status:2,
//     label: "规则2-2024/01/01",
//     healthRuleLabel: "规则2",
//     score: 100,
//     duration:5,
//     reportTime: "2024-01-01 10:00:00",
//     title: "未知的报告",
//     deviceCount: 10,
//     categoryList: []
//   }
// ];
//
// const reportUrl = "/monitor/api/v1/monitor/health/report";
// Mock.mock(reportUrl + '/list', 'post', function () {
//   return success({
//     rows: reports,
//     total: reports.length
//   });
// });
//
// Mock.mock(reportUrl, 'delete', function (options) {
//   const ids = JSON.parse(options.body);
//   reports = reports.filter(report => !ids.includes(report.id));
//   return success({
//     fail: 0,
//     success: ids.length,
//     message: "success"
//   });
// });
//
// Mock.mock(RegExp(reportUrl + '/\\d+'), 'get', function (options) {
//   const id = parseInt(RegExp('report/(\\d+)$').exec(options.url)[1]);
//   return success(reports.find(report => report.id === id));
// });
//
// let rules = [
//   {
//     id: 1,
//     label: "规则1",
//     title: "海得工业网管智能软件监测报告",
//     description: "",
//     resourceType: "all",
//     categoryList: ["broadcast_suppression","topology","resource","hardware_status","performance","fault_statistics"],
//     resourceIdList: [],
//     ipList: [],
//     status: "1",
//     flag: "0",
//     createdTime: "2024-01-03 10:00:00"
//   },
//   {
//     id: 2,
//     label: "规则2",
//     title: "海得工业网管智能软件监测报告",
//     description: "",
//     resourceType: "custom",
//     categoryList: ["broadcast_suppression","topology","resource"],
//     resourceIdList: [6635,6652],
//     ipList: ['192.168.200.1-192.168.200.255', '192.168.100.1/16', '192.168.0.1'],
//     status: "1",
//     flag: "1",
//     createdTime: "2024-01-03 10:00:00"
//   },
//   {
//     id: 3,
//     label: "规则3",
//     title: "海得工业网管智能软件监测报告",
//     description: "",
//     resourceType: "all",
//     categoryList: ["broadcast_suppression","topology","resource","hardware_status","performance","fault_statistics"],
//     resourceIdList: [],
//     ipList: [],
//     status: "2",
//     flag: "0",
//     createdTime: "2024-01-03 10:00:00"
//   },
//   {
//     id: 4,
//     label: "规则4",
//     title: "海得工业网管智能软件监测报告",
//     description: "",
//     resourceType: "all",
//     categoryList: ["broadcast_suppression","topology","resource","hardware_status","performance","fault_statistics"],
//     resourceIdList: [],
//     ipList: [],
//     status: "2",
//     flag: "1",
//     createdTime: "2024-01-03 10:00:00"
//   }
// ];
// let index = rules.length;
// const ruleUrl = "/monitor/api/v1/monitor/health/rule";
//
// Mock.mock(ruleUrl + '/list', 'post', function () {
//   return success({
//     rows: rules,
//     total: rules.length
//   });
// });
//
// Mock.mock(RegExp(ruleUrl + '/\\d+'), 'get', function (options) {
//   const id = parseInt(RegExp('rule/(\\d+)$').exec(options.url)[1]);
//   let rule = rules.find(rule => rule.id === id);
//   console.info(rule);
//   return success(rule);
// });
//
// Mock.mock(ruleUrl, 'post', function (options) {
//   let newRule = JSON.parse(options.body);
//   index++;
//   newRule.id = index;
//   newRule.status = "1";
//   rules.push(newRule);
//   console.info(newRule);
//   return success(newRule.id);
// });
//
// Mock.mock(ruleUrl, 'put', function (options) {
//   let editRule = JSON.parse(options.body);
//   let oldRule = rules.find(rule => rule.id === editRule.id);
//   Object.assign(oldRule, editRule);
//   console.info(oldRule);
//   return success();
// });
//
// Mock.mock(ruleUrl, 'delete', function (options) {
//   const ids = JSON.parse(options.body);
//   rules = rules.filter(rule => !ids.includes(rule.id));
//   console.info(rules);
//   return success({
//     fail: 0,
//     success: ids.length,
//     message: "success"
//   });
// });
//
// Mock.mock(RegExp(ruleUrl + '/exec/\\d+'), 'put', function (options) {
//   const id = parseInt(RegExp('/exec/(\\d+)$').exec(options.url)[1]);
//   let oldRule = rules.find(rule => rule.id === id);
//   oldRule.status = "2";
//   console.info(oldRule);
//   setTimeout(() => oldRule.status = "1", 10000);
//   return success();
// });
//
// Mock.setup({
//   timeout: '200-600', // 设置响应时间的范围
// });
//
