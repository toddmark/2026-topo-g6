import { debounce } from "lodash";

import { timeoutPromise } from "@/utils/index.js";
import utils from "@/utils/utils";
const { uuid } = utils;

import G6Util from "../utils/G6Util.js";
import { getLayoutMap } from "../utils/constant.js";

export default {
  name: "Topo",
  props: {
    data: {
      type: Object,
      default: () => ({}),
    },
    initParams: {
      type: Object,
      default() {
        const concentricLayout = getLayoutMap({ nodes: this.data }).concentric;

        return { layout: concentricLayout };
      },
    },
  },
  data() {
    return {
      id: `topo-${uuid()}`,
      G6UtilIns: new G6Util(),
      resizeObserver: null,
      ifShowMinimap: false,
    };
  },
  watch: {
    data: {
      handler(data) {
        this.G6UtilIns.graph.data(data);
      },
    },
  },
  mounted() {
    this.initG6();
    this.addResizeObserver();
  },
  beforeDestroy() {
    this.removeResizeObserver();
  },
  methods: {
    initG6() {
      const { topoDom: container, minimapDom: minimapContainer } = this.$refs;
      const width = container.scrollWidth;
      const height = container.scrollHeight || 500;
      this.G6UtilIns.regist();
      this.G6UtilIns.init({
        container,
        minimapContainer,
        width,
        height,
        ...this.initParams,
      });

      const beforeLayoutHandler = () => {
        this.G6UtilIns.graph.off("beforelayout");
        this.$emit("beforeFirstLayout");
      };
      const afterLayoutHanlder = () => {
        this.G6UtilIns.graph.off("afterlayout");
        this.$emit("afterFirstLayout");
      };

      this.G6UtilIns.graph.on("beforelayout", beforeLayoutHandler);
      this.G6UtilIns.graph.on("afterlayout", afterLayoutHanlder);

      this.G6UtilIns.graph.data(this.data);
      this.G6UtilIns.graph.render();
    },
    addResizeObserver() {
      const resizeHandler = debounce(this.changeSize, 100);
      this.resizeObserver = new ResizeObserver(resizeHandler);
      this.resizeObserver.observe(this.$refs.rootDom);
    },
    removeResizeObserver() {
      if (this.resizeObserver) {
        this.resizeObserver.unobserve(this.$refs.rootDom);
        this.resizeObserver = null;
      }
    },
    async changeSize() {
      const { rootDom, topoDom } = this.$refs;
      const graph = this.G6UtilIns.graph;

      if (!graph || graph.get("destroyed")) return;
      if (!rootDom || !rootDom.offsetWidth || !rootDom.offsetHeight) return;

      const originalDisplay = topoDom.style.display;

      topoDom.style.display = "none";

      await timeoutPromise();

      const { offsetWidth, offsetHeight } = rootDom;

      topoDom.style.display = originalDisplay;

      await timeoutPromise();

      graph.changeSize(offsetWidth, offsetHeight);
    },
    showMinimap() {
      this.ifShowMinimap = true;
    },
    hideMinimap() {
      this.ifShowMinimap = false;
    },
    toggleMinimap() {
      this.ifShowMinimap = !this.ifShowMinimap;
    },
  },
};
