<template>
  <div class="container devicePanelEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button :disabled="!unsave" @click="save">保存</hite-button>
        <hite-button @click="goAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <el-tabs type="card" v-model="currentTab" :class="{ 'designer-tabs': currentTab === 'designer' }">
            <el-tab-pane label="概览" name="basic">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="背板标识" prop="name">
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
                    <hite-form-item label="背板名称" prop="label">
                      <hite-input
                        v-model="form.label"
                        placeholder="请输入"
                        maxlength="50"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="背板类型" prop="panelType">
                      <hite-select v-model="form.panelType" :options="panelTypeOptions" placeholder="请选择"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="resourceIdArr == null || resourceIdArr.length == 0">
                  <hite-col :span="12">
                    <hite-form-item label="资源类型" prop="resourceClass">
                      <!-- <hite-select v-model="form.manufacturer" enum="network_manufacturer" placeholder="请选择" clearable @change="manufacturerChange"></hite-select> -->
                      <hite-select v-model="form.resourceClass" :options="resourceClassOptions"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="型号" prop="model">
                      <resource-model v-model="form.model" :multiple="true" :manufacturer="form.resourceClass"></resource-model>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.resourceClass == null || form.resourceClass == ''">
                  <hite-col :span="12">
                    <hite-form-item label="资源名称" prop="resourceIds">
                      <resource-picker v-model="resourceIdArr" :meta="root" :multiple="true" @change="resourceChange" readonly></resource-picker>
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
                        placeholder="请输入"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </el-tab-pane>
            <el-tab-pane label="背板设计" name="designer" class="designer-tab">
              <main class="tool-bar">
                <div class="bar-item">
                  <el-tooltip content="电口" placement="right">
                    <span
                      @dragstart="dragStartElement(1)"
                      @dragend="dragEndElement"
                      draggable="true"
                    >
                      <img src="@static/images/devicePanel/device-panel-electric-rotate.svg"  style="width: 24px; height: 24px; vertical-align: middle;">
                    </span>
                  </el-tooltip>
                </div>
                <div class="bar-item">
                  <el-tooltip content="光口" placement="right">
                    <span
                      @dragstart="dragStartElement(2)"
                      @dragend="dragEndElement"
                      draggable="true"
                    >
                      <img src="@static/images/devicePanel/device-panel-optical-rotate.svg"  style="width: 24px; height: 24px; vertical-align: middle;">
                    </span>
                  </el-tooltip>
                </div>
                <div class="bar-item">
                  <el-tooltip content="光电混合" placement="right">
                    <span
                      @dragstart="dragStartElement(3)"
                      @dragend="dragEndElement"
                      draggable="true"
                    >
                      <img src="@static/images/devicePanel/device-panel-hybrid-rotate.svg"  style="width: 48px; height: 24px; vertical-align: middle;">
                    </span>
                  </el-tooltip>
                </div>
                <div class="bar-item">
                  <el-tooltip content="板卡" placement="right">
                    <span
                    @dragstart="dragStartElement(4)"
                    @dragend="dragEndElement"
                    draggable="true"
                    >
                      <img src="@static/images/devicePanel/device-panel-pcb.svg"  style="width: 24px; height: 24px; vertical-align: middle;">
                    </span>
                  </el-tooltip>
                </div>
                <div class="bar-item" style="cursor: pointer;" @click="popPortSetting">
                  <svg-icon icon-class="device-panel-port-setting" style="width: 24px; height: 24px;"/>
                </div>
                <div class="bar-item">
                  <span class="item-label">端口标注</span>
                  <div class="item-content">
                    <hite-select v-model="form.showType" :options="showTypeOptions" placeholder="请选择" @change="repaintG6"></hite-select>
                  </div>
                </div>
                <div class="bar-item">
                  <span class="item-label">标注颜色</span>
                  <div style="margin-left: 8px;">
                    <hite-color-picker
                      v-model="form.fontColor"
                      @change="activeChangeColor"
                    />
                  </div>
                </div>
                <div class="bar-item">
                  <el-popover placement="bottom-start" trigger="hover">
                    <div class="topo-tools-align-type-style">
                      <p @click="changeAlignType(item)" v-for="item in alignOptions" :key="item.value">
                        <span class="icon">
                          <hite-svg-theme :icon="item.icon" />
                        </span>
                        <span class="label"> {{ item.label }} </span>
                      </p>
                    </div>
                    <hite-svg-theme
                      slot="reference"
                      :icon="'#icon-duiqifangshi1'"
                      style="width: 24px; height: 24px;"
                    />
                  </el-popover>
                </div>
                <div class="bar-item" v-if="form.showType == 4">
                  <div class="alias-icon-wrapper">
                    <i class="iconfont alias-icon" title="端口别名列表" @click="openPortAliasDialog">&#xe705;</i>
                  </div>
                </div>
                <div class="bar-item">
                  <img-setting v-model="form.background" :category="category" :uploadCategory="uploadCategory" v-if="showBackground">
                    <svg-icon icon-class="device-panel-bg-settings" style="width: 24px; height: 24px;" slot="img-cover" />
                  </img-setting>
                </div>
                <div class="bar-item">
                  <span class="item-label">图示位置</span>
                  <div class="item-content">
                    <hite-select v-model="form.shardType" :options="shardTypeOptions" placeholder="请选择" @change="resizeG6"></hite-select>
                  </div>
                </div>
                <div class="bar-item">
                  <span class="item-label">图示比例(%)</span>
                  <div class="item-content">
                    <el-input-number v-model="form.shardPercent" :min="40" :max="90" controls-position="right" @change="resizeG6"></el-input-number>
                  </div>
                </div>
                <div class="bar-item">
                  <span class="item-label">宽</span>
                  <div class="item-content">
                    <el-input-number v-model="form.width" :min="400" controls-position="right" @change="resizeG6"></el-input-number>
                  </div>
                </div>
                <div class="bar-item">
                  <span class="item-label">高</span>
                  <div class="item-content">
                    <el-input-number v-model="form.height" :min="400" controls-position="right" @change="resizeG6"></el-input-number>
                  </div>
                </div>
                <div class="bar-item">
                  <span class="item-label">缩放比例(%)</span>
                  <div class="item-content">
                    <el-input-number v-model="form.scalingRate" :min="40" :max="500" controls-position="right"></el-input-number>
                  </div>
                </div>
              </main>
              <section class="designer-content">
                <div v-hite-keep-size class="canvas" :style="{width: form.width + 'px', height: form.height + 'px', display: (form.shardType == 2 || form.shardType == 4)? 'flex': 'block'}">
                  <template v-if="form.shardType == 2 || form.shardType == 3">
                    <div class="canvas-segment sum-canvas" key="1" v-if="form.shardType == 2" :style="'height: 100%; width:' + (form.width * (100 - form.shardPercent) / 100) + 'px; border-right: 1px dashed var(--basic-border-color);'">
                      <div class="sum-wrapper">
                        <div class="sum-item">
                          <label>
                            厂商：
                          </label>
                          <span class="text-ellipsis">
                            赫思曼
                          </span>
                        </div>
                        <div class="sum-item">
                          <label>
                            型号：
                          </label>
                          <span class="text-ellipsis">
                            MACH104-20TX-FR
                          </span>
                        </div>

                        <div class="sum-item">
                          <label>
                            MAC地址：
                          </label>
                          <span class="text-ellipsis">
                            00:22:46:50:e1:0d
                          </span>
                        </div>
                        <div class="sum-item">
                          <label>
                            序列号：
                          </label>
                          <span class="text-ellipsis">
                            2312425123sadf2312322
                          </span>
                        </div>
                        <div class="sum-rows-item">
                          <label>
                            状态：
                          </label>
                          <div class="text-ellipsis-wrapper">

                            <div class="text-ellipsis-row">
                              <span class="text-state-info">
                                <span style="color: #52BC47; margin-right: 4px;">连接</span><span>10</span>
                              </span>
                              <span class="text-state-info">
                                <span style="color: #30A7FE; margin-right: 4px;">断开</span><span>2</span>
                              </span>
                            </div>
                            <div class="text-ellipsis-row">
                              <span class="text-state-info">
                                <span style="color: #EC3F3F; margin-right: 4px;">禁用</span><span>1</span>
                              </span>
                              <span class="text-state-info">
                                <span style="color: #979797; margin-right: 4px;">未知</span><span>0</span>
                              </span>
                            </div>
                          </div>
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
                            <span class="text-ellipsis">
                              赫思曼
                            </span>
                          </div>
                          <div class="sum-item">
                            <label>
                              型号：
                            </label>
                            <span class="text-ellipsis">
                              MACH104-20TX-FR
                            </span>
                          </div>
                        </div>
                        <div class="sum-wrapper-flex">
                          <div class="sum-item">
                            <label>
                              MAC地址：
                            </label>
                            <span class="text-ellipsis">
                              00:22:46:50:e1:0d
                            </span>
                          </div>
                          <div class="sum-item">
                            <label>
                              序列号：
                            </label>
                            <span class="text-ellipsis">
                              2312425123sadf2312322
                            </span>
                          </div>
                        </div>
                        <div class="sum-wrapper-status">
                          <div class="sum-rows-item">
                            <label>
                              状态：
                            </label>
                            <div class="text-ellipsis-wrapper">

                              <div class="text-ellipsis-row">
                                <span class="text-state-info">
                                  <span style="color: #52BC47; margin-right: 4px;">连接</span><span>10</span>
                                </span>
                                <span class="text-state-info">
                                  <span style="color: #30A7FE; margin-right: 4px;">断开</span><span>2</span>
                                </span>
                              </div>
                              <div class="text-ellipsis-row">
                                <span class="text-state-info">
                                  <span style="color: #EC3F3F; margin-right: 4px;">禁用</span><span>1</span>
                                </span>
                                <span class="text-state-info">
                                  <span style="color: #979797; margin-right: 4px;">未知</span><span>0</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div class="sum-remark">
                        <p>(示例文案)</p>
                      </div>
                    </div>
                  </template>
                  <div class="canvas-segment panel-canvas" :style="'width: ' + panelWidth + 'px; height:' + panelHeight + 'px;'">
                    <img class="panel-background" :src="$getUrlByCode(form.background)" v-if="form.background" :style="'transform: translate(-50%, -50%)'">
                    <div :id="mountNodeId" key="3" style="display: flex; justify-content: center; align-items: center; width: 100%; height: 100%; overflow: hidden; position: absolute; left: 0px; top: 0px;"></div>
                  </div>
                  <template v-if="form.shardType == 1 || form.shardType == 4">
                    <div class="canvas-segment sum-canvas" key="4" v-if="form.shardType == 1" :style="'width: 100%; height:' + (form.height * (100 - form.shardPercent) / 100) + 'px; border-top: 1px dashed var(--basic-border-color);'">
                      <div class="sum-wrapper-flex-wrapper">
                        <div class="sum-wrapper-flex">
                          <div class="sum-item">
                            <label>
                              厂商：
                            </label>
                            <span class="text-ellipsis">
                              赫思曼
                            </span>
                          </div>
                          <div class="sum-item">
                            <label>
                              型号：
                            </label>
                            <span class="text-ellipsis">
                              MACH104-20TX-FR
                            </span>
                          </div>
                        </div>
                        <div class="sum-wrapper-flex">
                          <div class="sum-item">
                            <label>
                              MAC地址：
                            </label>
                            <span class="text-ellipsis">
                              00:22:46:50:e1:0d
                            </span>
                          </div>
                          <div class="sum-item">
                            <label>
                              序列号：
                            </label>
                            <span class="text-ellipsis">
                              2312425123sadf2312322
                            </span>
                          </div>
                        </div>
                        <div class="sum-wrapper-status">
                          <div class="sum-rows-item">
                            <label>
                              状态：
                            </label>
                            <div class="text-ellipsis-wrapper">

                              <div class="text-ellipsis-row">
                                <span class="text-state-info">
                                  <span style="color: #52BC47; margin-right: 4px;">连接</span><span>10</span>
                                </span>
                                <span class="text-state-info">
                                  <span style="color: #30A7FE; margin-right: 4px;">断开</span><span>2</span>
                                </span>
                              </div>
                              <div class="text-ellipsis-row">
                                <span class="text-state-info">
                                  <span style="color: #EC3F3F; margin-right: 4px;">禁用</span><span>1</span>
                                </span>
                                <span class="text-state-info">
                                  <span style="color: #979797; margin-right: 4px;">未知</span><span>0</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div class="sum-remark">
                        <p>(示例文案)</p>
                      </div>
                    </div>
                    <div class="canvas-segment sum-canvas" key="5" v-if="form.shardType == 4" :style="'height: 100%; width:' + (form.width * (100 - form.shardPercent) / 100) + 'px; border-left: 1px dashed var(--basic-border-color);'">
                      <div class="sum-wrapper">
                        <div class="sum-item">
                          <label>
                            厂商：
                          </label>
                          <span class="text-ellipsis">
                            赫思曼
                          </span>
                        </div>
                        <div class="sum-item">
                          <label>
                            型号：
                          </label>
                          <span class="text-ellipsis">
                            MACH104-20TX-FR
                          </span>
                        </div>

                        <div class="sum-item">
                          <label>
                            MAC地址：
                          </label>
                          <span class="text-ellipsis">
                            00:22:46:50:e1:0d
                          </span>
                        </div>
                        <div class="sum-item">
                          <label>
                            序列号：
                          </label>
                          <span class="text-ellipsis">
                            2312425123sadf2312322
                          </span>
                        </div>
                        <div class="sum-rows-item">
                          <label>
                            状态：
                          </label>
                          <div class="text-ellipsis-wrapper">

                            <div class="text-ellipsis-row">
                              <span class="text-state-info">
                                <span style="color: #52BC47; margin-right: 4px;">连接</span><span>10</span>
                              </span>
                              <span class="text-state-info">
                                <span style="color: #30A7FE; margin-right: 4px;">断开</span><span>2</span>
                              </span>
                            </div>
                            <div class="text-ellipsis-row">
                              <span class="text-state-info">
                                <span style="color: #EC3F3F; margin-right: 4px;">禁用</span><span>1</span>
                              </span>
                              <span class="text-state-info">
                                <span style="color: #979797; margin-right: 4px;">未知</span><span>0</span>
                              </span>
                            </div>
                          </div>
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
    <hite-dialog title="端口配置" :visible.sync="portSettingVisible" width="800px" :appendToBody="false" @close="portSettingVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <div class="table">
            <div class="table-header">
              <div class="tr">
                <span>
                  端口类型
                </span>
                <span>
                  图片宽
                </span>
                <span>
                  图片高
                </span>
                <span>
                  连接
                </span>
                <span>
                  断开
                </span>
                <span>
                  禁用
                </span>
                <span>
                  未知
                </span>
              </div>
            </div>
            <div class="table-body">
              <div class="tr">
                <span>电口</span>
                <span>
                  <el-input-number v-model="portSettingForm['electric'].width" :min="1" controls-position="right" style="width: 200px;"></el-input-number>
                </span>
                <span>
                  <el-input-number v-model="portSettingForm['electric'].height" :min="1" controls-position="right" style="width: 200px;"></el-input-number>
                </span>
                <span class="port-img-span">
                  <div class="img-frame">
                    <img-setting
                      ref="imgSetting"
                      v-model="portSettingForm['electric'].working"
                      :showDel="false"
                      :wh="28"
                      category="panel.port"
                    >
                    </img-setting>
                  </div>
                </span>
                <span class="port-img-span">
                  <div class="img-frame">
                    <img-setting
                      ref="imgSetting"
                      v-model="portSettingForm['electric'].notWorking"
                      :showDel="false"
                      :wh="28"
                      category="panel.port"
                    >
                    </img-setting>
                  </div>
                </span>
                <span class="port-img-span">
                  <div class="img-frame">
                    <img-setting
                      ref="imgSetting"
                      v-model="portSettingForm['electric'].shutDown"
                      :showDel="false"
                      :wh="28"
                      category="panel.port"
                    >
                    </img-setting>
                  </div>
                </span>
                <span class="port-img-span">
                  <div class="img-frame">
                    <img-setting
                      ref="imgSetting"
                      v-model="portSettingForm['electric'].blank"
                      :showDel="false"
                      :wh="28"
                      category="panel.port"
                    >
                    </img-setting>
                    <span class="unknown-symbol">?</span>
                  </div>
                </span>
              </div>
              <div class="tr">
                <span>光口</span>
                <span>
                  <el-input-number v-model="portSettingForm['optical'].width" :min="1" controls-position="right" style="width: 200px;"></el-input-number>
                </span>
                <span>
                  <el-input-number v-model="portSettingForm['optical'].height" :min="1" controls-position="right" style="width: 200px;"></el-input-number>
                </span>
                <span class="port-img-span">
                  <div class="img-frame">
                    <img-setting
                      ref="imgSetting"
                      v-model="portSettingForm['optical'].working"
                      :showDel="false"
                      :wh="28"
                      category="panel.port"
                    >
                    </img-setting>
                  </div>
                </span>
                <span class="port-img-span">
                  <div class="img-frame">
                    <img-setting
                      ref="imgSetting"
                      v-model="portSettingForm['optical'].notWorking"
                      :showDel="false"
                      :wh="28"
                      category="panel.port"
                    >
                    </img-setting>
                  </div>
                </span>
                <span class="port-img-span">
                  <div class="img-frame">
                    <img-setting
                      ref="imgSetting"
                      v-model="portSettingForm['optical'].shutDown"
                      :showDel="false"
                      :wh="28"
                      category="panel.port"
                    >
                    </img-setting>
                  </div>
                </span>
                <span class="port-img-span">
                  <div class="img-frame">
                    <img-setting
                      ref="imgSetting"
                      v-model="portSettingForm['optical'].blank"
                      :showDel="false"
                      :wh="28"
                      category="panel.port"
                    >
                    </img-setting>
                    <span class="unknown-symbol">?</span>
                  </div>
                </span>
              </div>
              <div class="tr">
                <span>光电混合</span>
                <span>
                  <el-input-number v-model="portSettingForm['hybrid'].width" :min="1" controls-position="right" style="width: 200px;"></el-input-number>
                </span>
                <span>
                  <el-input-number v-model="portSettingForm['hybrid'].height" :min="1" controls-position="right" style="width: 200px;"></el-input-number>
                </span>
                <span class="port-img-span">
                  <div class="hybrid-section">
                    <div class="img-frame">
                      <hite-img :code="hybridCode" alt="" style="width: 28px; height: 28px;" />
                    </div>
                    <el-dropdown placement="bottom-start" @command="handleCommand">
                      <span class="hibrid-spinner"><i class="spinner-icon el-icon-caret-bottom"></i></span>
                      <el-dropdown-menu slot="dropdown" class="port-sel-dropdown-menu" v-if="portSettingVisible">
                        <el-dropdown-item :command="hybridElectricLink">
                          <div class="img-wrapper">
                            <span class="img-title">
                              电口连接
                            </span>
                            <div class="img-icon">
                              <img-setting
                                ref="imgSetting"
                                v-model="hybridElectricLink"
                                :showDel="false"
                                :wh="32"
                                category="panel.port"
                              >
                              </img-setting>
                            </div>
                          </div>
                        </el-dropdown-item>
                        <el-dropdown-item :command="hybridOpticalLink">
                          <div class="img-wrapper">
                            <span class="img-title">
                              光口连接
                            </span>
                            <div class="img-icon">
                              <img-setting
                                ref="imgSetting"
                                v-model="hybridOpticalLink"
                                :showDel="false"
                                :wh="32"
                                category="panel.port"
                              >
                              </img-setting>
                            </div>
                          </div>
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </el-dropdown>
                  </div>
                </span>
                <span class="port-img-span">
                  <div class="img-frame">
                    <img-setting
                      ref="imgSetting"
                      v-model="portSettingForm['hybrid'].notWorking"
                      :showDel="false"
                      :wh="28"
                      category="panel.port"
                    >
                    </img-setting>
                  </div>
                </span>
                <span class="port-img-span">
                  <div class="img-frame">
                    <img-setting
                      ref="imgSetting"
                      v-model="portSettingForm['hybrid'].shutDown"
                      :showDel="false"
                      :wh="28"
                      category="panel.port"
                    >
                    </img-setting>
                  </div>
                </span>
                <span class="port-img-span">
                  <div class="img-frame">
                    <img-setting
                      ref="imgSetting"
                      v-model="portSettingForm['hybrid'].blank"
                      :showDel="false"
                      :wh="28"
                      category="panel.port"
                    >
                    </img-setting>
                    <span class="unknown-symbol unknown-symbol-small">?</span>
                  </div>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="portSettingVisible = false">取消</hite-button>
        <hite-button @click="confirmPortSetting">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="板卡配置" :visible.sync="pcbSettingVisible" width="800px" :appendToBody="false" @close="pcbSettingClose">
      <div class="dialog-wrapper">
        <hite-form :model="pcbSettingForm" label-position="left" label-width="80px"
          ref="pcbSettingForm" class="passwd-content-form dialog-form">
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="宽度" prop="width">
                <el-input-number v-model="pcbSettingForm.width" :min="40" controls-position="right" style="width: 200px;"></el-input-number>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="高度" prop="height">
                <el-input-number v-model="pcbSettingForm.height" :min="40" controls-position="right" style="width: 200px;"></el-input-number>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="槽位" prop="num">
                <el-input-number v-model="pcbSettingForm.num" controls-position="right" style="width: 200px;"></el-input-number>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="pcbSettingClose">取消</hite-button>
        <hite-button @click="confirmPcbSetting">确定</hite-button>
      </div>
    </hite-dialog>

    <port-alias-dialog
      v-if="portAliasDialogCfg.visible"
      :visible="portAliasDialogCfg.visible"
      :list="portAliasDialogCfg.list"
      @close="closePortAliasDialog"
      @confirm="confirmPortAliasDialog"
    />

    <single-alias-dialog
      v-if="singleAliasDialogCfg.visible"
      :visible="singleAliasDialogCfg.visible"
      :data="singleAliasDialogCfg.data"
      :title="singleAliasDialogCfg.title"
      @close="closeSingleAliasDialog"
      @confirm="confirmSingleAliasDialog"
    />
  </div>
</template>

<script src="./devicePanelEdit.js">
</script>

<style lang="scss" scoped>
.devicePanelEdit-container {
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
        .alias-icon-wrapper {
          .alias-icon {
            color: #39ADFF;
            font-size: 20px;
            cursor: pointer;
          }
        }
      }
      .pcb-element {
        width: 24px;
        height: 24px;
        background: #147BF4;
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
          .panel-background {
            position: absolute;
            top: 50%;
            left: 50%;
          }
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
          padding: 8px 34px;
          display: flex;
          .sum-wrapper-flex {
            flex: 1;
            overflow: hidden;
            // display: flex;
            // align-items: center;
            // flex-wrap: nowrap;
            .sum-item {
              // flex: 1;
              overflow: hidden;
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
          .sum-wrapper-status {
            width: 190px;
            .sum-item {
              // flex: 1;
              overflow: hidden;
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
        }
        .sum-rows-item {
          display: flex;
          white-space: nowrap;
          line-height: 26px;
          >label {
            height: 26px;
            line-height: 26px;
            font-size: 14px;
            font-weight: 600;
            color: var(--basic-font-color);
          }
          .text-ellipsis-wrapper {
            flex: 1;
            overflow: hidden;
            .text-ellipsis-row {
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
          &.port-img-span {
            padding-left: 24px;
          }
        }
        .img-frame {
          width: 32px;
          height: 32px;
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 2px 2px 2px 2px;
          border: 1px solid var(--basic-border-color);
          background: var(--el-dialog__body-bg);
          position: relative;
          ::v-deep {
            .el-popover__reference-wrapper {
              .img-cover-box {
                .main-icon {
                  border-radius: 0;
                }
              }
            }
          }
          .unknown-symbol {
            position: absolute;
            left: 50%;
            top: 50%;
            font-size: 20px;
            height: 20px;
            line-height: 20px;
            transform: translate(-50%, -50%);
            color: #DEDEDE;
            &.unknown-symbol-small {
              transform: translate(-50%, -50%) scale(0.5);
            }
          }
        }
        .hybrid-section {
          display: flex;
          justify-content: flex-start;
          align-items: center;
          margin-right: -18px;
          .hibrid-spinner {
            display: inline-block;
            height: 32px;
            line-height: 32px;
            padding-left: 3px;
            padding-right: 3px;
            cursor: pointer;
            .spinner-icon {
              font-size: 10px;
              color: var(--basic-font-color);
            }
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
  cursor: move;
}

.port-sel-dropdown-menu {
  .el-dropdown-menu__item {
    cursor: default;
    .img-wrapper {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .img-title {
        margin-right: 8px;
        color: var(--basic-font-color);
      }
      .img-icon {
        cursor: pointer;
      }
    }
  }
}

.topo-tools-align-type-style {
  margin: 2px;
  p {
    padding-left: 4px;
    width: 140px;
    height: 34px;
    line-height: 34px;
    color: var(--basic-font-color);
    font-size: 14px;
    cursor: pointer;
    &:hover {
      color: var(--text-color-hover);
      background: var(--text-color-hover20);
    }
    .icon {
      display: inline-block;
      width: 24px;
      height: 24px;
    }
    .label {
      vertical-align: super;
    }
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
    z-index: 999;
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
        cursor: pointer;
        &:hover {
          background: rgba(20,123,244,0.2);
          color: #39ADFF;
        }
      }
    }
  }
</style>
