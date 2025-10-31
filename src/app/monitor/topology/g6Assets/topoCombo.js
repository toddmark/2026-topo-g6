import G6 from "@antv/g6";
import { formatTextColor, getDefaultColor } from "./utils";

const TopoCombo = (options, unregister) => {
  if (unregister) {
    G6.registerCombo("topo-combo", {}, "rect");
    return;
  }

  const { labelColor, ref } = options;
  console.log(`☢️ ~ TopoCombo ~ labelColor:`, labelColor)
  let lastImgSrc = "";

  const collapseIcon = (x, y, r) => {
    return [
      ["M", x - r, y],
      ["a", r, r, 0, 1, 0, r * 2, 0],
      ["a", r, r, 0, 1, 0, -r * 2, 0],
      ["M", x - r + 4, y],
      ["L", x - r + 2 * r - 4, y],
    ];
  };
  const expandIcon = (x, y, r) => {
    return [
      ["M", x - r, y],
      ["a", r, r, 0, 1, 0, r * 2, 0],
      ["a", r, r, 0, 1, 0, -r * 2, 0],
      ["M", x - r + 4, y],
      ["L", x - r + 2 * r - 4, y],
      ["M", x - r + r, y - r + 4],
      ["L", x, y + r - 4],
    ];
  };

  G6.registerCombo(
    "topo-combo",
    {
      drawShape(cfg, group) {
        const self = this;
        // 获取配置中的 Combo 内边距
        cfg.padding = cfg.padding || [50, 20, 20, 20];
        // 获取样式配置，style.width 与 style.height 对应 rect Combo 位置说明图中的 width 与 height
        const style = self.getShapeStyle(cfg);
        // console.log("🚀 ~ drawShape ~ style:", style)

        // 绘制一个矩形作为 keyShape，与 'rect' Combo 的 keyShape 一致
        const rect = group.addShape("rect", {
          attrs: {
            ...style,
            x: Math.round(-style.height / 2 - cfg.padding[0]),
            y: Math.round(-style.width / 2 - cfg.padding[3]),
            width: style.width,
            height: style.height,
            radius: 4,
          },
          draggable: true,
          name: "combo-keyShape", // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
        });

        if (!cfg.config.isLock) {
          const marker = group.addShape("marker", {
            attrs: {
              ...style,
              fill: "#fff",
              opacity: 1,
              x: style.width / 2 + 10,
              y: 0,
              r: 10,
              symbol: cfg.collapsed ? expandIcon : collapseIcon,
            },
            draggable: true,
            // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
            name: "combo-marker-shape",
          });
        }

        return rect;
      },

      setState(name, value, combo) {
        const { style, config } = combo.getModel();
        const group = combo.getContainer();
        const keyshape = group.find(
          (ele) => ele.get("name") === "combo-keyShape"
        );
        let lineWidth = 1;
        keyshape.attr("lineWidth", value ? lineWidth + 3 : lineWidth);

        this.reactSelectedStyleWhenCollapsed({combo, name, value});
      },

      afterDraw(cfg, group) {
        this.updateLabelText(cfg, group);
      },

      afterUpdate(cfg, combo) {
        // Find the marker shape in the graphics group of the Combo
        const style = this.getShapeStyle(cfg);
        const group = combo.get("group");
        const rightHandle = group.find(
          (ele) => ele.get("name") === "combo-marker-shape"
        );
        if (rightHandle) {
          rightHandle.attr({ stroke: style.fill });
        }

        this.updateLabelText(cfg, group);

        // 处理编辑态更新折叠状态下的 icon img，width，height 更新逻辑
        this.customUpdateCollapsedIcon(cfg, group, combo);
      },

      updateLabelText(cfg, group) {
        const style = this.getShapeStyle(cfg);
        let { showLabel, config, collapsed } = cfg;
        // console.log("🚀 ~ updateLabelText ~ collapsed:", collapsed)
        const { labelDir, labelPos, fontSize } = config;
        const labelText = group.find((ele) => ele.get("name") === "text-shape");
        let x = 0;
        let y = 0;

        const fontSizeGap = (fontSize / 12) * 18;

        if (labelText) {
          const { height: textHeight, width: textWidth } = labelText.getBBox();
          if (labelPos === "inner") {
            switch (labelDir) {
              case "left-top":
                x = -style.width / 2 + textWidth / 2;
                y = -style.height / 2;
                break;
              case "left-mid":
                x = -style.width / 2 + textWidth / 2;
                y = 0;
                break;
              case "left-bottom":
                x = -style.width / 2 + textWidth / 2;
                y = style.height / 2 - fontSizeGap;
                break;
              case "mid-top":
                x = 0;
                y = -style.height / 2;
                break;
              case "mid":
                x = 0;
                y = 0;
                break;
              case "mid-bottom":
                x = 0;
                y = style.height / 2 - fontSizeGap;
                break;
              case "right-top":
                x = style.width / 2 - textWidth / 2;
                y = -style.height / 2;
                break;
              case "right-mid":
                x = style.width / 2 - textWidth / 2;
                y = 0;
                break;
              case "right-bottom":
                x = style.width / 2 - textWidth / 2;
                y = style.height / 2 - fontSizeGap;
                break;
            }
          }
          if (labelPos === "outer") {
            switch (labelDir) {
              case "left-top":
                x = -style.width / 2 - textWidth / 2;
                y = -style.height / 2 - fontSizeGap;
                break;
              case "left-mid":
                x = -style.width / 2 - textWidth / 2;
                y = 0;
                break;
              case "left-bottom":
                x = -style.width / 2 - textWidth / 2;
                y = style.height / 2;
                break;
              case "mid-top":
                x = 0;
                y = -style.height / 2 - fontSizeGap;
                break;
              case "mid-bottom":
                x = 0;
                y = style.height / 2 + fontSizeGap;
                break;
              case "right-top":
                x = style.width / 2 + textWidth / 2;
                y = -style.height / 2 - fontSizeGap;
                break;
              case "right-mid":
                x = style.width / 2 + textWidth / 2 + 20; // 20 小圆半径
                y = 0;
                break;
              case "right-bottom":
                x = style.width / 2 + textWidth / 2;
                y = style.height / 2;
                break;
            }
          }

          if (labelPos === "inner" && collapsed) {
            // showLabel = false;
          }

          if (collapsed) {
            let { img, width, height } = cfg.collapsedSubstituteIcon;
            x = 0;
            y = Math.round(width / 2);
          }

          labelText.attr({
            opacity: showLabel ? 1 : 0,
            fill: getDefaultColor({color: cfg.labelCfg?.style?.fill}),
            x: Math.round(x),
            y: Math.round(y),
            fontSize: Math.round(fontSize),
            fontFamily: "monospace", //  解决残影
          });
        }
      },

      customUpdateCollapsedIcon(cfg, group, combo) {
        const collapsedIcon = group.find(
          (ele) => ele.get("name") === "combo-collapsed-substitute-icon"
        );

        const { collapsed, config } = cfg;
        let { img, width, height } = cfg.collapsedSubstituteIcon;

        if (collapsedIcon) {
          if (collapsed) {
            // console.log("🚀 ~ customUpdateCollapsedIcon ~ collapsedIcon:", collapsedIcon)
            //如果显示折叠图片，那么需要重新计算 collapsedIcon 位置
            // const { width, height } = collapsedIcon.getBBox();
            collapsedIcon.attr({
              x: -width / 2,
              y: 35 - height,
            });
          }

          collapsedIcon.attr({
            width,
            height,
          });

          if (lastImgSrc !== img) {
            collapsedIcon.attr({
              img,
            });
            lastImgSrc = img;
          }
        }

        // if (labelPos === 'inner' && collapsed) {
        //   showLabel = false;
        // }
        //render + - symbol
        const style = this.getShapeStyle(cfg);
        const marker = group.find(
          (ele) => ele.get("name") === "combo-marker-shape"
        );
        // Update the marker shape
        if (marker) {
          marker.attr({
            x: cfg.collapsed ? width / 2 + 10 : style.width / 2 + 10,
            y: 0,
            // The property 'collapsed' in the combo data represents the collapsing state of the Combo
            // Update the symbol according to 'collapsed'
            symbol: cfg.collapsed ? expandIcon : collapseIcon,
          });
        }
      },

      reactSelectedStyleWhenCollapsed({combo, name, value}) {
        const cfg = combo.getModel();
        const group = combo.getContainer();
        let { img, width, height } = cfg.collapsedSubstituteIcon;
        const selectedRect = group.findAll(
          (ele) => ele.get("name") === "combo-selected-rect"
        )[0];
        if (name === "selected" && cfg.collapsed) {
          if (value && !selectedRect) {
            group.addShape("rect", {
              attrs: {
                x: -width / 2,
                y: 35 - height,
                width: width,
                height: height,
                fill: "rgba(0,179,254,0.6)",
                lineWidth: 2,
                radius: 3,
                stroke: "#00B5FF",
              },
              capture: false,
              name: "combo-selected-rect",
              draggable: true,
            });
          } else {
            if (selectedRect) {
              group.removeChild(selectedRect);
            }
          }
        }
      }
    },
    "rect"
  );
};

export default TopoCombo;
