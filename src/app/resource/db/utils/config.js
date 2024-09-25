import Vue from "vue";
import store from "@/store/index";
import { preorderTraversal } from "@/utils/tree";

const BUSSINESS_TYPE = "bussiness_type";

export const getImportInfoDialogConfig = () => {
  return {
    visible: false,
    loading: false,
    title: "导入管理信息",
    tableConfig: {
      selectMode: false,
      height: "600px",
      rowClassName: ({ row }) => {
        if (!row._hasIpData) {
          return "el-table__row-no-ip-data";
        }
      },
      columns: [
        { name: "ip", label: "管理IP", width: 130 },
        { name: "bizUser", label: "使用人", width: 80 },
        { name: "bizDepartment", label: "使用部门", type: "organization" },
        {
          name: "bizBusiness",
          label: "业务分类",
          type: "enum",
          enum: BUSSINESS_TYPE,
        },
      ],
    },
    list: [],
  };
};

export const getImportDialogConfig = () => {
  return {
    visible: false,
    loading: false,
    title: "导入",
    tableConfig: {
      selectMode: false,
      height: "600px",
      rowClassName: ({ row }) => {
        if (!row._hasIpData) {
          return "el-table__row-no-ip-data";
        }
      },
      columns: [
        { name: "ip", label: "管理IP", width: 130 },
        { name: "bizUser", label: "使用人", width: 80 },
        { name: "bizDepartment", label: "使用部门", type: "organization" },
        {
          name: "bizBusiness",
          label: "业务分类",
          type: "enum",
          enum: BUSSINESS_TYPE,
        },
      ],
    },
    list: [],
  };
};

export const label2Key = {
  ["管理IP"]: {
    key: "ip",
  },
  ["使用人"]: {
    key: "bizUser",
  },
  ["使用部门"]: {
    key: "bizDepartment",
    getValue: (params = {}) => {
      let value = "";
      const { originalValue } = params;
      if (!originalValue) return value;

      preorderTraversal({
        root: store.state.organization.organizationTree,
        cb: ({ node, parentList }) => {
          // excel中的部门名称可以是一个路径，如：总公司/部门1/部门1.1
          const pathname = parentList.map((node) => node.name).join("/");

          if ([pathname, node.name].includes(originalValue)) {
            value = node.id;
            return true;
          }
        },
      });

      return value;
    },
  },
  ["业务系统"]: {
    key: "bizBusiness",
    getValue: (params = {}) => {
      let value = "";
      const { originalValue } = params;
      if (!originalValue) return value;

      let vueIns = new Vue();
      const label = vueIns._getEnumValueByLabel(BUSSINESS_TYPE, originalValue);

      value = label == null ? "" : label;

      vueIns = null;
      return value;
    },
  },
};

export const label2KeyOfImport = {
  ["管理IP"]: {
    key: "ip",
  },
  ["业务分类"]: {
    key: "bizBusiness",
    getValue: (params = {}) => {
      let value = "";
      const { originalValue } = params;
      if (!originalValue) return value;

      let vueIns = new Vue();
      const label = vueIns._getEnumValueByLabel(BUSSINESS_TYPE, originalValue);

      value = label == null ? "" : label;

      vueIns = null;
      return value;
    },
  },
};
