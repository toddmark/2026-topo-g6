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
        { name: "bizDepartment", label: "使用部门" },
        { name: "bizBusiness", label: "业务" },
      ],
    },
    list: [],
  };
};

export const label2Key = {
  ["管理IP"]: "ip",
  ["使用人"]: "bizUser",
  ["使用部门"]: "bizDepartment",
  ["业务系统"]: "bizBusiness",
};
