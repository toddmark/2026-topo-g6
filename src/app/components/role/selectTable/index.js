import Pagination from "@/utils/pagination";
import { getArray } from "@/utils/index";
import RoleDialog from "../dialog/index.vue";
import { getTableConfig, getRoleDialogConfig } from "./utils/config";
import { queryRoleList } from "../utils/request";

export default {
  name: "RoleSelectTable",
  components: {
    RoleDialog,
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
      roleDialogConfig: getRoleDialogConfig({ vm: this }),
      tableConfig: {},
      page: [],
      innerRoleIds: [],
    };
  },
  watch: {
    value: {
      handler(roleIds) {
        // 避免重复查询
        if (roleIds === this.innerRoleIds) {
          return;
        }

        roleIds = getArray(roleIds);

        if (roleIds.length === 0) {
          this.page = [];
          return;
        }

        // 根据选中roleIds查询选中的role
        this.querySelectedRoleList({ roleIds });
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
    page: {
      handler(page) {
        // 更新选中的roleIds
        const roleIds = page.map((item) => item.id);
        const types = page.map((item) => item.type);
        this.emitChange({ roleIds, types });
      },
      deep: true,
    },
  },
  methods: {
    loadPage(config = {}) {
      const { list, total } = this.pager.getPageList(config);

      this.page = list;
      this.tableConfig.total = total;
    },
    async querySelectedRoleList(args = {}) {
      const { roleIds } = args;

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
          params: roleIds,
        }),
      ];

      config.filters = this.__andFilters(config.filters, filters);

      const { success, rows, total, message } = await queryRoleList(config);

      if (!success) {
        return this.$errorTip(message);
      }

      this.pager.setPageNum({ pageNum: 1 });
      this.pager.setList({ list: rows });

      this.tableConfig.total = total;
      this.$refs.table.reloadData();
    },
    emitChange(args = {}) {
      const { roleIds, types, list } = args;

      // 更新选中的roleIds
      this.innerRoleIds = roleIds;
      this.$emit("change", this.innerRoleIds, { types, list });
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
      this.$refs.table.reloadData();

      this.emitChange({ roleIds: filterList.map((item) => item.id), list: this.pager.list });
    },
    openRoleDialog() {
      this.roleDialogConfig.visible = true;
      this.roleDialogConfig.selectedRoleIds = this.innerRoleIds;
    },
    closeRoleDialog() {
      this.roleDialogConfig = getRoleDialogConfig({ vm: this });
    },
    confirmRoleDialog(args = {}) {
      const { selection } = args;
      const selectedRoleIds = selection.map((item) => item.id);
      const newRolesIds = [...this.innerRoleIds, ...selectedRoleIds];

      this.pager.pushAfterList({ list: selection });
      this.$refs.table.reloadData();

      this.emitChange({ roleIds: newRolesIds, list: this.pager.list });
      this.closeRoleDialog();
    },
  },
};
