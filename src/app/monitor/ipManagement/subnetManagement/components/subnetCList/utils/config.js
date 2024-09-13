export const getTableConfig = (params = {}) => {
  const { vm } = params;

  return {
    selectMode: "multi",
    propHeight: "100%",
    refresh: {
      topics: "ip_data_change",
    },
    columns: [
      {
        name: "ip",
        label: "IP地址",
        width: 150,
      },
      {
        name: "ipStatus",
        label: "状态",
        type: "template",
        enum: "ip_monitor_status",
        width: 90,
        widthFixed: true,
        search: false,
      },
      {
        name: "whitelisted",
        label: "准入",
        type: "template",
        isBoolean: true,
        width: 70,
      },
      {
        name: "mac",
        label: "MAC地址",
        width: 156,
        widthFixed: true,
      },
      {
        name: "resourceLabel",
        label: "资源名称",
        width: 170,
        type: "template",
        className: "router-tool-tip-color",
      },
      {
        name: "metaClass",
        label: "资源类型",
        type: "meta",
        width: 120,
        widthFixed: true,
      },
      {
        name: "linkIp",
        label: "接入设备",
        width: 260,
        sortable: false,
      },
      {
        name: "linkPort",
        label: "接入端口",
        width: 298,
        sortable: false,
      },
      {
        name: "linkVlan",
        label: "接入Vlan",
        width: 150,
        sortable: false,
      },
      {
        name: "bizBusiness",
        label: "业务分类",
        width: 130,
      },
      {
        name: "bizDepartment",
        label: "使用部门",
        width: 120,
      },
      {
        name: "bizUser",
        label: "使用人",
        width: 100,
      },
    ],
    operation: {
      width: 60,
      actions: [
        {
          name: "start",
          label: "IP分配",
          icon: "&#xe61b;",
          act: vm.singleAllocate,
        },
      ],
    },
    sort: { column: "ip", order: "asc", type: "IP" },
  };
};

export const getImportDialogConfig = () => {
  return {
    visible: false,
    list: [],
  };
};

export const getIpAllocateDialogConfig = () => {
  return {
    visible: false,
    list: [],
  };
};

export const label2Key = {
  ["管理IP"]: {
    key: "ip",
  },
  ["资源名称"]: {
    key: "label",
  },
};
