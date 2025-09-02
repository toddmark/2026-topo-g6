import resourceMeta from "@/app/components/meta/resource/index.vue";
import Setting from "@/app/home/components/setting/index.vue";
import { checkIncludeList, checkExcludeList } from "./utils/index";

export default {
  name: "widgetSetting",
  components: {
    resourceMeta,
    Setting,
  },
  props: {
    data: {
      type: Object,
    },
    dashboardType: {
      type: String,
    },
  },
  data() {
    return {
      id: null,
      localData: JSON.parse(JSON.stringify(this.data)),
      root: "",
      form: {
        id: 0,
        name: "resource",
        label: "",
        showLabel: "1",
        frequency: -1,
        includeListArray: [],
        excludeListArray: [],
      },
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        includeListArray: [{ required: true, validator: checkIncludeList }],
        excludeListArray: [{ validator: checkExcludeList }],
      },
    };
  },
  created() {
    this.getData();
  },
  computed: {},
  watch: {
    data(val) {
      this.localData = JSON.parse(JSON.stringify(this.data));
      this.getData();
    },
  },
  methods: {
    getData() {
      if (this.localData.config.hasSetting) {
        this.form.id = this.localData.config.id;
        this.form.label = this.localData.label;
        this.form.showLabel = this.localData.showLabel;
        this.form.frequency = this.localData.frequency;
        this.form.includeListArray = this.localData.config.includeListArray;
        this.form.excludeListArray = this.localData.config.excludeListArray;
      } else {
        this.form.id = this.localData.config.id;
        this.form.label = this.localData.label;
      }
    },
    getForm(callback) {
      this.$refs.form.validate((valid) => {
        if (valid) {
          callback(this.form);
        } else {
          callback(null);
        }
      });
    },
  },
};
