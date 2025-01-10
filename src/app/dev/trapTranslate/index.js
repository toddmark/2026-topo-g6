import trapTranslateService from '@/api/dev/trapTranslateService.js';

export default {
  name: 'trapTranslate',
  components: {},
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        columns: [
          {
            name: "label",
            label: "名称",
            type: "router",
            router: {name: "trapTranslateView", params: "id"}
          },
          {name: "oid", label: "OID"},
          // {name: "value", label: "值"},
          // {name: "enterprise", label: "企业OID"},
          // {name: "specificTrap", label: "企业特殊码"},
          // {name: "version", label: "版本"},
          {name: "flag", label: "标记", type: "enum", enum: "system_flag", sortable: false, search: false}
        ],
        operation: {
          width: 80,
          actions: [
            {
              name: "edit", label: "编辑", icon: "edit", act: this.edit, validate: (row) => {
                // 关永昌的需求 true ||
                return true || row.flag === "1"; //自定义
              },
              permission: "monitor:trapTranslate:edit",
            },
            {
              name: "del", label: "删除", icon: "delete", act: this.delRow, validate: (row) => {
                return row.flag === "1"; //自定义
              },
              permission: "monitor:trapTranslate:del",
            }
          ]
        },
        sort: {column: 'updatedTime', order: 'desc'},
      },
      page: []
    }
  },
  computed: {},
  created() {

  },
  mounted() {

  },
  methods: {
    query(config) {
      trapTranslateService.queryTrapTranslateList(config).then(res => {
        if (res.status === 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    del(ids) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        trapTranslateService.deleteTrapTranslate(ids).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip("删除失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    delRow(row) {
      this.del(row.id);
    },
    batchDel() {
      let selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return;
      }
      this.del(selection.filter(item => item.flag === "1").map(item => item.id));
    },
    add() {
      this.$toPage({
        name: 'trapTranslateAdd'
      }, true)
    },
    edit(row) {
      this.$toPage({
        name: 'trapTranslateEdit',
        params: {
          id: row.id
        }
      }, true)
    }
  }
}
