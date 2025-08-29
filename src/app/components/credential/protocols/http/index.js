import ResourceMeta from "@/app/components/meta/resource/index.vue";
import { getFormRules } from "./utils/config";

export default {
  name: "http",
  components: { ResourceMeta },
  props: {
    form: {
      type: Object,
      default: () => ({}),
    },
    resourceMetaRoot: {
      type: String,
      default: "Resource",
    },
    ifAddMode: {
      type: Boolean,
      default: false,
    },
    ifEditMode: {
      type: Boolean,
      default: false,
    },
    ifDetailMode: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      locationVisible:false,
      rules: this.ifDetailMode ? {} : getFormRules(),
    };
  },
  created() {
    // 初始化时判断
    if (this.form.parameters.resource === 'Nginx' || this.form.parameters.resource === 'ApacheHttpServer') {
      this.locationVisible = true
    }
  },
  computed: {
    inputPlaceholder() {
      return this.ifDetailMode ? "" : "请输入";
    },
    selectPlaceholder() {
      return this.ifDetailMode ? "" : "请选择";
    },
  },
  methods: {
    validate(cb) {
      this.$refs.form.validate(cb);
    },
    protocolChange(val) {
      this.$emit("protocol-change", val);
    },
    resourceChange(val) {
      if(val === 'Nginx' || val  === 'ApacheHttpServer') {
        this.locationVisible = true;
      } else {
        this.locationVisible = false;
      }
    }
  },
};
