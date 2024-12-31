export const getTableConfig = ({ vm }) => {
  return {
    selectMode: false,
    refresh: {
      topics: "stranger_task_change",
    },
    columns: [
      { name: "ip", label: "IP地址", width: 150, type: "IP", widthFixed: true },
      {
        name: "mac",
        label: "MAC地址",
        width: 140,
        widthFixed: true,
      },
      {
        name: "sourceIP",
        label: "来源IP",
        width: 150,
        type: "IP",
        widthFixed: true,
      },
      {
        name: "source",
        label: "来源",
        width: 200,
        type: "enum",
        options: [
          { value: 1, label: "新设备发现" },
          { value: 2, label: "摄像头嗅探" },
        ],
        widthFixed: true,
      },
      {
        name: "portName",
        label: "端口",
        width: 225,
        widthFixed: true,
      },
      {
        name: "plan.label",
        label: "发现规则",
        width: 225,
        widthFixed: true,
        type: "template",
      },
      {
        name: "status",
        label: "状态",
        width: 100,
        widthFixed: true,
        type: "enum",
        options: [
          { label: "新增", value: "0" },
          { label: "执行中", value: "1" },
          { label: "已完成", value: "2" },
          { label: "执行失败", value: "3" },
        ],
      },
      {
        name: "createdTime",
        type: "Date",
        width: 170,
        label: "创建时间",
        widthFixed: true,
      },
      {
        name: "executeTime",
        type: "Date",
        width: 170,
        label: "执行时间",
        widthFixed: true,
      },
    ],
    operation: {
      width: 80,
      actions: [
        {
          label: "发现结果详情",
          icon: "&#xe669;",
          act: vm.toDiscoveryDetail,
          // hide: true,
          validate: (row) => {
            return row.discoverResult != null;
          },
        },
      ],
    },
    sort: { column: "createdTime", order: "desc" },
  };
};
