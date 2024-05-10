import G6 from "@antv/g6";
import { getLayoutMap } from "./constant";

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
  const { nodes } = topoBox.data;
  const { layoutType } = params;
  const layoutMap = getLayoutMap({ nodes });
  const layoutConfig = layoutMap[layoutType];

  graph.updateLayout(layoutConfig);

  // 监听动画完成的事件
  const afteranimateHandler = () => {
    graph.off("afteranimate", afteranimateHandler);
    graph.fitView(20, false, true);
  };

  graph.on("afteranimate", afteranimateHandler);
};
