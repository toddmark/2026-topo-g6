import service from "@/api/kb/kbKnowledge/kbKnowledgeService";
import kbKnowledgeTree from "@/app/components/kbKnowledgeTree";
import { getArray, getObject } from "@/utils/index";

export default {
  name: "kbKnowledge",
  components: {
    kbKnowledgeTree,
  },
  computed: {
    categoryId() {
      return this.ifHasSelectedId ? this.selectedData.id : null;
    },
    ifHasSelectedId() {
      const selectedData = getObject(this.selectedData);
      return selectedData.id != null && selectedData.id !== "";
    },
    showContent() {
      return this.ifHasSelectedId;
    },
  },
  activated() {
    this.$refs.orgTree.reload(this.selectedData);
  },
  data() {
    return {
      // 标记是否初始化请求过
      ifFinishFirstRequest: false,
      // 当前选中节点的数据
      selectedData: null,
      // 需要请求的categoryId
      categoryIds: [],
      // 右侧列表数据
      tableData: [],
      config: {},
      rightId: null,
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "user_change",
        },
        columns: [
          {
            name: "label",
            label: "知识名称",
            width: 120,
            type: "router",
            router: { name: "knowledgeDetail", params: ["categoryId", "id"] },
          },
          { name: "tags", label: "标签", width: 80 },
          { name: "description", label: "描述", width: 150 },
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
              name: "edit",
              label: "编辑",
              icon: "edit",
              permission: "knowledge:content:edit",
              act: this.knowledgeEdit,
            },
            {
              name: "del",
              label: "删除",
              icon: "delete",
              permission: "knowledge:content:del",
              act: this.delPerson,
              validate: (row, index) => {
                return row.flag === "1";
              },
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
    };
  },
  methods: {
    getOrgPersons({ data, ids }) {
      this.selectedData = data;
      this.categoryIds = ids;

      if (this.ifFinishFirstRequest) {
        this.$nextTick(() => {
          if (this.$refs.table) {
            this.$refs.table.search.mode = "keywords";
            this.tableConfig.pageNum = 1;
            this.$refs.table.reloadData();
          }
        });
      }

      // 没有数据时，需要重置ifFinishFirstRequest为false
      this.ifFinishFirstRequest = Boolean(data);
    },
    getPersonList(config) {
      const model = JSON.parse(JSON.stringify(config));
      model.filters = this.__andFilter(model.filters, {
        column: "categoryId",
        comparison: "IN",
        params: this.categoryIds,
      });

      service.queryList(model).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },
    goDetail(id) {
      this.$toPage({
        name: "knowledgeDetail",
        params: {
          categoryId: this.categoryId,
          id,
        },
      });
    },
    addPerson() {
      this.$toPage({
        name: "knowledgeAdd",
        params: {
          categoryId: this.categoryId,
        },
      });
    },
    batchDelPerson() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }
      selection = selection.filter(
        (sel) => sel.accountId !== this.$store.getters.userInfo.id
      );
      if (selection.length === 0) {
        this.$message({
          message: "没有非登录人账户人员，不能进行删除",
          type: "warning",
        });
        return;
      }
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.multipleSelection = selection.map((item) => item.id);
        service
          .deleteItem(this.multipleSelection)
          .then((res) => {
            if (res.status === 200) {
              // this.$message({
              //   message: '删除成功',
              //   type: 'success'
              // });
              this.$deleteInfo(res.data);
              this.$refs.orgTree.reload(this.selectedData);
            } else {
              // this.$message({
              //   message: '删除失败:' + res.message,
              //   type: 'error'
              // });
              this.$errorTip("删除失败:" + res.message);
            }
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      });
    },
    knowledgeEdit({ id }) {
      this.$toPage({
        name: "knowledgeEdit",
        params: {
          categoryId: this.categoryId,
          id,
        },
      });
    },
    delPerson({ id }) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        service
          .deleteItem([id])
          .then((res) => {
            if (res.status === 200) {
              // this.$message({
              //   message: '删除成功',
              //   type: 'success'
              // });
              this.$deleteInfo(res.data);
              this.$refs.orgTree.reload(this.selectedData);
            } else {
              // this.$message({
              //   message: '删除失败:' + res.message,
              //   type: 'error'
              // });
              this.$errorTip("删除失败:" + res.message);
            }
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      });
    },
    // 在filters中添加categoryId
    setCategoryIds(config, ids) {
      ids = getArray(ids);

      if (!ids.length) return config;

      const categoryId = "categoryId";
      // 获取filters数组
      const filters = getArray(config.filters);
      // 判断当前filters中是否存在categoryId
      const categoryIdColumnIdx = filters.findIndex(
        (item) => item.column === categoryId
      );
      // 是否存在categoryId
      const hasCategoryIdColumn = categoryIdColumnIdx > -1;
      const params = {
        column: categoryId,
        comparison: "IN",
        condition: "AND",
        params: ids,
      };

      // 如果原来有categoryId，那么替换
      if (hasCategoryIdColumn) {
        filters.splice(categoryIdColumnIdx, 1, params);
      } else {
        // 否则直接push
        filters.push(params);
      }

      config.filters = filters;

      return config;
    },
    importPerson() {},
    exportPerson() {},
    freshkbKnowledgeTree() {
      this.$refs.orgTree.reload(this.selectedData);
    },
  },
};
