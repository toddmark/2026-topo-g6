import Vue from "vue";

const BUSSINESS_TYPE = "bussiness_type";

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

export const getImportManagementInfoDialogConfig = () => {
  return { visible: false };
};
