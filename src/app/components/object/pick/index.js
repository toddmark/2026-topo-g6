import formService from '@/api/form/formService.js';
import formDataService from "@/api/form/formDataService.js";

export default {
  components: {  },
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {},
    meta: {
      type: String,
    },
    template: {
      type: String,
      default: "resource"
    },
    formName: {
    },
    title: {
      type: String,
    },
    limit: {
      required: false,
      default: -1,
    },
    used: {
      type: Array,
      required: false,
      default() {
        return [];
      },
    },
  },
  data() {
    return {
      name:"",
      tableConfig:{},
      page: [],
      frameLoaded: false,
    };
  },
  created() {
    let form = this.__getMetaForm(this.meta, this.template, "config");
    if(this.formName != null && this.formName != ""){
      form = this.formName;
    }
    this.name = form;
    this.loadTableConfig();
  },
  mounted() { },
  methods: {
    loadTableConfig(){      
      formService.get(this.name).then(res => {
        if (res.status == 200) {
          let tableConfig = this.__parseTableConfig(res.data.tableConfig, {});
          tableConfig.limit = this.limit;
          this.tableConfig = tableConfig;
          this.frameLoaded = true;
        }
      }).catch(err => {
        console.log(err);
      })
    },
    loadPage(config){
      formDataService.page(this.name, config, this.meta).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$error("数据读取失败", res);
        }
      }).catch(err => {
        this.$error("数据读取失败", err);
      });
    },
    selectChange(val){
      this.$emit("selectChange", val);
      this.selection = val;
    }
  },
  watch: {
  },
  computed: {

  }
};