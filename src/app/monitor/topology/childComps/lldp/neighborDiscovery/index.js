import Topograph from "../topoGraph/index.vue";

export default {
  name: 'LldpNeighborDiscovery',
  components: {
    Topograph
  },
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    topologyId: {
      type: [Number, String],
      default: ''
    },
    title: {
      type: String,
      default: 'LLDP邻居发现'
    },
    graph: {
      type: Object,
      default: () => {
        return null
      }
    },
  },
  data() {
    return {
      renderData: {
        nodes: [],
        edges: []
      }
    }
  },
  provide() {
    return {
      graph: this.graph
    }
  },
  watch: {
  },
  mounted() {
    this.showDialog();
  },
  computed: {
  },
  methods: {
    handleClose() {
      this.$emit('update:visible', false)
    },
    showDialog() {
      // 无需手动保存topoData，现在通过计算属性自动获取
    },
  }
}
