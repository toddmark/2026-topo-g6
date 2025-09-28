import { getObject } from "@/utils/index";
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
    topoName: {
      type: String,
    },
    mode: {
      // 引用组件时，如果传入mode属性，且值是component，则是当作组件用，呈现的方式是父子组件引用；不传或者其它值时，则是页面，通过路由跳转过来
      type: String,
      default: "router",
    },
    props: {
      type: Object,
      default: () => ({}),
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
    terminalLinkDisabled() {
      const isDiscoverLinkClosed = this.plan.discoverLink == 0;
      return (
        isDiscoverLinkClosed || this.disableMap.terminalLink || this.disabled
      );
    },
    isShowBaseInfo() {
      const keys = ["label", "samplingAppId", "importMode"];
      return keys.some((key) => !this.hideMap[key]);
    },
    isShowDiscoveryRange() {
      const keys = [
        "method",
        "depthLimit",
        "ipRanges",
        "excludeIpRanges",
        "meta",
        "excludeMetaClasses",
        "topologyList",
        "discoverLink",
      ];
      return keys.some((key) => !this.hideMap[key]);
    },
    isShowCredential() {
      const keys = ["credentialList"];
      return keys.some((key) => !this.hideMap[key]);
    },
    methodProps() {
      return getObject(this.props.method);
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
    handleDiscoverLinkChange() {
      if (this.plan.discoverLink == 0) {
        this.plan.terminalLink = 0;
      }
    },
    validate() {
      return new Promise((resolve) => this.$refs.form.validate(resolve));
    },
    initQuerySampling() {
      this.$emit("init-query-sampling");
    },
  },
};
