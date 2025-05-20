<template>
  <div class="container trap-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
            <template #headers>
              <hite-button @click="openSetting">参数</hite-button>
            </template>
        </hite-main-table>
      </div>
    </div>

    <monitor-params-dialog
      v-if="setting.visible"
      :visible="setting.visible"
      @close="closeSetting"
    />
  </div>
</template>

<script>
import MonitorParamsDialog from "@/app/components/ip/monitor/paramsDialog/index.vue";
import { getMonitorParamsDialogCfg } from "@/app/components/ip/monitor/paramsDialog/utils/config";
import ipRuleService from "@/api/monitor/ipRuleService.js";
import { getArray } from "@/utils/index";

export default {
  name: "trap",
  components: { MonitorParamsDialog },
  computed: {},
  data() {
    return {
      tableConfig: {
        selectMode: "none",
        columns: [
          { name: "ip", label: "IP地址",  width: 150, type:"IP", widthFixed: true },
          { name: "sources", label: "来源", width: 200},
          { name: "lastState", label: "状态", type: "enum", options:[{value:"ON", label: "连接"},{value:"OFF", label: "断开"},{value:"UK", label: "未知"}], width: 100 },
          { name: "enabled", label: "启用", type: "enum", options:[{value:true, label: "是"},{value:false, label: "否"}], width: 100, },
          { name: "lastType", label: "检测方法", type: "enum", options:[{value:"PING", label: "Ping"},{value:"SCAN_PORT", label: "端口扫描"},{value:"FROM", label: "多IP设备"}], width: 100, },
          { name: "lastParam", label: "检测参数", width: 200 },
          { "name": "updatedTime", "label": "更新时间", "type": "Date", width: 200, widthFixed: true  }
        ],
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      setting: getMonitorParamsDialogCfg(),
    };
  },
  created() { },
  methods: {
    loadPage(config) {
      ipRuleService.page(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows.map(item => {
            const sources = getArray(item.sources);

            if (sources.length === 0) {
              item.sources = "";
            } else {
              let sourceCN = ""
              sources.forEach(source => {
                if(source && source.toUpperCase() === 'IP') {
                  sourceCN += '，IP管理'
                } else if(source && source.toUpperCase() === 'RESOURCE') {
                  sourceCN += '，资源管理'
                }
              })
              item.sources = sourceCN.slice(1)
            }

            return item;
          });
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message)
        }
      });
    },
    openSetting(){
      this.setting.visible = true;
    },
    closeSetting(){
      this.setting = getMonitorParamsDialogCfg();
    },
  },
};
</script>

