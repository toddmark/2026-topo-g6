import Mock from 'mockjs';

function success(data) {
  return {
    "data": data ? data : "ok",
    "message": "操作成功.",
    "status": 200
  };
}

let config = {
  title: "海得工业智能网管软件",
  currentAlarmConfig: {
    dataRefreshSeconds: 15,
    dataChangeSeconds: 3,
    title: '当前告警'
  },
  alarm7dConfig: {
    dataRefreshSeconds: 15,
    title: "近7天告警趋势"
  },
  healthConfig: {
    tabChangeSeconds: 15,
    title: '健康评估统计',
    resourceClass: [
      {name: 'network', label: '网络设备'},
      {name: 'host', label: '服务器'},
      {name: 'Link', label: '链路'},
    ]
  },
  linkTop10Config: {
    dataChangeSeconds: 5,
    title: '链路质量TOP10',
    resourceClass: 'Link',
    indicators: [
      {
        name: 'link_status',
        label: '总流量',
        item: 'octets'
      },
      {
        name: 'link_status',
        label: '总丢包数',
        item: 'discards'
      },
      {
        name: 'link_status',
        label: '总错包数',
        item: 'errors'
      }
    ]
  },
  networkTop5Config: {
    tabChangeSeconds: 15,
    title: '网络设备性能TOP5',
    resourceClass: 'network',
    leftIndicator: {
      name: 'cpu',
      label: 'CPU',
      item: 'usage'
    },
    rightIndicator: {
      name: 'memory',
      label: '内存',
      item: 'usage'
    }
  },
  hostTop5Config: {
    tabChangeSeconds: 15,
    title: '服务器设备性能TOP5',
    resourceClass: 'host',
    leftIndicator: {
      name: 'host_cpus',
      label: 'CPU',
      item: 'usage'
    },
    rightIndicator: {
      name: 'host_memory',
      label: '内存',
      item: 'usage'
    }
  },
  resourceCountConfig: {
    tabChangeSeconds: 15,
    title: "资源统计",
    tabs: ['设备', 'IP'],
    resourceCountResourceClass: ["network", "host", "webcam", "plc"],
    resourceCountChartColors: ['#2E78D7', '#44DA81', '#57C1C8', '#EFB841'],
    ipCountChartColors: ['#52BC47', '#F84040', '#7E7E7E'],
  },
  topoConfig: { //顺序见"拓扑图图元位置编号示意图"
    tabChangeSeconds: 15,
    dataRefreshSeconds: 15,
    topos: [
      {
        seq: 1,
        title:'核心骨干环网',
        nodes: [
          {
            seq: 1,
            ip: "192.168.200.1",
            top: 30,
            left: 345
          },
          {
            seq: 2,
            ip: "192.168.200.2",
            top: 110,
            left: 165
          },
          {
            seq: 3,
            ip: "192.168.200.3",
            top: 105,
            left: 540
          },
          {
            seq: 4,
            ip: "192.168.200.4",
            top: 165,
            left: 345
          },
          {
            seq: 5,
            ip: "192.168.200.5",
            top: 240,
            left: 225
          },
          {
            seq: 6,
            ip: "192.168.200.6",
            top: 240,
            left: 460
          },
          {
            seq: 7,
            ip: "192.168.200.7",
            top: 270,
            left: 110
          },
          {
            seq: 8,
            ip: "192.168.200.8",
            top: 280,
            left: 560
          }
        ],
        links: [
          {
            seq: 1,
            fromIp: "192.168.200.1",
            fromIndex: "10",
            toIp: "192.168.200.2",
            toIndex: "28",
          },
          {
            seq: 2,
            fromIp: "",
            fromIndex: "",
            toIp: "",
            toIndex: "",
          },
          {
            seq: 3,
            fromIp: "192.168.200.2",
            fromIndex: "2",
            toIp: "192.168.200.4",
            toIndex: "10",
          },
          {
            seq: 4,
            fromIp: "192.168.200.3",
            fromIndex: "1",
            toIp: "192.168.200.4",
            toIndex: "1",
          },
          {
            seq: 5,
            fromIp: "",
            fromIndex: "",
            toIp: "",
            toIndex: "",
          },
          {
            seq: 6,
            fromIp: "192.168.200.4",
            fromIndex: "6",
            toIp: "192.168.200.6",
            toIndex: "1",
          },
          {
            seq: 7,
            fromIp: "",
            fromIndex: "",
            toIp: "",
            toIndex: "",
          },
          {
            seq: 8,
            fromIp: "192.168.200.5",
            fromIndex: "5",
            toIp: "192.168.200.7",
            toIndex: "1",
          },
          {
            seq: 9,
            fromIp: "",
            fromIndex: "",
            toIp: "",
            toIndex: "",
          },
          {
            seq: 10,
            fromIp: "",
            fromIndex: "",
            toIp: "",
            toIndex: "",
          },
        ]
      },
      {
        seq: 2,
        title:'5G数通环网',
        nodes: [
          {
            seq: 11,
            ip: "192.168.200.15",
            top: 40,
            left: 345
          },
          {
            seq: 12,
            ip: "192.168.200.13",
            top: 110,
            left: 165
          },
          {
            seq: 13,
            ip: "192.168.200.12",
            top: 115,
            left: 350
          },
          {
            seq: 14,
            ip: "192.168.200.14",
            top: 110,
            left: 535
          },
          {
            seq: 15,
            ip: "192.168.200.10",
            top: 185,
            left: 345
          },
          {
            seq: 16,
            ip: "192.168.200.16",
            top: 260,
            left: 110
          },
          {
            seq: 17,
            ip: "192.168.200.11",
            top: 260,
            left: 560
          },
        ],
        links: [
          {
            seq: 11,
            fromIp: "192.168.200.13",
            fromIndex: "7",
            toIp: "192.168.200.15",
            toIndex: "10101",
          },
          {
            seq: 12,
            fromIp: "192.168.200.14",
            fromIndex: "10102",
            toIp: "192.168.200.15",
            toIndex: "10102",
          },
          {
            seq: 13,
            fromIp: "",
            fromIndex: "",
            toIp: "",
            toIndex: "",
          },
          {
            seq: 14,
            fromIp: "",
            fromIndex: "",
            toIp: "",
            toIndex: "",
          },
          {
            seq: 15,
            fromIp: "192.168.200.13",
            fromIndex: "8",
            toIp: "192.168.200.12",
            toIndex: "18",
          },
          {
            seq: 16,
            fromIp: "",
            fromIndex: "",
            toIp: "",
            toIndex: "",
          },
          {
            seq: 17,
            fromIp: "",
            fromIndex: "",
            toIp: "",
            toIndex: "",
          },
          {
            seq: 18,
            fromIp: "",
            fromIndex: "",
            toIp: "",
            toIndex: "",
          },
          {
            seq: 19,
            fromIp: "",
            fromIndex: "",
            toIp: "",
            toIndex: "",
          }
        ]
      }
    ],
  }
};

Mock.mock('/monitor/api/v1/monitor/industrial_screen/config', 'get', function (options) {
  return success(config);
});

Mock.setup({
  timeout: '200-600', // 设置响应时间的范围
});

