<template>
  <div class="container moType-container">
    <left-right-template :leftWidth="260" height="100%" containerBackGroundColor="#2C303B">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键词搜索" v-model="filterText" style="flex: 1; height: 32px">
            <i slot="suffix" class="el-input__icon el-icon-search"></i>
          </hite-input>
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree class="filter-tree" :data="treeData" :props="defaultProps" :highlight-current="true"
            :expand-on-click-node="false" node-key="name" default-expand-all :filter-node-method="filterNode"
            @node-click="metaChange" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <el-row :span="24" :gutter="3">
          <el-col :span="6" v-for="(tool, index) in tools" :key="index" v-on:click.native="() => onClick(tool.name)"
            v-on:dblclick.native="() => openAct(tool, index)">
            <el-card :class="tool.name == currentTool ? 'card_select' : 'card'">
              <div class="box_13 flex-row justify-between">
                <div class="section_5 flex-col">
                  <svg-icon style="width: 54px; height: 54px; margin: 5px" :icon-class="tool.icon"></svg-icon>
                </div>
                <div class="text-wrapper_2 flex-col justify-between">
                  <span class="text_24">{{ tool.label }}</span>
                  <span class="text_25">{{ tool.description }}</span>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </left-right-template>
    <hite-dialog :visible.sync="act.visible" :title="act.tool.label" width="55%" top="20vh">
      <div style="height: 10px"></div>
      <div>
        <hite-form v-model="act.params" label-width="120px" :disabled="act.started">
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="12">
              <hite-form-item label="采集器">
                <sampling-select v-model="samplingId"></sampling-select>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row :span="24" :gutter="20" style="margin-right: 25px" v-if="act.tool.name == 'ping'">
            <hite-col :span="12">
              <hite-form-item label="IP/域名">
                <hite-input v-model="act.params.ipAddress" maxlength="20" placeholder="请输入" />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="超时时间(秒)">
                <el-input-number v-model="act.params.packageTimeout" :min="1" :max="5" controls-position="right"
                  placeholder="请输入" />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="包数量">
                <el-input-number v-model="act.params.packageCount" :min="1" :max="100" controls-position="right"
                  placeholder="请输入" />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="包大小(字节)">
                <el-input-number v-model="act.params.packageSize" :min="10" :max="1000" controls-position="right"
                  placeholder="请输入" />
              </hite-form-item>
            </hite-col>
            <!-- <hite-col :span="12">
              <hite-form-item label="指定存活时间(毫秒)">
                <el-input-number v-model="act.params.iParam" :min="1000" controls-position="right" placeholder="请输入" />
              </hite-form-item>
            </hite-col> -->
          </hite-row>
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="24">
              <hite-form-item label="执行结果">
                <div style="background-color: rgba(23, 23, 23, 1); height: 250px; width: 100%; overflow:auto;">
                  <span style="overflow-wrap: break-word; color: rgba(255, 255, 255, 1);
                    font-size: 14px; font-family: PingFang SC-Regular; font-weight: NaN; 
                    text-align: left; line-height: 22px;" v-html="act.result"></span>
                  <div id="message_end" style="height: 1px;"></div>
                </div>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeTool">关闭</el-button>
        <el-button type="primary" :disabled="act.started == true" @click="executeTool">执行</el-button>
      </span>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.moType-container {
  .search-wrapper {
    display: flex;
    align-items: center;
    margin-bottom: 11px;
  }

  .card {
    background: #2C303B;
    border: 1px solid rgba(74, 82, 97, 1);
  }

  .card_select {
    background: #2C303B;
    border: 1px solid rgba(70, 160, 252, 1);
  }

  .box_13 {
    width: 287px;
    height: 78px;
    margin: 0 0 38px 24px;
  }

  .section_5 {
    background-color: rgba(196, 205, 218, 0.2);
    border-radius: 4px;
    height: 64px;
    width: 64px;
  }

  .group_8 {
    background-color: rgba(57, 57, 57, 1);
    border-radius: 4px;
    height: 46px;
    border: 1px gradient;
    width: 54px;
    position: relative;
    margin: 9px 0 0 5px;
  }

  .section_6 {
    background-image: linear-gradient(180deg,
        rgba(43, 43, 43, 1) 0,
        rgba(29, 29, 29, 1) 100%);
    border-radius: 4px;
    width: 48px;
    height: 40px;
    border: 1px solid rgba(80, 80, 80, 1);
    margin: 3px 0 0 3px;
  }

  .section_7 {
    position: absolute;
    left: 8px;
    top: 0;
    width: 39px;
    height: 46px;
    background: url(https://lanhu.oss-cn-beijing.aliyuncs.com/FigmaDDSSlicePNGe5d4d10667e8570e479edd72a1819c6e.png) 100% no-repeat;
    background-size: 100% 100%;
  }

  .text-wrapper_2 {
    width: 207px;
    height: 78px;
  }

  .text_24 {
    width: 49px;
    height: 28px;
    overflow-wrap: break-word;
    color: rgba(255, 255, 255, 1);
    font-size: 20px;
    font-family: PingFang SC-Semibold;
    font-weight: 600;
    text-align: left;
    white-space: nowrap;
    line-height: 28px;
  }

  .text_25 {
    width: 207px;
    height: 44px;
    overflow-wrap: break-word;
    color: rgba(255, 255, 255, 0.8);
    font-size: 14px;
    font-family: PingFang SC-Regular;
    font-weight: NaN;
    text-align: left;
    line-height: 22px;
    margin-top: 6px;
  }
}
</style>