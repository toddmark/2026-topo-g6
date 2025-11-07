import G6 from "@antv/g6";
import { timeoutPromise, getObject } from "@/utils/index.js";
import utils from "@/utils/utils";
import ResizeObserverUtil from "@/utils/resizeObserverUtil.js";
const { uuid } = utils;

import G6Util from "../utils/G6Util.js";
import { TOPO_EDGE, TOPO_QUADRATIC } from "../utils/constant.js";
import { getZoom, getTranslate } from "../utils/index";

export default {
  name: "Topo",
  props: {
    data: {
      type: Object,
      default: () => ({}),
    },
    initParams: {
      type: Object,
      default: () => ({}),
    },
    labelColor: {
      type: String,
      default: "",
    },
    backgroundSet: {
      type: Object,
      default: () => {},
    },
    miniMapSwitch: {
      type: Boolean,
      default: true,
    },
    zoom: {
      type: Number,
    },
    translate: {
      type: Array,
    },
    fitView: {
      type: Boolean,
      default: true,
    },
    fitViewPadding: {
      type: Number,
      default: 20,
    },
  },
  data() {
    return {
      id: `topo-${uuid()}`,
      G6UtilIns: new G6Util(),
      ifShowMinimap: true,
      topoResizeObserverUtil: new ResizeObserverUtil(),
      innerZoom: this.zoom,
      innerTranslate: this.translate,
    };
  },
  watch: {
    data: {
      handler() {
        this.refresh();
      },
    },
    zoom: {
      handler(val) {
        this.innerZoom = val;
      },
    },
    translate: {
      handler(val) {
        this.innerTranslate = val;
      },
    },
  },
  mounted() {
    this.hideMinimap();
    this.initG6();
    this.topoResizeObserverUtil.addResizeListener({
      dom: this.$refs.rootDom,
      handler: this.changeSize,
    });
  },
  beforeDestroy() {
    this.G6UtilIns.cleanUp();
    this.topoResizeObserverUtil.removeResizeListener();
  },
  methods: {
    initG6() {
      const { topoDom: container, minimapDom: minimapContainer } = this.$refs;
      const width = container.scrollWidth;
      const height = container.scrollHeight || 500;
      let { labelColor, backgroundSet } = this;
      const config = {
        container,
        minimapContainer,
        width,
        height,
        ...this.initParams,
      };

      if (this.$$theme === 'dark' && labelColor === '#000000') {
        labelColor = '#ffffff';
      }
      if (this.$$theme === 'light' && labelColor === '#ffffff') {
        labelColor = '#000000';
      }

      const registOptions = { labelColor };

      this.G6UtilIns.regist(registOptions);
      this.G6UtilIns.init(config);

      const graph = this.G6UtilIns.getGraph();

      this.initEvents(config);

      G6.Util.processParallelEdges(
        this.data.edges,
        60,
        TOPO_QUADRATIC,
        TOPO_EDGE
      );

      graph.data(this.data);
      graph.render();

      this.setInitialView();


      this.G6UtilIns.setBg({ backgroundSet });
    },
    initEvents(config) {
      const { maxZoom = 1 } = config;
      const event = this.$attrs.event;

      const graph = this.G6UtilIns.graph;
      const beforeLayoutHandler = () => {
        graph.off("beforelayout");
        this.$emit("beforeFirstLayout");
      };
      const afterLayoutHanlder = () => {
        graph.off("afterlayout");
        this.$emit("afterFirstLayout");
      };
      const afterRenderHanlder = () => {
        const currentZoom = graph.getZoom();

        if (currentZoom > maxZoom) {
          const center = {
            x: graph.getWidth() / 2,
            y: graph.getHeight() / 2,
          };
          graph.zoomTo(maxZoom, center);
        }

        graph.off("afterrender");
        this.$emit("afterFirstRender");
      };

      graph.on("beforelayout", beforeLayoutHandler);
      graph.on("afterlayout", afterLayoutHanlder);
      graph.on("afterrender", afterRenderHanlder);
      graph.on("viewportchange", (evt) => {
        const matrix = evt.matrix;
        this.innerZoom = matrix[0];
        this.innerTranslate = [parseInt(matrix[6]), parseInt(matrix[7])];
      });

      if (event && typeof event.nodeDblClick === "function") {
        graph.on("node:dblclick", event.nodeDblClick);
      }

      if (event && typeof event.nodeDragStart === "function") {
        graph.on("node:dragstart", event.nodeDragStart);
      }
    },
    setInitialView() {
      const graph = this.G6UtilIns.getGraph();
      const { innerZoom, innerTranslate } = this;
      const ifSetZoom = typeof innerZoom === "number";
      const ifSetTranslate = Boolean(innerTranslate);

      if (ifSetZoom || ifSetTranslate) {
        ifSetZoom && graph.zoomTo(innerZoom);

        if (ifSetTranslate) {
          const [x, y] = innerTranslate;
          graph.translate(x, y);
        }
      } else if (this.fitView) {
        graph.fitView(this.fitViewPadding);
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
    refresh() {
      this.G6UtilIns.cleanUp();
      this.initG6();
    },
  },
};
