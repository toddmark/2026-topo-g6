<template>
  <div class="container widget-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getWidgetList">
        </hite-main-table>
      </div>
    </div>
    <hite-dialog :title="dialogPreviewTitle" :visible.sync="dialogPreviewVisible" width="932px" @close="dialogPreviewVisible = false">
      <div class="dialog-wrapper">
        <template v-if="currStep === 'showSetting'">
          <component :is="chartName + '-setting'" :ref="chartName + 'Setting'" :data="{label: previewLabel,config: {id: previewId }}" :dashboardType="dashboardType"/>
        </template>
        <template v-else>
          <div class="chart-container">
            <component :is="chartName + '-chart'" :ref="chartName + 'Chart'" :settingData="chartData" :dashboardType="dashboardType" style="width: 900px; height: 356px; margin: 0 auto;"/>
          </div>
        </template>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogPreviewVisible = false">取消</hite-button>
        <hite-button @click="showChart">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.chart-container {
  position: relative;
}
</style>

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
  .widgetDialog-container {
    .main-collapse-wrapper {
      .main-content {
        .content {
          padding: 16px 20px 0px 20px;
        }
      }
    }
  }
</style>
