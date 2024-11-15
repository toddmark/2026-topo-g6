import UpdateCredentialDialog from "@/app/components/credential/updateCredentialDialog/index.vue";
import SelectCredentialDialog from "@/app/components/credential/selectCredentialDialog/index.vue";
import { getArray } from "@/utils/index";
import {
  getTableConfig,
  getCredDialogCfg,
  getSelectCredDialogCfg,
} from "./utils/config";
import { queryPage } from "./utils/request";

export default {
  name: "CredentialTable",
  components: { UpdateCredentialDialog, SelectCredentialDialog },
  model: {
    prop: "value",
    event: ["change"],
  },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
    ifShowSelection: {
      type: Boolean,
      default: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      loading: false,
      tableConfig: getTableConfig({
        ifShowSelection: this.ifShowSelection,
        vm: this,
      }),
      tableData: [],
      credDialogCfg: getCredDialogCfg(),
      selectCredDialogCfg: getSelectCredDialogCfg(),
    };
  },
  watch: {
    value: {
      handler(val) {
        val = getArray(val);
        const idMap = this.tableData.reduce((idMap, item) => {
          idMap.set(item.id, true);
          return idMap;
        }, new Map());

        const newValue = val.filter((id) => !idMap.has(id));

        // 存在新的id，请求info
        if (newValue.length > 0) {
          this.get(val);
        }
      },
      immediate: true,
    },
  },
  methods: {
    async get(val) {
      const config = {
        filters: [],
        pageNum: 1,
        pageSize: 9999,
        sort: { column: "updatedTime", order: "desc" },
      };
      const filters = [
        this.__newFilter({
          column: "id",
          comparison: "IN",
          params: val,
        }),
      ];
      config.filters = this.__andFilters(config.filters, filters);

      const { success, data, message } = await queryPage({ config });

      if (success) {
        this.tableData = data;
      } else {
        this.$errorTip(message);
      }
    },
    emitValue() {
      const newValue = this.tableData.map((item) => item.id);

      this.$emit("change", newValue);
      this.dispatch("ElFormItem", "el.form.change", [newValue]);
    },
    del(selection) {
      const idMap = selection.reduce((idMap, item) => {
        idMap.set(item.id, true);
        return idMap;
      }, new Map());

      this.tableData = this.tableData.filter((item) => {
        return !idMap.has(item.id);
      });
      this.emitValue();
    },
    singleDel(row) {
      this.del([row]);
    },
    batchDel() {
      const selection = this.$refs.credentialTable.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条数据，再批量删除",
          type: "warning",
        });
        return;
      }

      this.del(selection);
    },
    edit(row) {
      this.credDialogCfg.name = row.name;
      this.openCredentialDialog();
    },
    openCredentialDialog() {
      this.credDialogCfg.visible = true;
    },
    closeCredentialDialog() {
      this.credDialogCfg = getCredDialogCfg();
    },
    updateSuccess(params) {
      const { data, name } = params;
      const isEdit = Boolean(name);

      // 编辑
      if (isEdit) {
        const targetIdx = this.tableData.findIndex(
          (item) => item.name === name
        );

        if (targetIdx > -1) {
          this.tableData.splice(targetIdx, 1, data);
          this.tableData = [...this.tableData];
        } else {
          return this.$errorTip("当前编辑的凭据在已选列表中不存在！");
        }
      } else {
        // 新增
        this.tableData = [data, ...this.tableData];
      }

      this.emitValue();
      this.closeCredentialDialog();
    },
    openSelectCredentialDialog() {
      this.selectCredDialogCfg.visible = true;
      this.selectCredDialogCfg.selectedIds = this.tableData.map(
        (item) => item.id
      );
    },
    closeSelectCredentialDialog() {
      this.selectCredDialogCfg = getSelectCredDialogCfg();
    },
    handleSelectionChange(selection) {
      // 新增
      this.tableData = [...selection, ...this.tableData];
      this.emitValue();
      this.closeSelectCredentialDialog();
    },
    displayConditions({ row }) {
      const conditions = getArray(row.conditions);
      return conditions.join("，");
    },
  },
};
