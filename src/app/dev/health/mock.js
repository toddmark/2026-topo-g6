import Mock from 'mockjs';

function success(data) {
  return {
    "data": data ? data : "ok",
    "message": "操作成功.",
    "status": 200
  };
}

let settingsMap = {};
let networkList = ["network", "switch", "huawei", "h3c", "cisco", "hirschmann", "3onedata", "kyland", "moxa_switch", "hiscom", "firewall", "insec"];
let hostList = ["host", "commserver", "windows", "linux"];
let networkSettings = {
  customEffect:false,
  extendConfig:{
    normal:[
      {
        selected:true,
        forced:false,
        column:"温度/风扇/电源_name",
        columnDesc: "温度/风扇/电源",
        options:[{label:"故障",value:"2"},{label:"正常",value:"1"}],
        comparisons:["EQ","NE"],
        unit:null,
        type:"ENUM",
        comparison:"NE",
        params:"2"
      },
      {
        selected:true,
        forced:false,
        column:"CPU平均使用率_name",
        columnDesc: "CPU平均使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"LT",
        params:"90"
      },
      {
        selected:true,
        forced:false,
        column:"内存使用率_name",
        columnDesc: "内存使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"LT",
        params:"85"
      },
      {
        selected:true,
        forced:false,
        column:"端口广播包_name",
        columnDesc: "端口广播包",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"pps",
        type:"INTEGER",
        comparison:"LT",
        params:"1500"
      },
      {
        selected:true,
        forced:false,
        column:"Ping延时_name",
        columnDesc: "Ping延时",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"ms",
        type:"INTEGER",
        comparison:"LE",
        params:"200"
      },
      {
        selected:true,
        forced:false,
        column:"Ping丢包率_name",
        columnDesc: "Ping丢包率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"EQ",
        params:"0"
      }
    ],
    warning:[
      {
        selected:true,
        forced:true,
        column:"当前告警统计_name",
        columnDesc: "当前告警统计",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:null,
        type:"INTEGER",
        comparison:"GT",
        params:"0"
      },
      {
        selected:true,
        forced:false,
        column:"温度/风扇/电源_name",
        columnDesc: "温度/风扇/电源",
        options:[{label:"故障",value:"2"},{label:"正常",value:"1"}],
        comparisons:["EQ","NE"],
        unit:null,
        type:"ENUM",
        comparison:"EQ",
        params:"2"
      },
      {
        selected:true,
        forced:false,
        column:"CPU平均使用率_name",
        columnDesc: "CPU平均使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"LT",
        params:"95"
      },
      {
        selected:true,
        forced:false,
        column:"内存使用率_name",
        columnDesc: "内存使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"LT",
        params:"85"
      },
      {
        selected:true,
        forced:false,
        column:"端口广播包_name",
        columnDesc: "端口广播包",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"pps",
        type:"INTEGER",
        comparison:"GE",
        params:"1500"
      },
      {
        selected:true,
        forced:false,
        column:"Ping延时_name",
        columnDesc: "Ping延时",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"ms",
        type:"INTEGER",
        comparison:"GT",
        params:"200"
      },
      {
        selected:true,
        forced:false,
        column:"Ping丢包率_name",
        columnDesc: "Ping丢包率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"GT",
        params:"0"
      }
    ],
    critical:[
      {
        selected:true,
        forced:true,
        column:"当前告警统计_name",
        columnDesc: "当前告警统计",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:null,
        type:"INTEGER",
        comparison:"GT",
        params:"0"
      },
      {
        selected:true,
        forced:true,
        column:"网络互联链路_name",
        columnDesc: "网络互联链路",
        options:[{label:"断开",value:"2"},{label:"正常",value:"1"}],
        comparisons:["EQ","NE"],
        unit:null,
        type:"ENUM",
        comparison:"EQ",
        params:"2"
      },
      {
        selected:true,
        forced:false,
        column:"温度/风扇/电源_name",
        columnDesc: "温度/风扇/电源",
        options:[{label:"故障",value:"2"},{label:"正常",value:"1"}],
        comparisons:["EQ","NE"],
        unit:null,
        type:"ENUM",
        comparison:"EQ",
        params:"2"
      },
      {
        selected:true,
        forced:false,
        column:"CPU平均使用率_name",
        columnDesc: "CPU平均使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"LT",
        params:"95"
      },
      {
        selected:true,
        forced:false,
        column:"内存使用率_name",
        columnDesc: "内存使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"LT",
        params:"90"
      },
      {
        selected:true,
        forced:false,
        column:"端口广播包_name",
        columnDesc: "端口广播包",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"pps",
        type:"INTEGER",
        comparison:"GE",
        params:"1500"
      },
      {
        selected:true,
        forced:false,
        column:"Ping延时_name",
        columnDesc: "Ping延时",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"ms",
        type:"INTEGER",
        comparison:"GT",
        params:"500"
      },
      {
        selected:true,
        forced:false,
        column:"Ping丢包率_name",
        columnDesc: "Ping丢包率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"GT",
        params:"20"
      }
    ],
    unknown:[
      {
        selected:true,
        forced:true,
        column:"协议状态_name",
        columnDesc: "协议状态",
        options:[{label:"异常",value:"2"},{label:"正常",value:"1"}],
        comparisons:["EQ","NE"],
        unit:null,
        type:"ENUM",
        comparison:"EQ",
        params:"2"
      }
    ],
    offline:[
      {
        selected:true,
        forced:true,
        column:"离线状态_name",
        columnDesc: "离线状态",
        options:[{label:"离线",value:"2"},{label:"正常",value:"1"}],
        comparisons:["EQ","NE"],
        unit:null,
        type:"ENUM",
        comparison:"EQ",
        params:"2"
      }
    ]
  }
};
let hostSettings = {
  customEffect:false,
  extendConfig:{
    normal:[
      {
        selected:true,
        forced:false,
        column:"分区使用率_name",
        columnDesc: "分区使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"LT",
        params:"80"
      },
      {
        selected:true,
        forced:false,
        column:"温度/风扇/电源_name",
        columnDesc: "温度/风扇/电源",
        options:[{label:"故障",value:"2"},{label:"正常",value:"1"}],
        comparisons:["EQ","NE"],
        unit:null,
        type:"ENUM",
        comparison:"NE",
        params:"2"
      },
      {
        selected:true,
        forced:false,
        column:"CPU平均使用率_name",
        columnDesc: "CPU平均使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"LT",
        params:"50"
      },
      {
        selected:true,
        forced:false,
        column:"内存使用率_name",
        columnDesc: "内存使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"LT",
        params:"65"
      },
      {
        selected:true,
        forced:false,
        column:"Ping延时_name",
        columnDesc: "Ping延时",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"ms",
        type:"INTEGER",
        comparison:"LE",
        params:"200"
      },
      {
        selected:true,
        forced:false,
        column:"Ping丢包率_name",
        columnDesc: "Ping丢包率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"EQ",
        params:"0"
      }
    ],
    warning:[
      {
        selected:true,
        forced:true,
        column:"当前告警统计_name",
        columnDesc: "当前告警统计",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:null,
        type:"INTEGER",
        comparison:"GT",
        params:"0"
      },
      {
        selected:true,
        forced:false,
        column:"分区使用率_name",
        columnDesc: "分区使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"GE",
        params:"80"
      },
      {
        selected:true,
        forced:false,
        column:"温度/风扇/电源_name",
        columnDesc: "温度/风扇/电源",
        options:[{label:"故障",value:"2"},{label:"正常",value:"1"}],
        comparisons:["EQ","NE"],
        unit:null,
        type:"ENUM",
        comparison:"EQ",
        params:"2"
      },
      {
        selected:true,
        forced:false,
        column:"CPU平均使用率_name",
        columnDesc: "CPU平均使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"GE",
        params:"50"
      },
      {
        selected:true,
        forced:false,
        column:"内存使用率_name",
        columnDesc: "内存使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"GE",
        params:"65"
      },
      {
        selected:true,
        forced:false,
        column:"Ping延时_name",
        columnDesc: "Ping延时",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"ms",
        type:"INTEGER",
        comparison:"GT",
        params:"200"
      },
      {
        selected:true,
        forced:false,
        column:"Ping丢包率_name",
        columnDesc: "Ping丢包率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"GT",
        params:"0"
      }
    ],
    critical:[
      {
        selected:true,
        forced:true,
        column:"当前告警统计_name",
        columnDesc: "当前告警统计",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:null,
        type:"INTEGER",
        comparison:"GT",
        params:"0"
      },
      {
        selected:true,
        forced:true,
        column:"服务端口_name",
        columnDesc: "服务端口",
        options:[{label:"告警",value:"2"},{label:"正常",value:"1"}],
        comparisons:["EQ","NE"],
        unit:null,
        type:"ENUM",
        comparison:"EQ",
        params:"2"
      },
      {
        selected:true,
        forced:false,
        column:"分区使用率_name",
        columnDesc: "分区使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"GE",
        params:"90"
      },
      {
        selected:true,
        forced:false,
        column:"温度/风扇/电源_name",
        columnDesc: "温度/风扇/电源",
        options:[{label:"故障",value:"2"},{label:"正常",value:"1"}],
        comparisons:["EQ","NE"],
        unit:null,
        type:"ENUM",
        comparison:"EQ",
        params:"2"
      },
      {
        selected:true,
        forced:false,
        column:"CPU平均使用率_name",
        columnDesc: "CPU平均使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"GE",
        params:"80"
      },
      {
        selected:true,
        forced:false,
        column:"内存使用率_name",
        columnDesc: "内存使用率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"GE",
        params:"90"
      },
      {
        selected:true,
        forced:false,
        column:"Ping延时_name",
        columnDesc: "Ping延时",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"ms",
        type:"INTEGER",
        comparison:"GE",
        params:"500"
      },
      {
        selected:true,
        forced:false,
        column:"Ping丢包率_name",
        columnDesc: "Ping丢包率",
        options:null,
        comparisons:["EQ","NE","GT","LT","GE","LE"],
        unit:"%",
        type:"INTEGER",
        comparison:"GT",
        params:"20"
      }
    ],
    unknown:[
      {
        selected:true,
        forced:true,
        column:"协议状态_name",
        columnDesc: "协议状态",
        options:[{label:"异常",value:"2"},{label:"正常",value:"1"}],
        comparisons:["EQ","NE"],
        unit:null,
        type:"ENUM",
        comparison:"EQ",
        params:"2"
      }
    ],
    offline:[
      {
        selected:true,
        forced:true,
        column:"离线状态_name",
        columnDesc: "离线状态",
        options:[{label:"离线",value:"2"},{label:"正常",value:"1"}],
        comparisons:["EQ","NE"],
        unit:null,
        type:"ENUM",
        comparison:"EQ",
        params:"2"
      }
    ]
  }
};

const settingsUrl = "/monitor/api/v1/monitor/resource/fitness/config";

Mock.mock(RegExp(settingsUrl + '/\\d+'), 'get', function (options) {
  return success({
    fitnessStatus:"normal",
    alarmMap:{
      "1":0,
      "2":0,
      "3":0,
      "4":0,
      "5":0
    }
  });
});

Mock.mock(RegExp(settingsUrl + '/\\w+'), 'get', function (options) {
  const metaClass = RegExp('/config/(\\w+)$').exec(options.url)[1];
  if (!settingsMap[metaClass]) {
    settingsMap[metaClass] = JSON.parse(JSON.stringify(networkList.includes(metaClass) ? networkSettings : hostSettings));
    settingsMap[metaClass].metaClass = metaClass;
    settingsMap[metaClass].config = settingsMap[metaClass].extendConfig;
  }
  return success(settingsMap[metaClass]);
});

Mock.mock(settingsUrl, 'put', function (options) {
  let s = JSON.parse(options.body);
  settingsMap[s.metaClass] = JSON.parse(options.body);
  return success(settingsMap[s.metaClass]);
});

Mock.setup({
  timeout: '200-600', // 设置响应时间的范围
});

