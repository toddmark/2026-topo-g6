import Vue from "vue";
import store from "@/store/index";
import { preorderTraversal } from "@/utils/tree";

export const getImportDialogConfig = () => {
  return {
    visible: false,
    loading: false,
    title: "导入",
    tableConfig: {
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
    },
    list: [],
  };
};

export const getChangeMetaDialogConfig = () => {
  return {
    visible: false,
    list: [],
  };
};

export const label2KeyForImport = {
  ["资源类型"]: {
    key: "metaClass",
    getValue: (params = {}) => {
      let value = "";
      const { originalValue } = params;
      if (!originalValue) return value;

      let vueIns = new Vue();
      const metaClass = vueIns.__getMetaClassByLabel({ label: originalValue });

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
      let value = null;
      const { originalValue } = params;
      if (!originalValue) return value;

      preorderTraversal({
        root: store.state.organization.organizationTree,
        cb: ({ node, parentList }) => {
          // excel中的部门名称可以是一个路径，如：总公司/部门1/部门1.1
          const pathname = [...parentList, node]
            .map((node) => node.name.trim())
            .join("/");

          // 如果pathname等于originalValue 或者 node的name直接等于originalValue
          if ([pathname, node.name].includes(originalValue)) {
            value = node.id;
            return true;
          }
        },
      });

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

export const getImportManagementInfoDialogConfig = () => {
  return { visible: false };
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
