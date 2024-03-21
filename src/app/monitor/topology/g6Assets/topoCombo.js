import G6 from "@antv/g6";

const TopoCombo = (options) => {
  const { toolRef, labelColor } = options;
  let lastImgSrc = "";

  const collapseIcon = (x, y, r) => {
    return [
      ['M', x - r, y],
      ['a', r, r, 0, 1, 0, r * 2, 0],
      ['a', r, r, 0, 1, 0, -r * 2, 0],
      ['M', x - r + 4, y],
      ['L', x - r + 2 * r - 4, y],
    ];
  };
  const expandIcon = (x, y, r) => {
    return [
      ['M', x - r, y],
      ['a', r, r, 0, 1, 0, r * 2, 0],
      ['a', r, r, 0, 1, 0, -r * 2, 0],
      ['M', x - r + 4, y],
      ['L', x - r + 2 * r - 4, y],
      ['M', x - r + r, y - r + 4],
      ['L', x, y + r - 4],
    ];
  };

  G6.registerCombo(
    'topo-combo', {
    drawShape(cfg, group) {
      const self = this;
      // 获取配置中的 Combo 内边距
      cfg.padding = cfg.padding || [50, 20, 20, 20];
      // 获取样式配置，style.width 与 style.height 对应 rect Combo 位置说明图中的 width 与 height
      const style = self.getShapeStyle(cfg);
      // console.log("🚀 ~ drawShape ~ style:", style)

      // 绘制一个矩形作为 keyShape，与 'rect' Combo 的 keyShape 一致
      const rect = group.addShape('rect', {
        attrs: {
          ...style,
          x: -style.height / 2 - cfg.padding[0],
          y: -style.width / 2 - cfg.padding[3],
          width: style.width,
          height: style.height,
        },
        draggable: true,
        name: 'combo-keyShape', // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
      });

      if (!cfg.config.isLock) {
        const marker = group.addShape('marker', {
          attrs: {
            ...style,
            fill: '#fff',
            opacity: 1,
            x: style.width / 2 + 10,
            y: 0,
            r: 10,
            symbol: cfg.collapsed ? expandIcon : collapseIcon,
          },
          draggable: true,
          // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
          name: 'combo-marker-shape',
        });
      }
      return rect;
    },

    afterDraw(cfg, group) {
      this.updateLabelText(cfg, group);
    },

    afterUpdate(cfg, combo) {
      // Find the marker shape in the graphics group of the Combo
      const style = this.getShapeStyle(cfg);
      const group = combo.get('group');

      // const editTextStyle = {
      //   x: style.width / 2 + 4,
      //   y: 0
      // }
      // 在该 Combo 的图形分组根据 name 找到编辑按钮
      // const editText = group.find((ele) => ele.get('name') === 'edit-text-shape');
      // // Update the position of the right circle
      // if (cfg.collapsed || !toolRef.isEdit) {
      //   group.removeChild(editText);
      // } else {
      //   if (!editText) {
      //     group.addShape('text', {
      //       attrs: {
      //         text: '编辑',
      //         // x: cfg.style.width / 2 + cfg.padding[1],
      //         // y: (cfg.padding[2] - cfg.padding[0]) / 2,
      //         x: editTextStyle.x,
      //         y: editTextStyle.y,
      //         fontSize: 12,
      //         fill: '#1e6bc5',
      //         cursor: "pointer",
      //       },
      //       // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
      //       name: 'edit-text-shape',
      //     });
      //   } else {
      //     editText.attr({
      //       x: editTextStyle.x,
      //       y: editTextStyle.y,
      //     });
      //   }
      // }

      this.updateLabelText(cfg, group);

      // 处理编辑态更新折叠状态下的 icon img，width，height 更新逻辑
      this.customUpdateCollapsedIcon(cfg, group);

    },

    updateLabelText(cfg, group) {
      const style = this.getShapeStyle(cfg);
      let { showLabel, config, collapsed, } = cfg;
      // console.log("🚀 ~ updateLabelText ~ collapsed:", collapsed)
      const { labelDir, labelPos } = config;
      const labelText = group.find((ele) => ele.get('name') === 'text-shape');
      const { height: textHeight, width: textWidth } = labelText.getBBox();
      let x = 0;
      let y = 0;
      const fontSize = 18;

      if (labelText) {
        if (labelPos === 'inner') {
          switch (labelDir) {
            case "left-top":
              x = -style.width / 2 + textWidth / 2;
              y = -style.height / 2;
              break;
            case "left-mid":
              x = -style.width / 2 + textWidth / 2;
              if (collapsed) {
                x = style.width / 2 - textWidth / 2 - 200;
              }
              y = 0;
              break;
            case "left-bottom":
              x = -style.width / 2 + textWidth / 2;
              y = style.height / 2 - fontSize;
              break;
            case "mid-top":
              x = 0;
              y = -style.height / 2;
              break;
            case "mid":
              x = 0;
              y = 0;
              if (collapsed) {
                y = style.height / 2 - fontSize;
              }
              break;
            case "mid-bottom":
              x = 0;
              y = style.height / 2 - fontSize;
              break;
            case "right-top":
              x = style.width / 2 - textWidth / 2;
              y = -style.height / 2;
              break;
            case "right-mid":
              x = style.width / 2 - textWidth / 2;
              y = 0;
              if (collapsed) {
                x = style.width / 2 - textWidth / 2 + 100;
              }
              break;
            case "right-bottom":
              x = style.width / 2 - textWidth / 2;
              y = style.height / 2 - fontSize;
              break;
          }
        }
        if (labelPos === 'outer') {
          switch (labelDir) {
            case "left-top":
              x = -style.width / 2 - textWidth / 2;
              y = -style.height / 2 - fontSize;
              break;
            case "left-mid":
              x = -style.width / 2 - textWidth / 2;
              y = 0;
              if (collapsed) {
                x += 50;
              }
              break;
            case "left-bottom":
              x = -style.width / 2 - textWidth / 2;
              y = style.height / 2;
              break;
            case "mid-top":
              x = 0;
              y = -style.height / 2 - fontSize;
              break;
            case "mid-bottom":
              x = 0;
              y = style.height / 2;
              break;
            case "right-top":
              x = style.width / 2 + textWidth / 2;
              y = -style.height / 2 - fontSize;
              break;
            case "right-mid":
              x = style.width / 2 + textWidth / 2 + 20; // 20 小圆半径
              y = 0;
              if (collapsed) {
                x = style.width / 2 - textWidth / 2 + 100;
              }
              break;
            case "right-bottom":
              x = style.width / 2 + textWidth / 2;
              y = style.height / 2;
              break;
          }
        }

        if (labelPos === 'inner' && collapsed) {
          showLabel = false;
        }

        console.log('xxxyyy',x,y);
        labelText.attr({
          'opacity': showLabel ? 1 : 0,
          // visiable: showLabel,
          fill: cfg.labelCfg.style.fill,
          x: Math.round(x),
          y: Math.round(y),
          fontSize: 32,
        });
      }
    },

    customUpdateCollapsedIcon(cfg, group) {
      const collapsedIcon = group.find((ele) => ele.get('name') === 'combo-collapsed-substitute-icon');
      const { collapsed } = cfg;
      let { img, width, height } = cfg.collapsedSubstituteIcon;

      if (collapsedIcon) {
        if (collapsed) {
          // console.log("🚀 ~ customUpdateCollapsedIcon ~ collapsedIcon:", collapsedIcon)
          //如果显示折叠图片，那么需要重新计算 collapsedIcon 位置
          // const { width, height } = collapsedIcon.getBBox();
          collapsedIcon.attr({
            x: -width / 2,
            y: 35 - height,
          })
        }

        collapsedIcon.attr({
          width,
          height,
        })

        if (lastImgSrc !== img) {
          collapsedIcon.attr({
            img
          })
          lastImgSrc = img;
        }
      }

      //render + - symbol
      const style = this.getShapeStyle(cfg);
      const marker = group.find((ele) => ele.get('name') === 'combo-marker-shape');
      // Update the marker shape
      if (marker) {
        marker.attr({
          x: cfg.collapsed ? (width / 2 + 10) : (style.width / 2 + 10),
          y: 0,
          // The property 'collapsed' in the combo data represents the collapsing state of the Combo
          // Update the symbol according to 'collapsed'
          symbol: cfg.collapsed ? expandIcon : collapseIcon,
        });
      }
    },

  }, "rect")
}

export default TopoCombo;
