import metaResource from "@/app/components/meta/resource/index.vue";
import radarDark from "../../utils/radar-dark.json";
import radarLight from "../../utils/radar-light.json";

export default {
  components: {
    metaResource,
  },
  props: {
    params: {
      type: Object,
      required: true,
    },
  },
  data() {
    let meta = "custom";
    if (
      this.params.metaClasses == null ||
      this.params.metaClasses.length == 0
    ) {
      meta = "all";
    }
    return {
      meta: meta,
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
  },
  created() {},
  methods: {},
  watch: {},
};
