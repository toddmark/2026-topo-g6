import discoveryScriptService from "@/api/monitor/discoveryScriptService.js";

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
        columns: [{ name: "name", label: "标识", width: 100 },
        { name: "label", label: "名称", width: 100},
        { name: "type", label: "类型", width: 100},
        { name: "metaClass", label: "类型", width: 100, type:"meta"},
        { name: "version", label: "版本", width: 100},
        { name: "oid", label: "设备oid", width: 100},
        { name: "description", label: "描述", width: 100 },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 100 },
        { name: "updatedTime", label: "更新时间", type: Date, width: 100 }],
        operation: {
          actions: [
            { name: "download", label: "导出", icon: "download", isPermission: 'false', act: this.download }, 
            { name: "edit", label: "编辑", icon: "account-edit", isPermission: 'false', act: this.goEdit }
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
      discoveryScriptService.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goAdd() {
      this.$toPage("devDiscoveryAdd");
    },
    goEdit(row, rowIndex) {
      this.$toPage({
        name: "devDiscoveryEdit",
        params: {
          name: row.name
        }
      })
    },
    download(row){
    },
  },
};