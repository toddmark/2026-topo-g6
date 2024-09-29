import G6 from '@antv/g6';


const tooltip = (config, lldpViewVue) => {
  const { $$hiteConfig } = config;

  return new G6.Tooltip({
    offsetX: 10,
    offsetY: 10,
    container: lldpViewVue.$refs?.llpdTopoTooltip,
    className: 'llpd-g6-tooltip',
    // the types of items that allow the tooltip show up
    // 允许出现 tooltip 的 item 类型
    shouldBegin: (evt) => {
      // !决定tooltip 是否出现，这里是先决条件(同步)，后续逻辑在 \mainTopo\mixins\topoEvent.js @getTipInfo(异步)
      const model = evt.item.getModel();
      const toolPanel = document.getElementById('lldp-topo-header-tools-panel');
      // const isEdit = toolPanel.getAttribute('data-isedit');
      const type = evt.item.getType();

      if (type === 'node' && $$hiteConfig.topo.config.node.tooltip !== undefined) {
        return $$hiteConfig.topo.config.node.tooltip;
      }

      if (type === 'edge' && $$hiteConfig.topo.config.edge.tooltip !== undefined) {
        return $$hiteConfig.topo.config.edge.tooltip;
      }

      // if (isEdit === 'true' || model.config?.hasDeleted) {
      //   return false;
      // }

      // 示意图元不响应
      if (!model?.resourceId) {
        return false;
      }
      return true;
    },
    itemTypes: ['node', 'edge'],
    // custom the tooltip's content
    // 自定义 tooltip 内容
    getContent: (e) => {

      const { config } = e.item.getModel();

      if (!config) {
        return '<ul></ul>';
      }

      let liHtml = '';

      if (config.tipInfo) {
        const renderLiItem = (item) => {
          return `<li class="tip-item" data-attr="${item.name}">
          <span class="label">${item.label}：</span><span class="value">
            <i class="el-icon-loading tooltip-loading"></i>
          </span>
        </li>`;
        }

        config.tipInfo.forEach(item => {
          if (item.checked) {
            liHtml += renderLiItem(item);
          }
        })

      }

      const tooltipDom = document.getElementsByClassName('llpd-g6-tooltip')[0];
      if (tooltipDom.innerHTML.length) {
        return tooltipDom.innerHTML;
      }
      return ` <ul> ${liHtml} </ul>`;
    },
  });

}


export default tooltip;
