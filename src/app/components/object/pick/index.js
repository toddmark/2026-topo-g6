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
      form:"",
      tableConfig:{},
      page: [],
    };
  },
  created() {
    let form = this._getMetaForm(this.meta, this.template, "config");
    if(this.formName != null && this.formName != ""){
      form = this.formName;
    }

    if(form != null && form != ""){
      this.form = form;
    }
  },
  mounted() { },
  methods: {
    loadTableConfig(){      
      formService.get(this.form).then(res => {
        if (res.status == 200) {
          let operation = {
            actions: [
              { name: "edit", label: "编辑", icon: "edit", isPermission: 'false', act: this.rowAction },
              { name: "delete", label: "删除", icon: "delete", isPermission: 'false', act: this.rowAction }]
          };
          let tableConfig = this._parseTableConfig(res.data.tableConfig, operation);
          tableConfig.refresh = { topics: "meta_object_resource_change" };
          this.tableConfig = tableConfig;
          this.tableLoaded = true;
        }
      }).catch(err => {
        console.log(err);
      })
    },
    loadPage(config){
    },
    selectChange(){

    }
  },
  watch: {
  },
  computed: {

  }
};