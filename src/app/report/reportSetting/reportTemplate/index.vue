<template>
  <div class="container reportTemplate-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getReportTemplateList">
          <template #headers>     
            <hite-button type="primary" @click="addReportTemplate">新增</hite-button>
            <hite-button type="primary" @click="batchDelReportTemplate">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="预览" :visible.sync="dialogPreviewVisible" width="80%" height="80%" append-to-body destroy-on-close>
      <div class="dialog-wrapper">
        <div class="echarts-container">
          <grid-layout
            :layout.sync="layout"
            :col-num="colNum"
            :row-height="rowHeight"
            :vertical-compact="false"
            :use-css-transforms="true"
            :is-draggable="false"
            :is-resizable="false"
            :margin="[0, 0]"
            >
            <grid-item v-for="(item, index) in layout"
              :x="item.x"
              :y="item.y"
              :w="item.w"
              :h="item.h"
              :i="item.i"
              :key="item.i">
              <span v-if="elements[index].type=='text'">这是文字</span>
              <pie-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='pieChart'"/>
              <bar-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='barChart'"/>
              <line-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='lineChart'"/>
              <div v-if="elements[index].type=='table'" class="table-wrapper">
                <hite-static-table ref="accountTable" :value="[]" :config="elements[index].tableConfig">
                </hite-static-table>
              </div>
            </grid-item>
          </grid-layout>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogPreviewVisible = false">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .reportTemplate-container {
    .btns-wrapper {
      padding-bottom: 12px;
      display: flex;
      .search-wrapper {
        display: flex;
        align-items: center;
        .el-icon {
          border: 1px solid #495778;
          padding: 5px;
          margin: 0 5px;
        }
      }
    }
    
    .node-btns {
      font-size: 16px;
      .btn-icon {
        padding: 3px 3px;
      }
    }
    
    .table_first {
        color: #1890FF;
    } 
    
  }
</style>
<style lang="scss" scoped>
.dialog-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 20px;
  background: #fff;
  .echarts-container {
    width: 100%;
    position: relative;
  }
  .table-wrapper {
    height: 100%;
    overflow: auto;
  }
}

</style>