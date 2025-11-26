import { alignOptions, layoutOptions } from "@/app/monitor/topology/constant";

export default {
  name: "TopoToolbar",
  props: {
    isFullScreen: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      alignOptions,
      layoutOptions,
      toolConfig: {},
      helpVisible: false,
    }
  },
  methods: {
    handleExport() {
      this.$emit('export');
    },
    handleFullScreen() {
      this.$emit('full-screen');
    },
    handleExitFullScreen() {
      this.$emit('exit-full-screen');
    },
    handleZoomIn() {
      this.$emit('zoom-in');
    },
    handleZoomOut() {
      this.$emit('zoom-out');
    },
    handleReset() {
      this.$emit('reset');
    }
  }
};
