<template>
  <div class="container widget-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getWidgetList">
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="面板配置" :visible.sync="dialogPreviewVisible" width="1000px">
      <div class="dialog-wrapper">
        <resource v-if="chartName === 'resource'" ref="resource" :previewId="previewId"></resource>
        <device_status v-if="chartName === 'device_status'" ref="device_status" :previewId="previewId"></device_status>
        <performance v-if="chartName === 'performance'" ref="performance" :previewId="previewId"></performance>
        <concerned_indicators v-if="chartName === 'concerned_indicators'" ref="concerned_indicators" :previewId="previewId"></concerned_indicators>
        <alarm v-if="chartName === 'alarm'" ref="alarm" :previewId="previewId"></alarm>
        <memory v-if="chartName === 'memory'" ref="memory" :previewId="previewId"></memory>
        <basic_info v-if="chartName === 'basic_info'" ref="basic_info" :previewId="previewId"></basic_info>
        <host_hardware v-if="chartName === 'host_hardware'" ref="host_hardware" :previewId="previewId"></host_hardware>
        <network_hardware v-if="chartName === 'network_hardware'" ref="network_hardware" :previewId="previewId"></network_hardware>
        <vlan v-if="chartName === 'vlan'" ref="vlan" :previewId="previewId"></vlan>
        <latest_sampling v-if="chartName === 'latest_sampling'" ref="latest_sampling" :previewId="previewId"></latest_sampling>
        <port_table v-if="chartName === 'port_table'" ref="port_table" :previewId="previewId"></port_table>
        <topN v-if="chartName === 'topN'" ref="topN" :previewId="previewId"></topN>
        <alarm_statistic v-if="chartName === 'alarm_statistic'" ref="alarm_statistic" :previewId="previewId"></alarm_statistic>
        <alarm_trend v-if="chartName === 'alarm_trend'" ref="alarm_trend" :previewId="previewId"></alarm_trend>
        <lldp v-if="chartName === 'lldp'" ref="lldp" :previewId="previewId"></lldp>
        <port_panel v-if="chartName === 'port_panel'" ref="port_panel" :previewId="previewId"></port_panel>
        <link_topN v-if="chartName === 'link_topN'" ref="link_topN" :previewId="previewId"></link_topN>
        <topology v-if="chartName === 'topology'" ref="topology" :previewId="previewId"></topology>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogPreviewVisible = false">取消</hite-button>
        <hite-button type="primary" @click="showChart">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .widget-container {
    .dialog-wrapper {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      .charts-container {
        width: 100%;
        position: relative;
      }
    }
  }
</style>
