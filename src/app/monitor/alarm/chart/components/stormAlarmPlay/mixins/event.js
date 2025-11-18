import { getObject } from "@/utils/index";
import TooltipUtil from "@/utils/tooltipUtil";
import { shouldInteraction } from "../utils/index";

export default {
  methods: {
    initTopoEvent(args = {}) {
      const { showAtFirstTime, showAfterFirstTime } = args;

      this.graph.on("viewportchange", (evt) => {
        let matrix = evt.matrix;
        this.topoConfig.zoom = matrix[0];
        this.topoConfig.translate = [matrix[6], matrix[7]];
      });

      this.graph.on("node:dblclick", (evt) => {
        this.nodeDblclick(evt);
      });

      this.graph.on("edge:dblclick", (evt) => {
        this.edgeDblclick(evt);
      });

      const tooltipUtil = new TooltipUtil({
        showAtFirstTime,
        showAfterFirstTime,
        wait: 100,
        options: { leading: false, trailing: true },
      });

      // 鼠标点hover事件
      this.graph.off("node:mouseenter").on("node:mouseenter", (evt) => {
        tooltipUtil.handleMouseOver(evt);
      });

      this.graph.off("node:mouseleave").on("node:mouseleave", (evt) => {
        tooltipUtil.handleMouseOut(evt);
        this.toolTipInfo.show = false;
      });

      this.graph.off("node:mousemove").on("node:mousemove", (evt) => {
        tooltipUtil.handleMouseMove(evt);
      });
    },
    async nodeDblclick(evt) {
      if (!shouldInteraction()) {
        return;
      }
      const { item } = evt;
      const model = item.getModel();
      const { config, resourceId } = model;
      const resourceInfo = getObject(model.resourceInfo);
      const resourceClass = resourceInfo.metaClass;

      // 数据库、中间件先去掉“性能详情”按钮，外加未知设备
      const ifTargetMeta = ["database", "middleware", "device"].some(
        (target) =>
          this.__isMeta(resourceClass, target) &&
          !["snmpDevice"].includes(resourceClass)
      );

      if (resourceId && !ifTargetMeta) {
        const formName = this.__getMetaForm(
          resourceClass,
          "RESOURCE",
          "performance"
        );
        const { resourceStatus, res } = await this.$isResourceDeleted({
          form: formName,
          id: resourceId,
        });

        if (resourceStatus === "exist") {
          this.openResourcePerformanceDialog(
            resourceClass,
            resourceId,
            "performance",
            {
              label: resourceInfo.label,
              ip: resourceInfo.ip,
            }
          );
        } else if (resourceStatus === "deleted") {
          this.$message.warning("该资源已删除");
        } else if (resourceStatus === "requestFailed") {
          this.$error("读取资源失败", res);
        }
      }
    },
    edgeDblclick(evt) {
      if (!shouldInteraction()) {
        return;
      }
      // evt.target = circle 删除 = path 打开编辑态
      const { item } = evt;
      const model = item.getModel();
      const { resourceId, resourceClass, label } = model;

      if (resourceId && resourceClass) {
        this.openResourcePerformanceDialog(
          resourceClass,
          resourceId,
          "performance",
          {
            label,
          }
        );
      }
    },
  },
};
