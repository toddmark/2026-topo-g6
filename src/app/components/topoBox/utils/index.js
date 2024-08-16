import { TOPO_NODE } from "./constant";

// 拓扑截图
export const snapshot = ({ topoBox }) => {
  const { topo } = topoBox.$refs;
  const { graph } = topo.G6UtilIns;
  const { topoDom } = topo.$refs;
  const { downloadImageName } = topoBox;
  const backgroundColor = window.getComputedStyle(topoDom).backgroundColor;
  const currentZoom = graph.getZoom();

  topoBox.changeLoading({ loading: true, text: "拓扑图导出中..." });

  graph.zoomTo(1);
  graph.downloadFullImage(downloadImageName, "image/png", {
    backgroundColor,
    padding: [15, 15, 15, 15],
  });
  graph.zoomTo(currentZoom);

  topoBox.changeLoading({ loading: false });
};

// 排列方式
export const changeArrangementMode = ({ topoBox, params }) => {
  const { topo } = topoBox.$refs;
  const { graph } = topo.G6UtilIns;
  const { layoutMap } = topoBox;
  const { layoutType } = params;
  const layoutConfig = layoutMap[layoutType];

  graph.updateLayout(layoutConfig);

  // 监听动画完成的事件
  const afteranimateHandler = () => {
    graph.off("afteranimate", afteranimateHandler);
    graph.fitView(20, false, true);
  };

  graph.on("afteranimate", afteranimateHandler);
};

export const executeAnimation = (params = {}) => {
  const { node, graph, focus = false } = params;

  // graph.stopAnimate();
  let targetImg = node.get("group").findAll(() => true);
  const { type } = node.getModel();
  // normal style
  if (type === TOPO_NODE) {
    const hideItems = [];
    targetImg.forEach((item) => {
      const { width, height, r, x, y, fontSize } = item.attrs;
      const name = item.get("name");

      // 不响应动画
      if (
        [
          "alarm-marker-shape",
          "alarm-text-shape",
          "performance-circle-shape",
          "breath-circle-shape",
          "rm-device-node-image-shape",
        ].includes(name)
      ) {
        item.hide();
        hideItems.push(item);
        return;
      }

      if (name.includes("node-text-shape")) {
        item.animate(
          (ratio) => {
            const diff = ratio <= 0.5 ? ratio * 100 : (1 - ratio) * 100;
            return {
              x: x - diff / 10,
              y: y + diff / 2,
              fontSize: fontSize + diff / 8,
            };
          },
          {
            duration: 2000,
            easing: "easeCubic",
          }
        );
      } else {
        const sizeRatio = width / height;
        item.animate(
          (ratio) => {
            const diff = ratio <= 0.5 ? ratio * 100 : (1 - ratio) * 100;
            return {
              x: x - diff / 2,
              y: y - diff / 2,
              width: width + diff,
              height: height + diff / sizeRatio,
            };
          },
          {
            duration: 2000,
            easing: "easeCubic",
            callback: () => {
              hideItems.forEach((item) => {
                item.show();
              });
            },
          }
        );
      }
    });
  }

  if (focus) {
    graph.focusItem(node, true, {
      easing: "easeCubic",
      duration: 400,
    });
  }
};

export const getZoom = ({ graph }) => {
  return graph.getZoom();
};

export const getTranslate = ({ graph }) => {
  // 获取位移矩阵
  const matrix = graph.get("group").getMatrix();
  // 从矩阵中提取平移和缩放信息
  const translateX = matrix[6];
  const translateY = matrix[7];
  const translate = [translateX, translateY];

  return translate;
};
