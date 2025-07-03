import Vue from "vue";
import store from "@/store/index";
import { preorderTraversal } from "@/utils/tree";
import meta from "@/utils/meta.js";

export const getImportWebCamTableConfig = () => {
  return {
    selectMode: false,
    height: "600px",
    rowClassName: ({ row }) => {
      if (row._lineThrough) {
        return "el-table__row-line-through";
      }
    },
    columns: [
      {
        name: "metaClass",
        label: "资源类型",
        type: "meta",
        width: 100,
      },
      {
        name: "label",
        label: "资源名称",
        width: 100,
      },
      {
        name: "devName",
        label: "设备名称",
        width: 100,
      },
      {
        name: "ip",
        label: "管理IP",
        type: "IP",
        width: 150,
        widthFixed: true,
      },
      {
        name: "manufacturer",
        label: "厂商",
        width: 100,
      },
      {
        name: "model",
        label: "型号",
        width: 100,
      },
      {
        name: "serialNumber",
        label: "序列号",
        width: 100,
      },
      {
        name: "hwVersion",
        label: "固件版本",
        width: 100,
      },
      {
        name: "swVersion",
        label: "软件版本",
        width: 100,
      },
      { name: "description", label: "描述", width: 100 },
    ],
  };
};

export const getCommonImportTableConfig = () => {
  return {
    selectMode: false,
    height: "600px",
    rowClassName: ({ row }) => {
      if (row._lineThrough) {
        return "el-table__row-line-through";
      }
    },
    columns: [
      {
        name: "metaClass",
        label: "资源类型",
        type: "meta",
        width: 100,
      },
      { name: "label", label: "资源名称", width: 100 },
      {
        name: "releaseVersion",
        label: "发行版本",
        width: 100,
      },
      {
        name: "ip",
        label: "管理IP",
        type: "IP",
        width: 150,
        widthFixed: true,
      },
      {
        name: "mac",
        label: "MAC地址",
        width: 150,
        widthFixed: true,
      },
      {
        name: "servicePort",
        label: "服务端口",
        width: 100,
      },
      { name: "instanceName", label: "实例名", width: 100 },
      { name: "serviceName", label: "服务名称", width: 100 },
      {
        name: "bizDepartment",
        label: "使用部门",
        type: "organization",
        width: 140,
      },
      {
        name: "bizUser",
        label: "使用人",
        width: 100,
      },
      {
        name: "bizBusiness",
        label: "业务分类",
        width: 100,
      },
      { name: "hostIp", label: "承载主机IP", width: 100 },
      { name: "description", label: "描述", width: 100 },
    ],
  };
};

export const getImportDialogConfig = (args = {}) => {
  const { label2Key, metaClass } = args;
  let tableConfig = getCommonImportTableConfig();

  if (meta.is(metaClass, "webcam")) {
    tableConfig = getImportWebCamTableConfig();
  }

  // 过滤掉excel表格中没有的列
  if (label2Key) {
    tableConfig.columns = filterColumns({
      columns: tableConfig.columns,
      label2Key,
    });
  }

  return {
    visible: false,
    loading: false,
    title: "导入",
    tableConfig,
    list: [],
  };
};

export const getChangeMetaDialogConfig = () => {
  return {
    visible: false,
    list: [],
  };
};

const getCommonLabel2KeyForImport = () => {
  return {
    ["资源类型"]: {
      key: "metaClass",
      getValue: (params = {}) => {
        let value = "";
        const { originalValue } = params;
        if (!originalValue) return value;

        let vueIns = new Vue();
        const metaClass = vueIns.__getMetaClassByLabel({
          label: originalValue,
        });

        value = metaClass == null ? "" : metaClass.name;

        vueIns = null;
        return value;
      },
    },
    ["资源名称"]: {
      key: "label",
    },
    ["发行版本"]: {
      key: "releaseVersion",
    },
    ["管理IP"]: {
      key: "ip",
    },
    ["MAC地址"]: {
      key: "mac",
    },
    ["服务端口"]: {
      key: "servicePort",
    },
    ["实例名"]: {
      key: "instanceName",
    },
    ["服务名称"]: {
      key: "serviceName",
    },
    ["业务分类"]: {
      key: "bizBusiness",
    },
    ["承载主机IP"]: {
      key: "hostIp",
    },
    ["使用部门"]: {
      key: "bizDepartment",
      getValue: (params = {}) => {
        let value = "";
        const { originalValue } = params;
        if (!originalValue) return value;

        let vueIns = new Vue();
        const orgName = vueIns.$getOrgIdByOrgName(originalValue);

        value = orgName == null ? "" : orgName;

        vueIns = null;
        return value;
      },
    },
    ["使用人"]: {
      key: "bizUser",
    },
    ["描述"]: {
      key: "description",
    },
  };
};

const getWebCamLabel2KeyForImport = () => {
  return {
    ["资源类型"]: {
      key: "metaClass",
      getValue: (params = {}) => {
        let value = "";
        const { originalValue } = params;
        if (!originalValue) return value;

        let vueIns = new Vue();
        const metaClass = vueIns.__getMetaClassByLabel({
          label: originalValue,
        });

        value = metaClass == null ? "" : metaClass.name;

        vueIns = null;
        return value;
      },
    },
    ["资源名称"]: {
      key: "label",
    },
    ["设备名称"]: {
      key: "devName",
    },
    ["管理IP"]: {
      key: "ip",
    },
    ["厂商"]: {
      key: "manufacturer",
    },
    ["型号"]: {
      key: "model",
    },
    ["序列号"]: {
      key: "serialNumber",
    },
    ["固件版本"]: {
      key: "hwVersion",
    },
    ["软件版本"]: {
      key: "swVersion",
    },
    ["描述"]: {
      key: "description",
    },
  };
};

export const getLabel2KeyForImport = (args = {}) => {
  const { metaClass } = args;
  let label2KeyForImport = getCommonLabel2KeyForImport();

  if (meta.is(metaClass, "webcam")) {
    label2KeyForImport = getWebCamLabel2KeyForImport();
  }

  return label2KeyForImport;
};

export const getImportManagementInfoDialogConfig = () => {
  return { visible: false };
};

export const getBatchUpdateIconDialogConfig = () => {
  return { visible: false, list: [] };
};

export const filterLabel2Key = ({ header, label2Key }) => {
  label2Key = Object.keys(label2Key).reduce((filteredLabel2Key, label) => {
    if (header.includes(label)) {
      filteredLabel2Key[label] = label2Key[label];
    }

    return filteredLabel2Key;
  }, {});

  return label2Key;
};

export const filterColumns = ({ columns, label2Key }) => {
  const filteredColumns = columns.filter((col) => {
    const name = col.name;
    const target = Object.keys(label2Key).find((label) => {
      const { key } = label2Key[label];
      return key === name;
    });

    return Boolean(target);
  });

  return filteredColumns;
};

export const getResultCfg = () => {
  return {
    visible: false,
    id: null,
  };
};
