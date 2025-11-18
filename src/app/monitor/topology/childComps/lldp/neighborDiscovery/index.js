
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
    }
  },
  data() {
    return {
    }
  },
  methods: {
    handleClose() {
      this.$emit('update:visible', false)
    },
    showDialog(resourceIds) {
      this.resourceIds = resourceIds;
      // this.getTopo();
    },
  }
}
