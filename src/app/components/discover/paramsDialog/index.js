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
