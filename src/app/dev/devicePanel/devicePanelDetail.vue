<template>
  <div class="container devicePanelDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="goAdd">新增</hite-button>
        <hite-button type="primary" @click="goEdit">编辑</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <el-tabs type="card" v-model="currentTab" :class="{ 'designer-tabs': currentTab === 'designer' }">
            <el-tab-pane label="概览" name="basic">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="面板标识" prop="name">
                      <hite-input v-model="form.name" maxlength="20" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select
                        v-model="form.flag"
                        enum="system_flag"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="面板名称" prop="label">
                      <hite-input
                        v-model="form.label"
                        maxlength="50"
                        readonly
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="面板类型" prop="panelType">
                      <hite-select v-model="form.panelType" :options="panelTypeOptions" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="resourceIdArr == null || resourceIdArr.length == 0">
                  <hite-col :span="12">
                    <hite-form-item label="厂商" prop="manufacturer">
                      <hite-select v-model="form.manufacturer" enum="network_manufacturer" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="型号" prop="model">
                      <resource-model v-model="form.model" :multiple="true" :manufacturer="form.manufacturer"></resource-model>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.manufacturer == null || form.manufacturer == ''">
                  <hite-col :span="12">
                    <hite-form-item label="资源名称" prop="resourceIds">
                      <resource-picker v-model="resourceIdArr" :meta="resourceClass" :multiple="true" readonly></resource-picker>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col>
                    <hite-form-item label="描述" prop="remark">
                      <hite-input
                        v-model="form.remark"
                        type="textarea"
                        :rows="3"
                        maxlength="255"
                        readonly
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </el-tab-pane>
            <el-tab-pane label="面板设计" name="designer" class="designer-tab">
              <main class="tool-bar">

                <div class="bar-item">
                  <span class="item-label">端口标注</span>
                  <div class="item-content">
                    <hite-select v-model="form.showType" :options="showTypeOptions" disabled></hite-select>
                  </div>
                </div>
                <div class="bar-item">
                  <span class="item-label">标注颜色</span>
                  <div class="item-content">
                    <hite-select v-model="form.fontColor" :options="fontColorOptions" disabled></hite-select>
                  </div>
                </div>
                <div class="bar-item">
                  <div class="split-line"></div>
                </div>
                <div class="bar-item">
                  <span class="item-label">图示位置</span>
                  <div class="item-content">
                    <hite-select v-model="form.shardType" :options="shardTypeOptions" disabled></hite-select>
                  </div>
                </div>
                <div class="bar-item">
                  <span class="item-label">图示比例(%)</span>
                  <div class="item-content">
                    <el-input-number v-model="form.shardPercent" :min="40" :max="90" controls-position="right" disabled></el-input-number>
                  </div>
                </div>
                <div class="bar-item">
                  <span class="item-label">宽</span>
                  <div class="item-content">
                    <el-input-number v-model="form.width" :min="400" controls-position="right" disabled></el-input-number>
                  </div>
                </div>
                <div class="bar-item">
                  <span class="item-label">高</span>
                  <div class="item-content">
                    <el-input-number v-model="form.height" :min="400" controls-position="right" disabled></el-input-number>
                  </div>
                </div>
              </main>
              <section class="designer-content">
                <div class="canvas" :style="{width: form.width + 'px', height: form.height + 'px', display: (form.shardType == 2 || form.shardType == 4)? 'flex': 'block'}">
                  <template v-if="form.shardType == 2 || form.shardType == 3">
                    <div class="canvas-segment sum-canvas" key="1" v-if="form.shardType == 2" :style="'height: 100%; width:' + (form.width * (100 - form.shardPercent) / 100) + 'px; border-right: 1px dashed var(--basic-border-color);'">
                      <div class="sum-wrapper">
                        <div class="sum-item">
                          <label>
                            厂商：
                          </label>
                          <hite-tooltip effect="dark" :content="'赫思曼'" placement="top-start">
                            <span class="text-ellipsis">
                              赫思曼
                            </span>
                          </hite-tooltip>
                        </div>
                        <div class="sum-item">
                          <label>
                            型号：
                          </label>
                          <hite-tooltip effect="dark" :content="'MACH104-20TX-FR'" placement="top-start">
                            <span class="text-ellipsis">
                              MACH104-20TX-FR
                            </span>
                          </hite-tooltip>
                        </div>
                          
                        <div class="sum-item">
                          <label>
                            MAC地址：
                          </label>
                          <hite-tooltip effect="dark" :content="'00:22:46:50:e1:0d'" placement="top-start">
                            <span class="text-ellipsis">
                              00:22:46:50:e1:0d
                            </span>
                          </hite-tooltip>
                        </div>
                        <div class="sum-item">
                          <label>
                            序列号：
                          </label>
                          <hite-tooltip effect="dark" :content="'2312425123sadf2312322'" placement="top-start">
                            <span class="text-ellipsis">
                              2312425123sadf2312322
                            </span>
                          </hite-tooltip>
                        </div>
                        <div class="sum-item">
                          <label>
                            管理状态：
                          </label>
                          <hite-tooltip effect="dark" placement="top-start">
                            <div slot="content"><span style="color: #52BC47; margin-right: 4px;">启用</span><span>43</span><br/><span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>10</span></div>
                            <span class="text-ellipsis">
                              <span class="text-state-info">
                                <span style="color: #52BC47; margin-right: 4px;">启用</span><span>43</span>
                              </span>
                              <span class="text-state-info">
                                <span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>10</span>
                              </span>
                            </span>
                          </hite-tooltip>
                        </div>                                        
                        <div class="sum-item">
                          <label>
                            运行状态：
                          </label>
                          <hite-tooltip effect="dark" placement="top-start">
                            <div slot="content"><span style="color: #52BC47; margin-right: 4px;">连接</span><span>43</span><br/><span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>8</span></div>
                            <span class="text-ellipsis">
                              <span class="text-state-info">
                                <span style="color: #52BC47; margin-right: 4px;">连接</span><span>43</span>
                              </span>
                              <span class="text-state-info">
                                <span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>8</span>
                              </span>
                            </span>                   
                          </hite-tooltip>
                        </div>
                        <div class="sum-remark">
                          <p>(示例文案)</p>
                        </div>
                      </div>
                    </div>
                    <div class="canvas-segment sum-canvas" key="2" v-if="form.shardType == 3" :style="'width: ' + panelWidth + 'px; height:' + (form.height * (100 - form.shardPercent) / 100) + 'px; border-bottom: 1px dashed var(--basic-border-color);'">
                      <div class="sum-wrapper-flex-wrapper">
                        <div class="sum-wrapper-flex">
                          <div class="sum-item">
                            <label>
                              厂商：
                            </label>
                            <hite-tooltip effect="dark" :content="'赫思曼'" placement="top-start">
                              <span class="text-ellipsis">
                                赫思曼
                              </span>
                            </hite-tooltip>
                          </div>
                          <div class="sum-item">
                            <label>
                              MAC地址：
                            </label>
                            <hite-tooltip effect="dark" :content="'00:22:46:50:e1:0d'" placement="top-start">
                              <span class="text-ellipsis">
                                00:22:46:50:e1:0d
                              </span>
                            </hite-tooltip>
                          </div>
                          <div class="sum-item">
                            <label>
                              管理状态：
                            </label>
                            <hite-tooltip effect="dark" placement="top-start">
                              <div slot="content"><span style="color: #52BC47; margin-right: 4px;">启用</span><span>43</span><br/><span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>10</span></div>
                              <span class="text-ellipsis">
                                <span class="text-state-info">
                                  <span style="color: #52BC47; margin-right: 4px;">启用</span><span>43</span>
                                </span>
                                <span class="text-state-info">
                                  <span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>10</span>
                                </span>
                              </span>
                            </hite-tooltip>
                          </div>                       
                        </div>  
                        <div class="sum-wrapper-flex">
                          <div class="sum-item">
                            <label>
                              序列号：
                            </label>
                            <hite-tooltip effect="dark" :content="'2312425123sadf2312322'" placement="top-start">
                              <span class="text-ellipsis">
                                2312425123sadf2312322
                              </span>
                            </hite-tooltip>
                          </div>
                          <div class="sum-item">
                            <label>
                              型号：
                            </label>
                            <hite-tooltip effect="dark" :content="'MACH104-20TX-FR'" placement="top-start">
                              <span class="text-ellipsis">
                                MACH104-20TX-FR
                              </span>
                            </hite-tooltip>
                          </div>                                       
                          <div class="sum-item">
                            <label>
                              运行状态：
                            </label>
                            <hite-tooltip effect="dark" placement="top-start">
                              <div slot="content"><span style="color: #52BC47; margin-right: 4px;">连接</span><span>43</span><br/><span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>8</span></div>
                              <span class="text-ellipsis">
                                <span class="text-state-info">
                                  <span style="color: #52BC47; margin-right: 4px;">连接</span><span>43</span>
                                </span>
                                <span class="text-state-info">
                                  <span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>8</span>
                                </span>
                              </span>
                            </hite-tooltip>
                          </div>
                        </div>
                        <div class="sum-remark">
                          <p>(示例文案)</p>
                        </div>
                      </div>
                    </div>
                  </template> 
                  <div class="canvas-segment panel-canvas" :style="'width: ' + panelWidth + 'px; height:' + panelHeight + 'px;'">
                    <div :id="mountNodeId" key="3" :style="'background: url(ops/api/v1/icon/download/' + form.background + ')  50% 50% no-repeat'"></div>
                  </div>
                  <template v-if="form.shardType == 1 || form.shardType == 4">
                    <div class="canvas-segment sum-canvas" key="4" v-if="form.shardType == 1" :style="'width: 100%; height:' + (form.height * (100 - form.shardPercent) / 100) + 'px; border-top: 1px dashed var(--basic-border-color);'">
                      <div class="sum-wrapper-flex-wrapper">
                        <div class="sum-wrapper-flex">
                          <div class="sum-item">
                            <label>
                              厂商：
                            </label>
                            <hite-tooltip effect="dark" :content="'赫思曼'" placement="top-start">
                              <span class="text-ellipsis">
                                赫思曼
                              </span>
                            </hite-tooltip>
                          </div>
                          <div class="sum-item">
                            <label>
                              MAC地址：
                            </label>
                            <hite-tooltip effect="dark" :content="'00:22:46:50:e1:0d'" placement="top-start">
                              <span class="text-ellipsis">
                                00:22:46:50:e1:0d
                              </span>
                            </hite-tooltip>
                          </div>
                          <div class="sum-item">
                            <label>
                              管理状态：
                            </label>
                            <hite-tooltip effect="dark" placement="top-start">
                              <div slot="content"><span style="color: #52BC47; margin-right: 4px;">启用</span><span>43</span><br/><span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>10</span></div>
                              <span class="text-ellipsis">
                                <span class="text-state-info">
                                  <span style="color: #52BC47; margin-right: 4px;">启用</span><span>43</span>
                                </span>
                                <span class="text-state-info">
                                  <span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>10</span>
                                </span>
                              </span>
                            </hite-tooltip>
                          </div>                       
                        </div>  
                        <div class="sum-wrapper-flex">
                          <div class="sum-item">
                            <label>
                              序列号：
                            </label>
                            <hite-tooltip effect="dark" :content="'2312425123sadf2312322'" placement="top-start">
                              <span class="text-ellipsis">
                                2312425123sadf2312322
                              </span>
                            </hite-tooltip>
                          </div>
                          <div class="sum-item">
                            <label>
                              型号：
                            </label>
                            <hite-tooltip effect="dark" :content="'MACH104-20TX-FR'" placement="top-start">
                              <span class="text-ellipsis">
                                MACH104-20TX-FR
                              </span>
                            </hite-tooltip>
                          </div>                                       
                          <div class="sum-item">
                            <label>
                              运行状态：
                            </label>
                            <hite-tooltip effect="dark" placement="top-start">
                              <div slot="content"><span style="color: #52BC47; margin-right: 4px;">连接</span><span>43</span><br/><span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>8</span></div>
                              <span class="text-ellipsis">
                                <span class="text-state-info">
                                  <span style="color: #52BC47; margin-right: 4px;">连接</span><span>43</span>
                                </span>
                                <span class="text-state-info">
                                  <span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>8</span>
                                </span>
                              </span>
                            </hite-tooltip>
                          </div>
                        </div>
                        <div class="sum-remark">
                          <p>(示例文案)</p>
                        </div>
                      </div>
                    </div>
                    <div class="canvas-segment sum-canvas" key="5" v-if="form.shardType == 4" :style="'height: 100%; width:' + (form.width * (100 - form.shardPercent) / 100) + 'px; border-left: 1px dashed var(--basic-border-color);'">
                      <div class="sum-wrapper">
                        <div class="sum-item">
                          <label>
                            厂商：
                          </label>
                          <hite-tooltip effect="dark" :content="'赫思曼'" placement="top-start">
                            <span class="text-ellipsis">
                              赫思曼
                            </span>
                          </hite-tooltip>
                        </div>
                        <div class="sum-item">
                          <label>
                            型号：
                          </label>
                          <hite-tooltip effect="dark" :content="'MACH104-20TX-FR'" placement="top-start">
                            <span class="text-ellipsis">
                              MACH104-20TX-FR
                            </span>
                          </hite-tooltip>
                        </div>
                          
                        <div class="sum-item">
                          <label>
                            MAC地址：
                          </label>
                          <hite-tooltip effect="dark" :content="'00:22:46:50:e1:0d'" placement="top-start">
                            <span class="text-ellipsis">
                              00:22:46:50:e1:0d
                            </span>
                          </hite-tooltip>
                        </div>
                        <div class="sum-item">
                          <label>
                            序列号：
                          </label>
                          <hite-tooltip effect="dark" :content="'2312425123sadf2312322'" placement="top-start">
                            <span class="text-ellipsis">
                              2312425123sadf2312322
                            </span>
                          </hite-tooltip>
                        </div>
                        <div class="sum-item">
                          <label>
                            管理状态：
                          </label>
                          <hite-tooltip effect="dark" placement="top-start">
                            <div slot="content"><span style="color: #52BC47; margin-right: 4px;">启用</span><span>43</span><br/><span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>10</span></div>
                            <span class="text-ellipsis">
                              <span class="text-state-info">
                                <span style="color: #52BC47; margin-right: 4px;">启用</span><span>43</span>
                              </span>
                              <span class="text-state-info">
                                <span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>10</span>
                              </span>
                            </span>
                          </hite-tooltip>
                        </div>                                        
                        <div class="sum-item">
                          <label>
                            运行状态：
                          </label>
                          <hite-tooltip effect="dark" placement="top-start">
                            <div slot="content"><span style="color: #52BC47; margin-right: 4px;">连接</span><span>43</span><br/><span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>8</span></div>
                            <span class="text-ellipsis">
                              <span class="text-state-info">
                                <span style="color: #52BC47; margin-right: 4px;">连接</span><span>43</span>
                              </span>
                              <span class="text-state-info">
                                <span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>8</span>
                              </span>
                            </span>
                          </hite-tooltip>
                        </div>
                        <div class="sum-remark">
                          <p>(示例文案)</p>
                        </div>
                      </div>
                    </div>
                  </template>
                </div>
              </section>
            </el-tab-pane>
          </el-tabs>
        </hite-form>
      </section>
    </section>
  </div>
</template>
  
<script src="./devicePanelDetail.js">
</script>

<style lang="scss" scoped>
.devicePanelDetail-container {
  .main-content {
    margin-left: -8px;
    margin-right: -8px;
  }
  .content-form {
    height: 100%;
  }
  .designer-tabs {
    height: 100%;
  }
  .designer-tab {
    height: 100%;
    .tool-bar {
      height: 40px;
      padding-left: 8px;
      padding-right: 8px;
      background: var(--el-collapse-item__header-bg);
      display: flex;
      align-items: center;
      .bar-item {
        height: 100%;
        display: flex;
        align-items: center;
        &:nth-child(n + 2) {
          margin-left: 16px;
        }
        .item-label {
          font-size: 14px;
          white-space: nowrap;
          color: var(--basic-font-color);
        }
        .item-content {
          margin-left: 8px;
          min-width: 110px;
          .el-select, .el-input-number {
            max-width: 160px;
          }
        }
        .split-line {
          display: inline-block;
          width: 1px;
          height: 16px;
          background: var(--leftside-body-border-color);
        }
        
      }
    }
    .designer-content {
      padding-top: 10px;
      padding-bottom: 10px;
      background: var(--tags-view-bg);
      .canvas {
        box-sizing: content-box;
        margin: 0 auto;
        overflow: auto;
        border: 1px solid var(--right-main-section-border-left);
        background: var(--basic-bg-color);
        .panel-canvas {
          overflow: auto;
        }
        .canvas-segment {
          box-sizing: border-box;
          position: relative;
        }
        .sum-wrapper {
          padding: 8px;
          .sum-item {
            display: flex;
            white-space: nowrap;
            height: 26px;
            line-height: 26px;
            >label {
              height: 26px;
              line-height: 26px;
              font-size: 14px;
              font-weight: 600;
              color: var(--basic-font-color);
            }
            .text-ellipsis {
              flex: 1;
              overflow: hidden;
              height: 26px;
              line-height: 26px;
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              white-space: nowrap;
              text-overflow: ellipsis;
              .text-state-info {
                display: inline-block;
                min-width: 65px;
              }
            }

          }
        }
        .sum-wrapper-flex-wrapper {
          padding: 8px;
          .sum-wrapper-flex {
            display: flex;
            align-items: center;
            flex-wrap: nowrap;
            .sum-item {
              flex: 1;
              overflow: hidden;
              display: flex;
              white-space: nowrap;
              height: 26px;
              line-height: 26px;
              &:nth-child(n + 2) {
                margin-left: 4px;
              }
              >label {
                height: 26px;
                line-height: 26px;
                font-size: 14px;
                font-weight: 600;
                color: var(--basic-font-color);
              }
              .text-ellipsis {
                flex: 1;
                overflow: hidden;
                height: 26px;
                line-height: 26px;
                font-size: 14px;
                font-weight: 400;
                color: var(--basic-font-color);
                white-space: nowrap;
                text-overflow: ellipsis;
                .text-state-info {
                  display: inline-block;
                  min-width: 65px;
                }
              }
  
            }
          }

        }
        .sum-remark {
          p {
            text-align: center;
            height: 30px;
            line-height: 30px;
            font-size: 14px;
            font-weight: 400;
            color: var(--basic-font-color);
          }
        }
      }
    }
  }
  ::v-deep {
    .el-tabs__content {
      height: calc(100% - 41px);
      overflow: auto;
    }
  }
  .table {
    display: table;
    width: 100%;
    border-collapse:collapse;
    .table-header {
      display: table-header-group;
      background: var(--breadcrumb-nav-bg);
      .tr {
        display: table-row;
        height: 40px;
        >span {
          display: table-cell;
          padding-left: 16px;
          font-size: 14px;
          font-weight: 600;
          text-align: center;
          color: var(--basic-font-color);
          vertical-align: middle;
          &:last-child {
            padding-right: 16px;
          }
        }
      }
    }
    .table-body {
      display: table-row-group;
      .tr {
        display: table-row;
        height: 48px;
        >span {
          display: table-cell;
          padding-left: 16px;
          font-size: 14px;
          font-weight: 400;
          text-align: center;
          color: var(--basic-font-color);
          vertical-align: middle;
          &:last-child {
            padding-right: 16px;
          }
        }
      }
    }
  }
}
.add-item {
  display: inline-block;
  margin-top: 5px;
  margin-bottom: 5px;
  width: 80px;
  height: 40px;
  text-align: center;
}

.port-sel-dropdown-menu {
  .el-dropdown-menu__item {
    border-bottom: 1px dashed var(--basic-border-color);
  }
}

.topo-tools-minimap {
  display: none;
  position: absolute;
  right: 10px;
  bottom: 140px;
  border: 1px solid #e2e2e2;
}
</style>
<style lang="scss">
  .port-context-menu {
    width: 140px;
    background: var(--basic-bg-color);
    box-shadow: 0px 0px 6px 0px rgba(0,0,0,0.2);
    border-radius: 4px 4px 4px 4px;
    opacity: 1;
    border: 1px solid var(--basic-border-color);
    .port-context-menu-ul {
      padding: 0;
      margin-top: 7px;
      margin-bottom: 7px;
      li {
        height: 32px;
        line-height: 32px;
        color: var(--basic-font-color);
        font-size: 14px;
        font-weight: 400;
        text-align: center;
        &:hover {
          background: rgba(20,123,244,0.2);
          color: #39ADFF;
        }
      }
    }
  }
</style>
