import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import Setting from "@/app/home/components/setting/index.vue"
import metaService from "@/api/cmdb/metaService";

export default {
  name: 'widgetSetting',
  components: {
    resourceMeta,
    resourcePicker,
    Setting
  },
  props: {
    data: {
      type: Object
    },
    dashboardType: {
      type: String
    }
  },
  data() {
    return {
      localData: JSON.parse(JSON.stringify(this.data)),
      form: {
        id: 0,
        name: 'health',
        label: "",
        showLabel: '1',
        frequency: -1,
        resourceId: null
      },
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        resourceId: [
          { required: true, message: '不能为空', trigger: 'change' }
        ]
      },
      ignoreClass:null
    }
  },
  created() {
    this.getData()
    this.loadIgnoreClass()
  },
  watch: {
    data() {
      this.localData = JSON.parse(JSON.stringify(this.data))
      this.getData()
    },
  },
  methods: {
    loadIgnoreClass(){
      metaService.getResourceTree().then(res => {
        if (res.status === 200) {
          let ignoreClassList = [];
          let ignoreNodes = res.data.children.filter(node => node.name !== "network" && node.name !== "host" && node.name !== "Link");
          ignoreNodes.forEach(node=>this.addIgnoreClass(node,ignoreClassList));
          this.ignoreClass = ignoreClassList.join(",");
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    addIgnoreClass(node,ignoreClassList){
      ignoreClassList.push(node.name);
      if(node.children && node.children.length){
        node.children.forEach(child=>this.addIgnoreClass(child,ignoreClassList));
      }
    },
    getData() {
      if(this.localData.config.hasSetting) {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
        this.form.showLabel = this.localData.showLabel
        this.form.frequency = this.localData.frequency
        this.form.resourceId = this.localData.config.resourceId
      } else {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
      }
    },
    getForm(callback) {
      this.$refs.form.validate((valid) => {
        if (valid) {
          callback(this.form)
        } else {
          callback(null);
        }
      })
    },
  },
};
