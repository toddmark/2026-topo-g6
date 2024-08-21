import G6 from "@antv/g6";
const tooltip = () => {

  return new G6.Tooltip({
    offsetX: 10,
    offsetY: 10,
    itemTypes: ["node"],
    shouldBegin: (evt) => {
      const model = evt.item.getModel();
      const { resourceInfo, stormAlarmInfo } = model;
      if (model.server) {
        return false;
      }
      if (!stormAlarmInfo) {
        return false;
      }
      return true;
    },
    getContent: (e) => {
      const model = e.item.getModel();
      const { resourceInfo, stormAlarmInfo } = model;
      if (model.server) {
        return "<span></span>";
      }
      if (!stormAlarmInfo) {
        return "<span></span>";
      }

      const originAlarmInfo = stormAlarmInfo.originItem;
      const { cpu,
        inPkt, inPktException,
        inDiscard, inDiscardException,
        outDiscard, outDiscardException,
        outPkt, outPktException } = originAlarmInfo;

      let liHtml = "";
      const renderLiItem = (item) => {
        let label = item.label;
        switch (item.label) {
          case "label":
          case "ip":
            label = resourceInfo[item.label];
            break;

          case "connector":
            if (originAlarmInfo.connector) {
              label = `<span class="green-value">连接</span>`;
            } else {
              label = `<span class="red-value">断开</span>`;
            }
            break;

          case "cpu":
            if (!cpu) {
              label = "--"
            } else {
              label = `<div style="width: 160px;position: absolute; right: 80px; top: -42px;"
                  class="el-progress el-progress--line is-success el-progress--text-inside"
                >
                <div class="el-progress-bar">
                  <div class="el-progress-bar__outer" style="height: 16px; background-color: rgb(235, 238, 245);">
                    <div class="el-progress-bar__inner"
                      style="width: ${!isNaN(cpu) ? cpu + '%' : cpu};max-width: 100%;"
                    >
                      <div class="el-progress-bar__innerText">
                        ${!isNaN(cpu) ? cpu + '%' : cpu}
                      </div>
                    </div>
                  </div>
                </div>
              </div>`;
            }
            break;

          case "inPkt":
          case "outPkt":
          case "inDiscard":
          case "outDiscard":
          case "vlan":
            if (originAlarmInfo[item.label + "Enable"]) {
              label = `<span class="green-value">${originAlarmInfo[item.label]}pps</span>`;
            } else if (originAlarmInfo[item.label + "Enable"] === false) {
              label = `<span class="red-value">${originAlarmInfo[item.label]}pps</span>`;
            } else {
              label = `<span>${originAlarmInfo[item.label]}</span>`;
            }
            break;

          case "port":
            label = item.value;
            break;
        }

        return `<li class="tip-item" data-attr="${item.name}">
                  <span class="label">${item.name}：</span><span class="value">${label} </span>
                </li>`;
      };
      const tipsConfig = [
        {
          name: "资源名称",
          label: "label",
        },
        {
          name: "管理IP",
          label: "ip",
        },
        {
          name: "连接状态",
          label: "connector",
        },
        {
          name: "CPU使用率",
          label: "cpu",
        },
        {
          name: "进广播包",
          label: "inPkt",
        },
        {
          name: "出广播包",
          label: "outPkt",
        },
        {
          name: "进丢包数",
          label: "inDiscard",
        },
        {
          name: "出丢包数",
          label: "outDiscard",
        },
        {
          name: "VLAN",
          label: "vlan",
        },
      ];

      const portRender = [];
      if (stormAlarmInfo.portList.length > 0) {
        stormAlarmInfo.portList.forEach(item => {
          portRender.push({ name: "端口", label: 'port', value: item });
        })
      }
      const vlanItem = tipsConfig.pop();
      let arrayRes = [...tipsConfig, ...portRender, vlanItem];
      arrayRes.forEach((item) => {
        liHtml += renderLiItem(item);
      });
      return ` <ul> ${liHtml} </ul>`;
    },
  });
}

export {
  tooltip,
}
