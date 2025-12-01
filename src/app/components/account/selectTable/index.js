import Pagination from "@/utils/pagination";
import { getArray } from "@/utils/index";
import accountDialog from "../dialog/index.vue";
import { getTableConfig, getDialogConfig } from "./utils/config";
import { queryAccountList } from "../utils/request";

export default {
  name: "AccountSelectTable",
  components: {
    accountDialog,
  },
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      pager: new Pagination(),
      dialogConfig: getDialogConfig({ vm: this }),
      tableConfig: {},
      page: [],
      innerIds: [],
    };
  },
  watch: {
    value: {
      handler(ids) {
        // 避免重复查询
        if (ids === this.innerIds) {
          return;
        }

        ids = getArray(ids);

        if (ids.length === 0) {
          this.page = [];
          return;
        }

        this.innerIds = ids;

        // 根据选中ids查询选中项
        this.querySelectedList({ ids });
      },
      immediate: true,
      deep: true,
    },
    disabled: {
      handler() {
        this.tableConfig = getTableConfig({ vm: this });
      },
      immediate: true,
    },
  },
  methods: {
    loadPage(config = {}) {
      const { list, total } = this.pager.getPageList(config);

      this.page = list;
      this.tableConfig.total = total;
    },
    async querySelectedList(args = {}) {
      const { ids } = args;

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
          params: ids,
        }),
      ];

      config.filters = this.__andFilters(config.filters, filters);

      const { success, rows, total, message } = await queryAccountList(config);

      if (!success) {
        return this.$errorTip(message);
      }

      this.pager.setPageNum({ pageNum: 1 });
      this.pager.setList({ list: rows });

      this.tableConfig.total = total;
      this.$refs.table.reloadData();
    },
    emitChange(args = {}) {
      const { ids, types, list } = args;

      // 更新选中的ids
      this.innerIds = ids;
      this.$emit("change", this.innerIds, { types, list });
    },
    singleDel(row) {
      this.del({ selection: [row.id] });
    },
    batchDel() {
      this.del({
        selection: this.$refs.table.getSelection().map((item) => item.id),
      });
    },
    del(args = {}) {
      const { selection } = args;
      const list = this.pager.getList();
      const filterList = list.filter((item) => !selection.includes(item.id));

      this.pager.setList({ list: filterList });
      this.handlePageChange({ val: this.pager.getList() });
      this.$refs.table.reloadData();

      this.emitChange({
        ids: filterList.map((item) => item.id),
        list: this.pager.list,
      });
    },
    openDialog() {
      this.dialogConfig.visible = true;
      this.dialogConfig.selectedAccountIds = this.innerIds;
    },
    closeDialog() {
      this.dialogConfig = getDialogConfig({ vm: this });
    },
    confirmDialog(args = {}) {
      const { selection } = args;
      const selectedAccountIds = selection.map((item) => item.id);
      const newIds = [...this.innerIds, ...selectedAccountIds];

      this.pager.pushAfterList({ list: selection });
      this.handlePageChange({ val: this.pager.getList() });
      this.$refs.table.reloadData();

      this.emitChange({ ids: newIds, list: this.pager.list });
      this.closeDialog();
    },
    handlePageChange(args = {}) {
      const { val } = args;
      // 如果val和value的长度一样，不触发change事件 ps:这样判断不严谨，满足目前需求
      if (val.length === this.value.length) {
        return;
      }

      // 更新选中的ids
      const ids = val.map((item) => item.id);
      const types = val.map((item) => item.type);

      this.emitChange({ ids, types });
    },
    changeStatusColor(status) {
      if (status == "1") return "green-column";
      else return "red-column";
    },
  },
};
