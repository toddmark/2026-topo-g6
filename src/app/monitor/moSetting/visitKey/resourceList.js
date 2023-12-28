import resourceService from '@/api/cmdb/resourceService.js';

export default {
  components: {
  },
  props: {
    meta:{
      type: String,
      require: true
    },
    conditions: {
    }
  },
  data() {
    return {
      page:[],
      tableConfig: {
        columns: [{ name: "label", label: "资源名称", width: 200},
        { name: "metaClass", label: "资源类型", width: 100, type:"meta"},
        { name: "ip", label: "IP地址", width: 100, type: "IP"},
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        sort: { column: 'updatedTime', order: 'desc' },
        operation: {}
      }
    }
  },
  created() {
  },
  watch: {
  },
  methods: {
    loadPage(config){
      let params = JSON.parse(JSON.stringify(config));
      params.metaClass = this.meta;
      let filters = [];
      if(this.conditions != null){
        filters = this.conditions.filters;
      }
      params.filters = this.__andFilters(config.filters, filters);
      resourceService.page(params).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total
        } else {
          // this.$message.error("读取资源失败：" + res.message);
          this.$errorTip("读取资源失败：" + res.message);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    refresh() {
      this.$refs.table.reloadData();
    },
  },
};