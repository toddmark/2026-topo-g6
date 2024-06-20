import resourceService from "@/api/cmdb/resourceService.js";
import { getArray } from "@/utils/index";
import { getIdentifyLinksDialog, getTableConfig } from "./utils/config";
import { queryList } from "./utils/request";

export default {
  name: "IdentifyLinksDialog",
  props: {
    dialog: {
      type: Object,
      default: () => getIdentifyLinksDialog(),
    },
  },
  data() {
    return {
      selection: [],
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      btnLoading: {
        add: false,
        delete: false,
        update: false,
      },
    };
  },
  created() {
    this.loadPage();
  },
  methods: {
    async loadPage() {
      const list = await queryList({ id: this.dialog.row.id, vm: this });
      this.page = list;
      this.dialog.loading = false;
    },
    close() {
      this.$emit("close");
    },
    selectionChange(selection) {
      this.selection = selection;
    },
    async update(rows) {
      this.$hiteConfirm("确认更新链路吗?", "提示", {
        cancelButtonClass: "el-button--mini",
        confirmButtonClass: "el-button--mini",
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning",
      })
        .then(() => {
          const reqData = rows.reduce(
            (data, row) => {
              const {
                _type,
                _toResourceLabel,
                _fromResourceLabel,
                ...restRow
              } = row;
              data[row._type].push(restRow);
              return data;
            },
            {
              insert: [],
              update: [],
              delete: [],
            }
          );

          resourceService.updateResourceLink(reqData).then((res) => {
            if (res.status === 200) {
              const data = getArray(res.data);
              const total = reqData.insert.length + reqData.update.length;
              const successCount = data.length;
              const message = this.$operateInfo({
                total,
                successCount,
              });
              this.$success(message);

              if (successCount > 0) {
                this.loadPage();
              }
            } else {
              this.$errorTip("更新失败:" + res.message);
            }
          });
        })
        .catch((err) => {});
    },
    singleUpdate(row) {
      this.update([row]);
    },
    batchUpdate() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量更新",
          type: "warning",
        });
        return;
      }

      this.update(selection);
    },
  },
};
