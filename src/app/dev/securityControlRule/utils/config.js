export const getTableConfig = ({ vm }) => {
  const tableConfig = {
    selectMode: "multi",
    columns: [
      {
        name: "name",
        label: "规则名称",
        width: 200,
        type: "router",
        router: { name: "securityControlRuleDetail", params: "id" },
      },
      { name: "resourceClass", label: "资源类型", width: 150, type: "meta" },
      { name: "sysOidPre", label: "sysOidPre", width: 150 },
      { name: "swVersionPre", label: "swVersionPre", width: 150 },
    ],
    operation: {
      actions: [
        { name: "edit", label: "编辑", icon: "edit", act: vm.goEdit },
        { name: "copy", label: "复制", icon: "copy", act: vm.showCopyDialog },
        {
          name: "del",
          label: "删除",
          icon: "delete",
          act: vm.singleDel,
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };

  return tableConfig;
};

export const getCopyDialog = () => {
  const copyDialog = {
    visible: false,
    data: {
      name: "",
      resourceClass: "",
      sysOidPre: "",
      swVersionPre: "",
    },
  };

  return copyDialog;
};

export const getDetailForm = () => {
  return {
    name: "",
    resourceClass: "",
    sysOidPre: "",
    swVersionPre: "",
  };
};

export const getDetailFormRules = () => {
  return {
    name: [
      {
        required: true,
        message: "不能为空",
        trigger: "change",
      },
    ],
    resourceClass: [
      {
        required: true,
        message: "不能为空",
        trigger: "change",
      },
    ],
  };
};
