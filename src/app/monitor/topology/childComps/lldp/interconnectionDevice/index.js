import Topograph from "../topoGraph/index.vue";
import HelpSolt from './partial/helpSolt.vue'

export default {
  name: 'LLdpInterconnectionDevice',
  components: {
    Topograph,
    HelpSolt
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
      default: 'LLDP互联设备'
    },
    graph: {
      type: Object,
      default: () => {
        return null
      }
    },
  },
  provide() {
    return {
      graph: this.graph,
      topologyId: this.topologyId
    }
  },
  data() {
    return {
      renderData: {
        nodes: [],
        edges: []
      }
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
