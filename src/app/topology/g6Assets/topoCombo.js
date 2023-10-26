import G6 from "@antv/g6";

const TopoCombo = (options) => {
  const { toolRef, labelColor } = options;

  G6.registerCombo(
    'topo-combo', {
    drawShape(cfg, group) {
      const self = this;
      // 获取配置中的 Combo 内边距
      cfg.padding = cfg.padding || [50, 20, 20, 20];
      // 获取样式配置，style.width 与 style.height 对应 rect Combo 位置说明图中的 width 与 height
      const style = self.getShapeStyle(cfg);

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

      return rect;
    },

    afterDraw(cfg, group) {
      this.updateLabelText(cfg, group);
    },

    afterUpdate(cfg, combo) {
      // Find the marker shape in the graphics group of the Combo
      const style = this.getShapeStyle(cfg);
      const group = combo.get('group');
      const editTextStyle = {
        x: style.width / 2 + 4,
        y: 0
      }
      // 在该 Combo 的图形分组根据 name 找到右侧圆图形
      const editText = group.find((ele) => ele.get('name') === 'edit-text-shape');
      // Update the position of the right circle
      if (cfg.collapsed || !toolRef.isEdit) {
        group.removeChild(editText);
      } else {
        if (!editText) {
          group.addShape('text', {
            attrs: {
              text: '编辑',
              // x: cfg.style.width / 2 + cfg.padding[1],
              // y: (cfg.padding[2] - cfg.padding[0]) / 2,
              x: editTextStyle.x,
              y: editTextStyle.y,
              fontSize: 12,
              fill: '#eee',
            },
            // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
            name: 'edit-text-shape',
          });
        } else {
          editText.attr({
            x: editTextStyle.x,
            y: editTextStyle.y,
          });
        }
      }

      this.updateLabelText(cfg, group);

    },

    updateLabelText(cfg, group) {
      const { showLabel } = cfg;
      const labelText = group.find((ele) => ele.get('name') === 'text-shape');
      labelText.attr({
        'opacity': showLabel ? 1 : 0,
        fill: labelColor
      });
    },

  }, "rect")
}

export default TopoCombo;
