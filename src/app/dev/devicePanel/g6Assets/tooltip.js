import G6 from '@antv/g6';

const tooltip = () => {
  return new G6.Tooltip({
    offsetX: 10,
    offsetY: 10,
    // the types of items that allow the tooltip show up
    // 允许出现 tooltip 的 item 类型
    shouldBegin: (evt) => {
      const toolPanel = document.getElementById('topo-header-tools-panel');
      const isEdit = toolPanel.getAttribute('data-isedit');
      if (isEdit === 'true') {
        return false;
      }
      const model = evt.item.getModel();
      if (evt.target.cfg.name === 'node-image-shape' && model.resourceId) {
        if (model.config.tipInfo.length) {
          return true;
        }
      }
      return false;
    },
    itemTypes: ['node', 'edge'],
    // custom the tooltip's content
    // 自定义 tooltip 内容
    getContent: (e) => {
      const { config } = e.item.getModel();

      if (!config) {
        return '';
      }
      let resourcePanel = {};
      if (config.tipInfo) {
        try {
          config.tipInfo.forEach(item => {
            const itemPanel = JSON.parse(item);
            resourcePanel[itemPanel.name] = itemPanel.label;
          })
        } catch (error) {

        }
      }

      const renderLiItem = (name) => {
        return `<li class="tip-item" data-attr="${name}">
          <span class="label">${resourcePanel[name]}：</span><span class="value">
            <i class="el-icon-loading"></i>
          </span>
        </li>`;
      }

      let liHtml = '';
      if (resourcePanel['resource.label']) {
        liHtml += renderLiItem('resource.label');
      }
      if (resourcePanel['resource.ip']) {
        liHtml += renderLiItem('resource.ip');
      }
      if (resourcePanel['resource.metaClass']) {
        liHtml += renderLiItem('resource.metaClass');
      }
      if (resourcePanel['resource.model']) {
        liHtml += renderLiItem('resource.model');
      }
      if (resourcePanel['switch_devperf.cpuUsage']) {
        liHtml += renderLiItem('switch_devperf.cpuUsage');
      }
      if (resourcePanel['switch_devperf.memUsage']) {
        liHtml += renderLiItem('switch_devperf.memUsage');
      }
      if (resourcePanel['resource.workingState']) {
        liHtml += renderLiItem('resource.workingState');
      }
      if (resourcePanel['system.upTime']) {
        liHtml += renderLiItem('system.upTime');
      }

      // 当mouseenter 触发后，会从服务端获取数据写入tooltip，由于tooltip会继续触发，所以需要判断data-server是否已被写入标记
      const tooltipDom = document.getElementsByClassName('g6-component-tooltip')[0];
      if (tooltipDom.innerHTML.length) {
        return tooltipDom.innerHTML;
      }
      return ` <ul> ${liHtml} </ul>`;
    },
  });

}


export default tooltip;
