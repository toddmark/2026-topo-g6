import scriptService from "@/api/discovery/scriptService.js";

export default {
  props: {
  },
  components: {
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        columns: [{ name: "name", label: "标识", width: 200 },
        { name: "label", label: "名称", width: 200},
        { name: "type", label: "执行类型", width: 100, type:"enum", enum:"discovery_script_type", widthFixed: true },
        { name: "metaClass", label: "资源类型", width: 150, type:"meta"},
        { name: "version", label: "版本", width: 100, widthFixed: true },
        { name: "sort", label: "执行顺序", width: 100, widthFixed: true },
        { name: "description", label: "描述", width: 300 },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true}],
        operation: {
          actions: [
            { name: "download", label: "导出", icon: "download", isPermission: 'false', act: this.download }, 
            { name: "edit", label: "编辑", icon: "edit", isPermission: 'false', act: this.goEdit }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      page: []
    }
  },
  methods: {
    loadPage(config) {
      scriptService.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goAdd() {
      this.$toPage("discoveryScriptAdd");
    },
    goEdit(row, rowIndex) {
      this.$toPage({
        name: "discoveryScriptEdit",
        params: {
          name: row.name
        }
      })
    },
    download(row){
      this.$download(this.$getServer().ops, "/api/v1/discovery/script/export/" + row.name);
    },
  },
};