import discoverForm from "@/app/components/discover/form/index.vue";

export default {
  name: "DiscoveryParamsDialog",
  components: { discoverForm },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    data: {
      type: Object,
      default: () => ({}),
    },
    topoName: {
      type: String
    },
    topoLabel: {
      type: String
    },
    mode: { // 引用组件时，如果传入mode属性，且值是component，则是当作组件用，呈现的方式是父子组件引用；不传或者其它值时，则是页面，通过路由跳转过来
      type: String,
      default: 'router'
    },
    disableMap: {
      type: Object,
      default: () => ({}),
    },
    hideMap: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      hideMap: { samplingAppId: true },
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
  },
};
