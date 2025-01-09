import utils from "@/utils/utils";
const { uuid } = utils;

export const getDefaultTableData = () => {
  return [
    {
      id: uuid(),
      port: 4899,
      desc: "Radmin 专有协议（用于远程控制）",
      flag: "0",
    },
    {
      id: uuid(),
      port: 80,
      desc: "HTTP（HyperText Transfer Protocol，超文本传输协议）",
      flag: "0",
    },
    {
      id: uuid(),
      port: 443,
      desc: "HTTPS（HTTP over SSL/TLS，安全超文本传输协议）",
      flag: "0",
    },
    {
      id: uuid(),
      port: 21,
      desc: "控制连接端口",
      flag: "0",
    },
    {
      id: uuid(),
      port: 20,
      desc: "数据连接端口（主动模式）",
      flag: "0",
    },
    {
      id: uuid(),
      port: 3389,
      desc: "RDP（Remote Desktop Protocol，远程桌面协议）",
      flag: "0",
    },
    {
      id: uuid(),
      port: 445,
      desc: "用于直接在 TCP 上的 SMB 通信（不使用 NetBIOS）",
      flag: "0",
    },
    {
      id: uuid(),
      port: 139,
      desc: "在早期系统中，通过 NetBIOS over TCP/IP（NBT）实现的 SMB",
      flag: "0",
    },
    {
      id: uuid(),
      port: 137,
      desc: "NetBIOS 名称服务（名称注册和解析）",
      flag: "0",
    },
    {
      id: uuid(),
      port: 138,
      desc: "NetBIOS 数据报服务（局域网内的广播）",
      flag: "0",
    },
  ];
};

export const getPort2Desc = () => {
  const tableData = getDefaultTableData();
  const port2Desc = tableData.reduce((map, item) => {
    const { port, desc } = item;
    map.set(port, desc);
    return map;
  }, new Map());

  return port2Desc;
};

export const getRules = () => {
  return {
    ports: [
      {
        type: "array",
        validator(rule, ports, callback) {
          const ifSomeoneNull = ports.some((item) => !item.port);

          if (ifSomeoneNull) {
            return callback("请输入端口");
          }

          callback();
        },
      },
    ],
  };
};

export const getProgressCfg = () => {
  return {
    loading: false,
    text: "扫描中",
    textDot: "true",
    progress: { percentage: 0 },
    topics: "",
  };
};

export const SCANNING = "scanning";
export const SUCCEED = "succeed";
export const FAILED = "failed";
