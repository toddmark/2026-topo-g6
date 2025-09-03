import Vue from "vue";
import store from "@/store/index";
import { preorderTraversal } from "@/utils/tree";

const BUSSINESS_TYPE = "bussiness_type";

export const getTableConfig = ({ vm, resourceClass }) => {
  return {
    selectMode: false,
    height: "600px",
    rowClassName: ({ row }) => {
      if (row._lineThrough) {
        return "el-table__row-line-through";
      }
    },
    columns: [
      { name: "label", label: "资源名称", width: 100 },
      { name: "ip", label: "管理IP", type: "IP", width: 150, widthFixed: true },
      {
        name: "servicePort",
        label: "服务端口",
        width: 100,
        hidden: () => {
          const ifTargetMeta = ["database", "middleware"].some((metaClass) =>
            vm.__isMeta(resourceClass, metaClass)
          );
          return !ifTargetMeta;
        },
      },
      { name: "bizUser", label: "使用人", width: 80 },
      { name: "bizDepartment", label: "使用部门", type: "organization" },
      {
        name: "bizBusiness",
        label: "业务分类",
        type: "enum",
        enum: BUSSINESS_TYPE,
      },
      { name: "bizType", label: "设备类型", width: 80 },
      { name: "bizLabel", label: "设备名称", width: 80 },
      { name: "bizLocation", label: "设备地理位置", width: 120 },
      { name: "bizComment", label: "备注", width: 150 },
    ],
  };
};

export const label2Key = {
  ["IP地址"]: {
    key: "ip",
  },
  ["服务端口"]: {
    key: "servicePort",
  },
  ["使用人"]: {
    key: "bizUser",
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
  ["业务分类"]: {
    key: "bizBusiness",
    getValue: (params = {}) => {
      let value = null;
      const { originalValue } = params;
      if (!originalValue) return value;

      let vueIns = new Vue();
      const label = vueIns._getEnumValueByLabel(BUSSINESS_TYPE, originalValue);

      value = label == null ? "" : label;

      vueIns = null;
      return value;
    },
  },
  ["设备类型"]: {
    key: "bizType",
  },
  ["设备名称"]: {
    key: "bizLabel",
  },
  ["设备地理位置"]: {
    key: "bizLocation",
  },
  ["备注"]: {
    key: "bizComment",
  },
};
