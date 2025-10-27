<template>
  <hite-dialog
    :visible.sync="visible"
    :title="title"
    width="80%"
    height="80%"
    @close="handleClose"
  >
    <div class="lldp-neighbor-discovery-container">
      <Topograph />
    </div>
  </hite-dialog>
</template>

<script>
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
    }
  }
}
</script>

<style lang="scss" scoped>
.lldp-neighbor-discovery-container {
  width: 100%;
  height: 100%;
  position: relative;
}
</style>
