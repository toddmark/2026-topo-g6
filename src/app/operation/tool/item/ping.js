import samplingSelect from "@/app/components/sampling-select/index.vue";
import screen from "./screen.vue";

export default {
  components: {
    samplingSelect,
    screen
  },
  model: {
    prop: ["params"],
    event: ["change"],
  },
  props:{
    params: {
      type: Object,
      require: true
    },
    started:{
      default: false
    },
    messages: {
    }
  },
  data() {
    return {
    }
  },
  watch: {
  },
  created() {
    this.treeData = this.$store.getters.resourceTree.children;
    this.current = this.treeData[0].name;
  },
  methods: {
  },
};