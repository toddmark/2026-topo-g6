import Mock from 'mockjs';

function success(data) {
  return {
    "data": data ? data : "ok",
    "message": "操作成功.",
    "status": 200
  };
}

let leftData = [
  {
    "ip": "192.168.200.18",
    indicators: [
      {
        name: 'cpu',
        item: 'usage',
        value: 70
      },
      {
        name: 'memory',
        item: 'usage',
        value: 30
      }
    ]
  },
  {
    "ip": "192.168.200.19",
    indicators: [
      {
        name: 'cpu',
        item: 'usage',
        value: 50
      },
      {
        name: 'memory',
        item: 'usage',
        value: 70
      }
    ]
  },
  {
    "ip": "192.168.200.20",
    indicators: [
      {
        name: 'cpu',
        item: 'usage',
        value: 45
      },
      {
        name: 'memory',
        item: 'usage',
        value: 50
      }
    ]
  },
  {
    "ip": "192.168.200.21",
    indicators: [
      {
        name: 'cpu',
        item: 'usage',
        value: 30
      },
      {
        name: 'memory',
        item: 'usage',
        value: 15
      }
    ]
  },
  {
    "ip": "192.168.200.22",
    indicators: [
      {
        name: 'cpu',
        item: 'usage',
        value: 5
      },
      {
        name: 'memory',
        item: 'usage',
        value: 21
      }
    ]
  }
];
let rightData = [
  {
    "ip": "192.168.200.19",
    indicators: [
      {
        name: 'cpu',
        item: 'usage',
        value: 50
      },
      {
        name: 'memory',
        item: 'usage',
        value: 70
      }
    ]
  },
  {
    "ip": "192.168.200.20",
    indicators: [
      {
        name: 'cpu',
        item: 'usage',
        value: 45
      },
      {
        name: 'memory',
        item: 'usage',
        value: 50
      }
    ]
  },
  {
    "ip": "192.168.200.18",
    indicators: [
      {
        name: 'cpu',
        item: 'usage',
        value: 70
      },
      {
        name: 'memory',
        item: 'usage',
        value: 30
      }
    ]
  },
  {
    "ip": "192.168.200.22",
    indicators: [
      {
        name: 'cpu',
        item: 'usage',
        value: 5
      },
      {
        name: 'memory',
        item: 'usage',
        value: 21
      }
    ]
  },
  {
    "ip": "192.168.200.21",
    indicators: [
      {
        name: 'cpu',
        item: 'usage',
        value: 30
      },
      {
        name: 'memory',
        item: 'usage',
        value: 15
      }
    ]
  }
];

let linkData = [];
for(let i=0;i<10;i++) {
  linkData.push({
    label: "192.168.200.19_很长的链路名称_很长的链路名称_很长的链路名称_很长的链路名称_很长的链路名称",
    indicators: [
      {
        name: 'link_status',
        item: 'discards',
        unit: 'pps',
        value: Math.floor(Math.random() * 500)
      },
      {
        name: 'link_status',
        item: 'errors',
        unit: 'pps',
        value: Math.floor(Math.random() * 500)
      },
      {
        name: 'link_status',
        item: 'octets',
        unit: 'bps',
        value: Math.floor(Math.random() * 500)
      },
    ]
  });
}

let params = {
  resourceClass: 'network',
  orderByIndicator: {
    name: 'cpu',
    item: 'usage'
  },
  indicators: [
    {
      name: 'cpu',
      item: 'usage'
    },
    {
      name: 'memory',
      item: 'usage'
    }
  ]
};

Mock.mock('/ops/api/v1/index/widget/data/multiIndicatorTopN', 'post', function (options) {
  let s = JSON.parse(options.body);
  if (s.orderItem === 'cpu.usage') {
    return success(leftData);
  } else if (s.orderItem === 'memory.usage') {
    return success(rightData);
  } else {
    return success(linkData);
  }
});

Mock.setup({
  timeout: '200-600', // 设置响应时间的范围
});

