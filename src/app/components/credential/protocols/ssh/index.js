import ResourceMeta from "@/app/components/meta/resource/index.vue";
import { getFormRules, protocolOptions } from "./utils/config";

export default {
  name: "ssh",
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
      rules: this.ifDetailMode ? {} : getFormRules(),
      protocolOptions,
    };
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
  },
};
