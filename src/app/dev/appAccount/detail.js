import { debounce } from "lodash";
import roleService from "@/api/systemSetting/role/roleService";
import {
  typeOptions,
  authTypeOptions,
  statusOptions,
  getDefaultForm,
  getDefaultRules,
  getTableConfigSelected,
} from "./utils/config";
import { queryData, save } from "./utils/request";
import { getReqData } from "./utils/index";

export default {
  name: "AppAccountDetail",
  data() {
    return {
      typeOptions,
      authTypeOptions,
      statusOptions,
      saving: false,
      form: getDefaultForm(),
      rules: getDefaultRules(),
      currentPageSelected: 1,
      totalCountSelected: 0,
      pageSizesSelected: [15, 30, 50, 100],
      pageSizeSelected: 15,
      originalTableRoleSelected: [],
      dialogRoleVisible: false,
      tableConfigSelected: null,
      tableConfigAll: {
        selectMode: "multi",
        isSelect: (row) => {
          const ifSelected = this.selectedRoleMap[row.id];
          return ifSelected;
        },
        selectable: (row) => {
          const ifSelected = this.selectedRoleMap[row.id];
          const selectable = !ifSelected;

          return selectable;
        },
        refresh: {
          topics: "role_change",
        },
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
            name: "type",
            label: "权限模板",
            type: "template",
            width: 100,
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
        sort: { column: "updatedTime", order: "desc" },
      },
      pageAll: [],
    };
  },
  computed: {
    routeName() {
      return this.$route.name || "";
    },
    // 是否是新增模式
    ifAddMode() {
      return this.routeName.toLowerCase().includes("add");
    },
    // 是否是编辑模式
    ifEditMode() {
      return this.routeName.toLowerCase().includes("edit");
    },
    // 是否是详情只读模式
    ifDetailMode() {
      return this.routeName.toLowerCase().includes("detail");
    },
    selectedRoleMap() {
      return this.form.tableRoleSelected.reduce(
        (selectedRoleMap, selectedRole) => {
          const { id } = selectedRole;

          selectedRoleMap[id] = true;

          return selectedRoleMap;
        },
        {}
      );
    },
    ifSelfAcount() {
      const ifSelfAcount = this.form.id === this.$store.getters.userInfo.id;
      return ifSelfAcount;
    },
  },
  watch: {
    "form.name": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      if (this.$route.params.id) {
        this.getData().then(() => {
          this.$watchPropsChange(["form"]);
        });
      } else {
        if (this.ifAddMode) {
          this.form.status = "1";
          this.$watchPropsChange(["form"]);
        }
      }

      this.tableConfigSelected = getTableConfigSelected({
        vm: this,
      });
    },
    async getData() {
      const { success, accountData, rolesList, message } = await queryData({
        id: this.$route.params.id,
      });

      if (!success) {
        this.$errorTip(message);
        return;
      }

      this.form = accountData;
      this.$set(this.form, "tableRoleSelected", rolesList);
      this.totalCountSelected = this.form.tableRoleSelected.length;
      this.originalTableRoleSelected = JSON.parse(
        JSON.stringify(this.form.tableRoleSelected)
      );
    },
    loadPageAll(config) {
      roleService.queryRole(config).then((res) => {
        if (res.status == 200) {
          this.pageAll = res.data.rows;
          this.tableConfigAll.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },
    chooseRoleAll() {
      this.multipleSelectionAll = [];
      let selectionAll = this.$refs.tableAll.getSelection();
      const ipRangeArrSelect = selectionAll.filter(
        (item) => item.type === "ipRange"
      );
      const ipRangeForm = this.form.tableRoleSelected.filter(
        (item) => item.type === "ipRange"
      );
      const total = ipRangeArrSelect.length + ipRangeForm.length;
      if (total > 1 || (total > 0 && this.form.tableRoleSelected.length > 0)) {
        if (ipRangeArrSelect.length === 1 && ipRangeForm.length === 1) {
          if (ipRangeArrSelect[0].id === ipRangeForm[0].id) {
            // 什么都没做，就关闭，否则要走下面的权限角色判断校验
            this.dialogRoleVisible = false;
            return;
          }
        }
        this.$message.error("网段限定角色不能与其他角色共同使用");
        return;
      }
      this.multipleSelectionAll = selectionAll;
      let selected = [];
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        selected.push(this.multipleSelectionAll[i].id);
      for (let i = 0; i < this.form.tableRoleSelected.length; i++)
        if (selected.indexOf(this.form.tableRoleSelected[i].id) != -1)
          selected.splice(
            selected.findIndex((v) => v === this.form.tableRoleSelected[i].id),
            1
          );
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        if (selected.indexOf(this.multipleSelectionAll[i].id) != -1)
          this.form.tableRoleSelected.push(this.multipleSelectionAll[i]);
      this.totalCountSelected = this.form.tableRoleSelected.length;
      this.dialogRoleVisible = false;
    },
    goback() {
      this.$backPage({
        to: {
          name: "appAccount",
        },
        close: true,
      });
    },
    toAddPage() {
      return this.$toPage({
        name: "appAccountAdd",
      });
    },
    toEditPage() {
      return this.$toPage(
        {
          name: "appAccountEdit",
          params: {
            id: this.$route.params.id,
          },
        },
        true
      );
    },
    handleSizeChangeSelected(val) {
      this.pageSizeSelected = val;
      this.currentPageSelected = 1;
    },
    handleCurrentChangeSelected(val) {
      this.currentPageSelected = val;
    },
    roleDel(row) {
      let id = row["id"];
      this.form.tableRoleSelected = this.form.tableRoleSelected.filter(
        (item) => item.id != id
      );
      this.totalCountSelected = this.totalCountSelected - 1;
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil(
        this.totalCountSelected / this.pageSizeSelected
      );
      let currentPage =
        this.currentPageSelected > totalPage
          ? totalPage
          : this.currentPageSelected;
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage;
    },
    roleDelAll() {
      this.multipleSelectionSelected = [];
      let selectionSelected = this.$refs.tableSelected.getSelection();
      this.multipleSelectionSelected = selectionSelected;
      const length = this.multipleSelectionSelected.length;
      for (let i = 0; i < length; i++) {
        let id = this.multipleSelectionSelected[i].id;
        this.form.tableRoleSelected = this.form.tableRoleSelected.filter(
          (item) => item.id != id
        );
        this.totalCountSelected = this.totalCountSelected - 1;
      }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil(
        this.totalCountSelected / this.pageSizeSelected
      );
      let currentPage =
        this.currentPageSelected > totalPage
          ? totalPage
          : this.currentPageSelected;
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage;
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => {
          const ifRoleSelected = this.form.tableRoleSelected.length > 0;

          if (!ifRoleSelected) {
            this.$message({
              message: "您未选择角色",
              type: "warning",
            });
          }

          resolve(valid && ifRoleSelected);
        })
      );
    },
    async save() {
      const valid = await this.validate();

      if (!valid) return;

      const reqData = getReqData({ vm: this });

      const result = await save({ vm: this, reqData });

      if (!result.success) {
        this.$errorTip(result.message);
        return;
      }

      this.$success("保存成功");

      const { ifAddMode } = this;

      // 新增成功后，跳转至编辑页
      if (ifAddMode) {
        this.$toPage(
          {
            name: "appAccountEdit",
            params: {
              id: result.data,
            },
          },
          true
        );
      } else {
        // 编辑成功后重新请求当前页数据
        this.getData().then(() => {
          this.$nextTick(() => {
            this.unsave = false;
          });
        });
      }
    },
  },
};
