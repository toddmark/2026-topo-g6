<template>
  <div class="container reportTemplateDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="previewReportTemplate">预览</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="模板名称" prop="name">
                      <hite-input v-model="form.name" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="模板版本" prop="version">
                      <hite-input v-model="form.version" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="模板来源" prop="source">
                      <hite-input v-model="form.source" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="标记">
                      <el-select v-model="form.flag" disabled>
                        <el-option label="系统" value="1"></el-option>
                        <el-option label="自定义" value="2"></el-option>
                      </el-select>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <hite-form-item label="模板内容" prop="data">
                    <!-- <hite-input v-model="form.data" type="textarea" readonly="readonly"></hite-input> -->
                    <editor v-model="form.data" @init="editorInit" :options="editorOption" lang="xml" theme="chrome" width="500" height="100"></editor>
                  </hite-form-item>
                </el-row>
                <el-row>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" readonly="readonly"></hite-input>
                    </hite-form-item>
                </el-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="预览" :visible.sync="dialogPreviewVisible" width="80%" height="80%" append-to-body>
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
              <span v-if="elements[index].type=='text'">{{ elements[index].data? elements[index].data: " " }}</span>
              <pie-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='pieChart'"/>
              <bar-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='barChart'"/>
              <line-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='lineChart'"/>
              <div v-if="elements[index].type=='table'" class="table-wrapper">
                <el-table
                  :data="elements[index].dataSourceExpression"
                  :header-cell-style="headerrowClass"
                  ref="accountTable"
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
        <div class="handle-box">
          <hite-button class="button-before" @click="dialogPreviewVisible=false">
            <span class="fonts-add"> 关闭 </span>
          </hite-button>
        </div>
      </div>
    </hite-dialog>
</div>

</template>

<script src="./reportTemplateDetail.js">

</script>

<style lang="scss" scoped>
  .reportTemplateDetail-container {
    .btns-wrapper {
      margin-bottom: 12px;
    }
  }
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
    .echarts-container {
      background: #fff;
      width: 100%;
      border: 1px solid #1890ff;
      position: relative;
    }
    .table-wrapper {
      height: 100%;
      overflow: auto;
    }
  }
  .account-table {
      margin-left: 24px;
      margin-right: 24px;
      flex: 1;
      overflow: auto;
  }
  
  .table_first {
      color: #1890FF;
  }
  
  //按钮部分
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