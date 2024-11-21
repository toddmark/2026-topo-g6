import metaResource from "@/app/components/meta/resource/index.vue";
import topoSelect from "@/app/components/topo/select/index.vue";
import credentialTable from "@/app/components/credential/table/index.vue";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import radarDark from "../radar-dark.json";
import radarLight from "../radar-light.json";
import { getRules } from "./utils/config";

export default {
  name: "DiscoverForm",
  components: {
    metaResource,
    topoSelect,
    credentialTable,
    samplingSelect,
  },
  props: {
    plan: {
      type: Object,
      default: () => ({}),
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    disableMap: {
      type: Object,
      default: () => ({}),
    },
    hideMap: {
      type: Object,
      default: () => ({}),
    },
    topoLabel: {
      type: String
    },
  },
  data() {
    return {
      meta: "all",
    };
  },
  computed: {
    radar() {
      if (this.$$theme == "dark") {
        return { jsonData: radarDark };
      } else {
        return { jsonData: radarLight };
      }
    },
    ifMethodDirect() {
      return this.plan.method === "direct";
    },
    ifMetaCustom() {
      return this.meta === "custom";
    },
    rules() {
      return this.disabled ? {} : getRules({ vm: this });
    },
  },
  watch: {
    plan: {
      handler(val) {
        const isMetaClsEmpty =
          val.metaClasses == null || val.metaClasses.length == 0;

        this.meta = isMetaClsEmpty ? "all" : "custom";
      },
      immediate: true,
    },
  },
  methods: {
    handleMethodChange(val) {
      this.$refs.form.clearValidate(["ipRanges"]);
      this.$emit("method-change", val);
    },
    handleMetaChange() {
      this.plan.metaClasses = [];
    },
    validate() {
      return new Promise((resolve) => this.$refs.form.validate(resolve));
    },
  },
};
