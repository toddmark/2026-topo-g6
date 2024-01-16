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
      if (['node-image-shape', 'edge-shape',
        'text-shape', 'card-node-rect-shape', 'delete-node-image-shape'].includes(evt.target.cfg.name) && model.resourceId) {
        let isShowArr = model.config?.tipInfo?.filter(item => item.checked) || [];
        if (isShowArr.length > 0) {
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

      let liHtml = '';

      if (config.tipInfo) {
        const renderLiItem = (item) => {
          return `<li class="tip-item" data-attr="${item.name}">
          <span class="label">${item.label}：</span><span class="value">
            <i class="el-icon-loading tooltip-loading"></i>
          </span>
        </li>`;
        }

        try {
          config.tipInfo.forEach(item => {
            if (item.checked) {
              liHtml += renderLiItem(item);
            }
          })
        } catch (error) {

        }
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
