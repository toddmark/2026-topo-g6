<template>
  <div class="container reportItemsDetail-container">
    <section class="main-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="downloadDialog">下载</hite-button>
      </div>
      <section class="main-content">
        <div class="echarts-wrapper">
          <div class="echarts-container" id="echarts-container">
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
                <span v-if="elements[index].type=='text'">{{ elements[index].dataSource? elements[index].dataSource: " " }}</span>
                <pie-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='pieChart'"/>
                <bar-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='barChart'"/>
                <line-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='lineChart'"/>
                <div v-if="elements[index].type=='table'" class="table-wrapper">
                  <el-table
                    :data="elements[index].dataSource"
                    ref="accountTable"
                    style="height: 100%"
                    border
                  >
                    <el-table-column
                      v-for="(item, index) in elements[index].propLabel"
                      :key="index"
                      :prop="item.prop"
                      :label="item.label"
                      label-class-name="label-column"
                    >
                    </el-table-column>
                  </el-table>
                </div>
              </grid-item>
            </grid-layout>
          </div>
        </div>
      </section>
    </section>

    <hite-dialog title="下载" :visible.sync="dialogDownloadVisible" width="40%" height="80%" append-to-body>
      <div class="dialog-wrapper">
        <div class="dialog-content">
          <label for="fileType" class="fileType-label">文件类型</label>
          <hite-radio-group v-model="type" id="fileType">
            <hite-radio label="HTML">HTML</hite-radio>
            <hite-radio label="WORD" v-if="reportType.includes('WORD')">WORD</hite-radio>
            <hite-radio label="EXCEL" v-if="reportType.includes('EXCEL')">EXCEL</hite-radio>
            <hite-radio label="PDF" v-if="reportType.includes('PDF')">PDF</hite-radio>
          </hite-radio-group>
        </div>
        <div class="handle-box">
          <hite-button class="button-before" @click="closeDownloadDialog">
            <span class="fonts-add"> 取消 </span>
          </hite-button>
          <hite-button class="button-before" @click="download">
            <span class="fonts-add"> 下载 </span>
          </hite-button>
        </div>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./reportItemsDetail.js">

</script>

<style lang="scss" scoped>
  .reportItemsDetail-container {
    .btns-wrapper {
      margin-bottom: 12px;
    }
    .main-content {
      padding-bottom: 25px;
    }
    .echarts-wrapper {
      background: #fff;
      padding: 20px;
    }
    .echarts-container {
      width: 100%;
      position: relative;
    }
    .table-wrapper {
      height: 100%;
      overflow: auto;
    }
  }
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
    .dialog-content {
      background: #2C303B;
      padding: 20px 20px;
      .fileType-label {
        color: #fff;
        font-weight: 400;
        margin-right: 30px;
      }
    }
    .handle-box {
      margin-top: 10px;
    }
  }
  .button-before {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #147BF4;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
      border: 1px solid #1890FF;
  }
  
  
  .button-before:focus {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #18AFFF;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
  }
  
  .button-before:hover {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #18AFFF;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
  
  }
  
  .fonts-add {
      width: 24px;
      height: 18px;
      font-size: 12px;
      font-family: PingFang SC-Regular, PingFang SC;
      font-weight: 400;
      color: #FFFFFF;
      line-height: 18px;
  }

</style>
