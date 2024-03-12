<template>
  <div class="container moType-container">
    <left-right-template :leftWidth="260" height="100%" containerBackGroundColor="#2C303B">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键字查询" v-model="filterText" class="search-input">
            <div class="search-suffix" slot="suffix">
              <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
            </div>
          </hite-input>
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree class="filter-tree" :data="treeData" :props="defaultProps" :highlight-current="true"
            :expand-on-click-node="false" node-key="name" default-expand-all :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, defaultProps.label)"
            @node-click="metaChange" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <el-row class="el-row-tool" :span="24" :gutter="4" v-for="(toolGroup, toolGroupIndex) in tools" :key="toolGroupIndex">
          <el-col class="el-col-tool" :span="6" v-for="(tool, index) in toolGroup" :key="index" v-on:click.native="() => onClick(tool.name)"
            v-on:dblclick.native="() => openAct(tool, index)">
            <el-card :class="tool.name == currentTool ? 'card_select' : 'card'">
              <div class="box_13 flex-row-justify-between">
                <div class="section_5 flex-col">
                  <svg-icon style="width: 54px; height: 54px; margin: 5px" :icon-class="tool.icon"></svg-icon>
                </div>
                <div class="text-wrapper_2 flex-col-justify-between">
                  <span class="text_24">{{ tool.label }}</span>
                  <span class="text_25">{{ tool.description }}</span>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </left-right-template>
    <tools-dialog :config="act"></tools-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.moType-container {

  .card {
    border-radius: 8px;
    background: var(--operation-tool-card-bg);
    border: var(--operation-tool-card-border);
  }

  .card_select {
    background: var(--operation-tool-card-bg);
    border: 1px solid #46A0FC;
  }

  .box_13 {
    width: 287px;
    height: 78px;
    margin: 0 0 38px 24px;
    user-select: none;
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
    color: var(--operation-tool-card-label-color);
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
    color: var(--operation-tool-card-description-color);
    font-size: 14px;
    font-family: PingFang SC-Regular;
    font-weight: NaN;
    text-align: left;
    line-height: 22px;
    margin-top: 6px;
  }

  ::v-deep {
    .el-card__body {
      padding: 24px 24px 38px 24px;
    }
  }

  .flex-row-justify-between {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    margin-left: 0;
    margin-bottom: 0;
  }

  .flex-col-justify-between {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
    margin-left: 16px;
  }

  .flex-col {
    display: flex;
    flex-direction: column;
  }

  .el-row-tool {
    display: flex;
    flex-wrap: nowrap;
  }

  .el-col-tool {
    min-width: 320px;
  }

  ::v-deep {
    .right-side {
      overflow: auto;
      margin-right: 4px;
    }
  }
}
</style>