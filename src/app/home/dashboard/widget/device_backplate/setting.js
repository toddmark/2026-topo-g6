import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import modelService from "@/api/monitor/modelService.js";
import metaService from "@/api/cmdb/metaService";

export default {
  name: 'widgetSetting',
  components: {
    resourceMeta,
    resourcePicker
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
        name: 'device_backplate',
        label: "",
        showLabel: '1',
        frequency: -1,
        resourceId: -1
      },
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        resourceId: [
          { required: true, message: '不能为空', trigger: 'change' }
        ]
      },
      metaClass:null,
      limited: null
    }
  },
  created() {
    this.getData();
    modelService.queryMetaClasses().then(res => {
      if (res.status === 200) {
        this.limited = res.data.map(p=>p.name).join(",");
      } else {
        this.$errorTip(res.message);
      }
    });
  },
  watch: {
    data() {
      this.localData = JSON.parse(JSON.stringify(this.data))
      this.getData()
    },
  },
  methods: {
    getData() {
      if(this.localData.config.hasSetting) {
        this.form.id = this.localData.config.id
        this.form.label = this.localData.label
        this.form.showLabel = this.localData.showLabel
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
