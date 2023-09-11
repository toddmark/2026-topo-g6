import service from "@/api/display/indicatorConfigService.js";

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
        columns: [{ name: "name", label: "标识", width: 100 },
        { name: "label", label: "名称", width: 100},
        { name: "type", label: "类型", width: 100},
        { name: "metaClass", label: "资源类型", width: 100, type:"meta"},
        { name: "description", label: "描述", width: 100 },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 100 },
        { name: "updatedTime", label: "更新时间", type: Date, width: 100 }],
        operation: { actions: [] },
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      page: [],
      add: {
        visible: false,
        data:{}
      }
    }
  },
  methods: {
    loadPage(config) {
      service.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    openAdd() {
      this.$toPage("devDiscoveryAdd");
    },
    download(row){
    },
  },
};