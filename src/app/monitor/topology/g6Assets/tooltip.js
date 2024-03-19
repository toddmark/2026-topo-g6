import G6 from '@antv/g6';
import { isActiveTooltip } from './utils';

const tooltip = () => {
  return new G6.Tooltip({
    offsetX: 10,
    offsetY: 10,
    // the types of items that allow the tooltip show up
    // 允许出现 tooltip 的 item 类型
    shouldBegin: (evt) => {
      // !决定tooltip 是否出现，这里是先决条件(同步)，后续逻辑在 \mainTopo\mixins\topoEvent.js @getTipInfo(异步)
      const model = evt.item.getModel();

      const toolPanel = document.getElementById('topo-header-tools-panel');
      const isEdit = toolPanel.getAttribute('data-isedit');
      if (isEdit === 'true' || model.config?.hasDeleted) {
        return false;
      }

      // 示意图元不响应
      if(!model?.resourceId) {
        return false;
      }

      if (isActiveTooltip(evt.target.cfg.name) && model.resourceId) {
        // let isShowArr = model.config?.tipInfo?.filter(item => item.checked) || [];
        // console.log("🚀 ~ tooltip ~ isShowArr:", model.config, isShowArr)
        // if (isShowArr.length > 0) {
        //   return true;
        // } else {
        //   return false;
        // }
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

        try {
          config.tipInfo.forEach(item => {
            if (item.checked) {
              liHtml += renderLiItem(item);
            }
          })
        } catch (error) {

        }
      }

      const tooltipDom = document.getElementsByClassName('g6-component-tooltip')[0];
      if (tooltipDom.innerHTML.length) {
        return tooltipDom.innerHTML;
      }
      return ` <ul> ${liHtml} </ul>`;
    },
  });

}


export default tooltip;
