import { validatePassword } from "@/utils/validate";

export const typeOptions = Object.freeze([
  { value: "collector", label: "采集器" },
  { value: "api", label: "API" },
]);

export const authTypeOptions = Object.freeze([
  { value: "dynamic", label: "动态" },
  { value: "static", label: "静态" },
]);

export const statusOptions = Object.freeze([
  { value: "1", label: "启用" },
  { value: "2", label: "停用" },
]);

export const getTableConfig = (args = {}) => {
  const { vm } = args;

  return {
    selectMode: "multi",
    refresh: {
      topics: "account_change",
    },
    columns: [
      {
        name: "name",
        label: "appId",
        width: 100,
        type: "router",
        router: { name: "appAccountDetail", params: "id" },
      },
      {
        name: "status",
        label: "状态",
        width: 60,
        type: "template",
        enum: "sso_account_status",
      },
      { name: "description", label: "描述", width: 120 },
    ],
    operation: {
      width: 130,
      actions: [
        {
          label: "启用",
          icon: "start",
          permission: "sso:account:edit",
          act: vm.changeStatus,
          hide: true,
          validate: (row, index) => {
            return row.status == "2";
          },
        },
        {
          label: "停用",
          icon: "stop",
          permission: "sso:account:edit",
          act: vm.changeStatus,
          hide: true,
          validate: (row, index) => {
            return row.status == "1";
          },
        },
        {
          name: "edit",
          label: "编辑",
          icon: "edit",
          permission: "sso:account:edit",
          act: vm.toEditPage,
          validate: (row, index) => {
            return row.status == "1" && row.flag == "1";
          },
        },
        {
          name: "generateToken",
          label: "生成TOKEN",
          icon: "&#xe67e;",
          permission: "sso:account:edit",
          act: vm.openGenerateTokenDialog,
        },
        {
          name: "del",
          label: "删除",
          icon: "delete",
          permission: "sso:account:del",
          act: vm.singleDel,
          validate: (row, index) => {
            return row.flag == "1" && row.id !== vm.$store.getters.userInfo.id;
          },
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
    total: 0,
  };
};

export const getGenerateTokenDialogCfg = () => {
  return {
    visible: false,
    id: "",
  };
};

export const getDefaultForm = () => {
  return {
    _appId: "",
    _name: "",
    _type: "",
    _authType: "",
    status: "",
    description: "",
    tableRoleSelected: [],
  };
};

export const getDefaultRules = () => {
  return {
    name: [{ required: true, message: "不能为空", trigger: "blur" }],
    password: [
      {
        required: true,
        message: "不能为空",
        trigger: ["blur", "change"],
      },
      { validator: validatePassword, trigger: ["blur", "change"] },
    ],
    status: [{ required: true, message: "不能为空", trigger: "blur" }],
    tableRoleSelected: [{ required: true, type: "array", message: "不能为空" }],
  };
};

export const getTableConfigSelected = (args = {}) => {
  const { vm } = args;
  const tableConfigSelected = {
    selectMode: "multi",
    columns: [
      {
        name: "label",
        label: "角色",
        width: 20,
        type: "router",
        router: { name: "roleInfo", params: "id" },
      },
      { name: "description", label: "描述", width: 20, sortable: false },
      {
        name: "flag",
        label: "标记",
        type: "enum",
        enum: "system_flag",
        width: 80,
        widthFixed: true,
      },
      {
        name: "updatedTime",
        label: "更新时间",
        type: Date,
        width: 180,
        widthFixed: true,
      },
    ],
    operation: {
      actions: [
        {
          name: "delete",
          label: "删除",
          icon: "delete",
          act: vm.roleDel,
        },
      ],
      width: 100,
    },
    sort: { column: "updatedTime", order: "desc" },
  };

  if (vm.ifDetailMode) {
    tableConfigSelected.selectMode = "none";
    delete tableConfigSelected.operation;
  }

  return tableConfigSelected;
};
