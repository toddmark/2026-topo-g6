<template>
  <div v-hite-keep-size :class="['panelChart-container', {'html-container': form.panel == null}]" v-loading="loading">
    <div class="panel-wrapper">
      <section class="designer-content" ref="designerContent" v-if="form.panel != null">
        <div class="canvas"
             :style="{width: form.panel.width + 'px', height: form.panel.height + 'px', display: (form.panel.shardType == 2 || form.panel.shardType == 4)? 'flex': 'block'}">
          <template v-if="form.panel.shardType == 2 || form.panel.shardType == 3">
            <div class="canvas-segment sum-canvas" key="1" v-if="form.panel.shardType == 2"
                 :style="'height: 100%; width:' + (form.panel.width * (100 - form.panel.shardPercent) / 100) + 'px;'">
              <div class="sum-wrapper">
                <div class="sum-item">
                  <label>
                    厂商：
                  </label>
                  <span class="text-ellipsis">
                    <hite-enum v-model="form.baseInfo.manufacturer" enum="network_manufacturer"/>
                  </span>
                </div>
                <div class="sum-item">
                  <label>
                    型号：
                  </label>
                  <hite-tooltip effect="dark" :content="form.baseInfo.model" placement="top">
                    <span class="text-ellipsis">
                      {{ form.baseInfo.model }}
                    </span>
                  </hite-tooltip>
                </div>

                <div class="sum-item">
                  <label>
                    MAC地址：
                  </label>
                  <hite-tooltip effect="dark" :content="form.baseInfo.mac" placement="top">
                    <span class="text-ellipsis">
                      {{ form.baseInfo.mac }}
                    </span>
                  </hite-tooltip>
                </div>
                <div class="sum-item">
                  <label>
                    序列号：
                  </label>
                  <hite-tooltip effect="dark" :content="form.baseInfo.serialNumber" placement="top">
                    <span class="text-ellipsis">
                      {{ form.baseInfo.serialNumber }}
                    </span>
                  </hite-tooltip>
                </div>
                <div class="sum-rows-item">
                  <label>
                    状态：
                  </label>
                  <div class="text-ellipsis-wrapper">
                    <div class="text-ellipsis-row">
                      <div class="count-item">
                        <img src="@static/images/widget/wd-port-electric-connect.svg" style="width: 16px; height: 16px;">
                        <span class="text-state-info">
                          <span style="color: #52BC47; margin-left: 4px; margin-right: 4px;">连接</span>
                          <hite-tooltip effect="dark" :content="connectedCount" placement="top">
                            <span class="text-state-count">{{ connectedCount }}</span>
                          </hite-tooltip>
                        </span>
                      </div>
                      <div class="count-item">
                        <img src="@static/images/widget/wd-port-electric-off.svg" style="width: 16px; height: 16px;">
                        <span class="text-state-info">
                          <span style="color: #9B9B9B; margin-left: 4px; margin-right: 4px;">断开</span>
                          <hite-tooltip effect="dark" :content="disconnectedCount" placement="top">
                            <span class="text-state-count">{{ disconnectedCount }}</span>
                          </hite-tooltip>
                        </span>
                      </div>
                    </div>
                    <div class="text-ellipsis-row">
                      <div class="count-item">
                        <img src="@static/images/widget/wd-port-electric-disabled.svg" style="width: 16px; height: 16px;">
                        <span class="text-state-info">
                          <span style="color: #F84040; margin-left: 4px; margin-right: 4px;">禁用</span>
                          <hite-tooltip effect="dark" :content="disabledCount" placement="top">
                            <span class="text-state-count">{{ disabledCount }}</span>
                          </hite-tooltip>
                        </span>
                      </div>
                      <div class="count-item" v-if="unknownCount > 0">
                        <img src="@static/images/widget/wd-port-electric-unknown.svg" style="width: 16px; height: 16px;">
                        <span class="text-state-info">
                          <span style="color: #9B9B9B; margin-left: 4px; margin-right: 4px;">未知</span>
                          <hite-tooltip effect="dark" :content="unknownCount" placement="top">
                            <span class="text-state-count">{{ unknownCount }}</span>
                          </hite-tooltip>
                        </span>
                      </div>
                    </div>
                  </div>
                  <span class="more-status" style="cursor: pointer;" @click="openHiddenPortDialog" v-if="showMore">
                    <span style="color: var(--basic-font-color); margin-right: 4px;">更多</span><span>{{ hiddenCount }}</span>
                  </span>
                </div>
              </div>
            </div>
            <div class="canvas-segment sum-canvas" key="2" v-if="form.panel.shardType == 3"
                 :style="'width: ' + panelWidth + 'px; height:' + (form.panel.height * (100 - form.panel.shardPercent) / 100) + 'px;'">
              <div class="sum-wrapper-flex-wrapper">
                <div class="sum-wrapper-flex">
                  <div class="sum-item">
                    <label>
                      厂商：
                    </label>
                    <span class="text-ellipsis">
                      <hite-enum v-model="form.baseInfo.manufacturer" enum="network_manufacturer"/>
                    </span>
                  </div>
                  <div class="sum-item">
                    <label>
                      型号：
                    </label>
                    <hite-tooltip effect="dark" :content="form.baseInfo.model" placement="top">
                      <span class="text-ellipsis">
                        {{ form.baseInfo.model }}
                      </span>
                    </hite-tooltip>
                  </div>
                </div>
                <div class="sum-wrapper-flex">
                  <div class="sum-item">
                    <label>
                      MAC地址：
                    </label>
                    <hite-tooltip effect="dark" :content="form.baseInfo.mac" placement="top">
                      <span class="text-ellipsis">
                        {{ form.baseInfo.mac }}
                      </span>
                    </hite-tooltip>
                  </div>
                  <div class="sum-item">
                    <label>
                      序列号：
                    </label>
                    <hite-tooltip effect="dark" :content="form.baseInfo.serialNumber" placement="top">
                      <span class="text-ellipsis">
                        {{ form.baseInfo.serialNumber }}
                      </span>
                    </hite-tooltip>
                  </div>
                </div>
                <div class="sum-wrapper-status">
                  <div class="sum-rows-item">
                    <label>
                      状态：
                    </label>
                    <div class="text-ellipsis-wrapper">
                      <div class="text-ellipsis-row">
                        <div class="count-item">
                          <img src="@static/images/widget/wd-port-electric-connect.svg" style="width: 16px; height: 16px;">
                          <span class="text-state-info">
                            <span style="color: #52BC47; margin-left: 4px; margin-right: 4px;">连接</span>
                            <hite-tooltip effect="dark" :content="connectedCount" placement="top">
                              <span class="text-state-count">{{ connectedCount }}</span>
                            </hite-tooltip>
                          </span>
                        </div>
                        <div class="count-item">
                          <img src="@static/images/widget/wd-port-electric-off.svg" style="width: 16px; height: 16px;">
                          <span class="text-state-info">
                            <span style="color: #9B9B9B; margin-left: 4px; margin-right: 4px;">断开</span>
                            <hite-tooltip effect="dark" :content="disconnectedCount" placement="top">
                              <span class="text-state-count">{{ disconnectedCount }}</span>
                            </hite-tooltip>
                          </span>
                        </div>
                      </div>
                      <div class="text-ellipsis-row">
                        <div class="count-item">
                          <img src="@static/images/widget/wd-port-electric-disabled.svg" style="width: 16px; height: 16px;">
                          <span class="text-state-info">
                            <span style="color: #F84040; margin-left: 4px; margin-right: 4px;">禁用</span>
                            <hite-tooltip effect="dark" :content="disabledCount" placement="top">
                              <span class="text-state-count">{{ disabledCount }}</span>
                            </hite-tooltip>
                          </span>
                        </div>
                        <div class="count-item" v-if="unknownCount > 0">
                          <img src="@static/images/widget/wd-port-electric-unknown.svg" style="width: 16px; height: 16px;">
                          <span class="text-state-info">
                            <span style="color: #9B9B9B; margin-left: 4px; margin-right: 4px;">未知</span>
                            <hite-tooltip effect="dark" :content="unknownCount" placement="top">
                              <span class="text-state-count">{{ unknownCount }}</span>
                            </hite-tooltip>
                          </span>
                        </div>
                      </div>
                    </div>
                    <span class="more-status" @click="openHiddenPortDialog" v-if="showMore">
                      <span style="color: var(--basic-font-color); margin-right: 4px;">更多</span><span>{{ hiddenCount }}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <div class="canvas-segment panel-canvas"
            :style="'width: ' + panelWidth + 'px; height:' + panelHeight + 'px;'">
            <img class="panel-background" :src="$getUrlByCode(backgroundImg)" v-if="backgroundImg" :style="'transform: translate(-50%, -50%) scale(' + zoom * 100 + '%)'">
            <div :id="mountNodeId" key="3" style="display: flex; justify-content: center; align-items: center; width: 100%; height: 100%; overflow: hidden; position: absolute; left: 0px; top: 0px;"></div>
          </div>
          <template v-if="form.panel.shardType == 1 || form.panel.shardType == 4">
            <div class="canvas-segment sum-canvas" key="4" v-if="form.panel.shardType == 1"
                 :style="'width: 100%; height:' + (form.panel.height * (100 - form.panel.shardPercent) / 100) + 'px;'">
              <div class="sum-wrapper-flex-wrapper">
                <div class="sum-wrapper-flex">
                  <div class="sum-item">
                    <label>
                      厂商：
                    </label>
                    <span class="text-ellipsis">
                      <hite-enum v-model="form.baseInfo.manufacturer" enum="network_manufacturer"/>
                    </span>
                  </div>
                  <div class="sum-item">
                    <label>
                      型号：
                    </label>
                    <span class="text-ellipsis">
                      <hite-cell-tooltip :value="form.baseInfo.model"/>
                    </span>
                  </div>
                </div>
                <div class="sum-wrapper-flex">
                  <div class="sum-item">
                    <label>
                      MAC地址：
                    </label>
                    <hite-tooltip effect="dark" :content="form.baseInfo.mac" placement="top">
                      <span class="text-ellipsis">
                        {{ form.baseInfo.mac }}
                      </span>
                    </hite-tooltip>
                  </div>
                  <div class="sum-item">
                    <label>
                      序列号：
                    </label>
                    <hite-tooltip effect="dark" :content="form.baseInfo.serialNumber" placement="top">
                      <span class="text-ellipsis">
                        {{ form.baseInfo.serialNumber }}
                      </span>
                    </hite-tooltip>
                  </div>
                </div>
                <div class="sum-wrapper-status">
                  <div class="sum-rows-item">
                    <label>
                      状态：
                    </label>
                    <div class="text-ellipsis-wrapper">
                      <div class="text-ellipsis-row">
                        <div class="count-item">
                          <img src="@static/images/widget/wd-port-electric-connect.svg" style="width: 16px; height: 16px;">
                          <span class="text-state-info">
                            <span style="color: #52BC47; margin-left: 4px; margin-right: 4px;">连接</span>
                            <hite-tooltip effect="dark" :content="connectedCount" placement="top">
                              <span class="text-state-count">{{ connectedCount }}</span>
                            </hite-tooltip>
                          </span>
                        </div>
                        <div class="count-item">
                          <img src="@static/images/widget/wd-port-electric-off.svg" style="width: 16px; height: 16px;">
                          <span class="text-state-info">
                            <span style="color: #9B9B9B; margin-left: 4px; margin-right: 4px;">断开</span>
                            <hite-tooltip effect="dark" :content="disconnectedCount" placement="top">
                              <span class="text-state-count">{{ disconnectedCount }}</span>
                            </hite-tooltip>
                          </span>
                        </div>
                      </div>
                      <div class="text-ellipsis-row">
                        <div class="count-item">
                          <img src="@static/images/widget/wd-port-electric-disabled.svg" style="width: 16px; height: 16px;">
                          <span class="text-state-info">
                            <span style="color: #F84040; margin-left: 4px; margin-right: 4px;">禁用</span>
                            <hite-tooltip effect="dark" :content="disabledCount" placement="top">
                              <span class="text-state-count">{{ disabledCount }}</span>
                            </hite-tooltip>
                          </span>
                        </div>
                        <div class="count-item" v-if="unknownCount > 0">
                          <img src="@static/images/widget/wd-port-electric-unknown.svg" style="width: 16px; height: 16px;">
                          <span class="text-state-info">
                            <span style="color: #9B9B9B; margin-left: 4px; margin-right: 4px;">未知</span>
                            <hite-tooltip effect="dark" :content="unknownCount" placement="top">
                              <span class="text-state-count">{{ unknownCount }}</span>
                            </hite-tooltip>
                          </span>
                        </div>
                      </div>
                    </div>
                    <span class="more-status" @click="openHiddenPortDialog" v-if="showMore">
                      <span style="color: var(--basic-font-color); margin-right: 4px;">更多</span><span>{{ hiddenCount }}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div class="canvas-segment sum-canvas" key="5" v-if="form.panel.shardType == 4"
                 :style="'height: 100%; width:' + (form.panel.width * (100 - form.panel.shardPercent) / 100) + 'px;'">
              <div class="sum-wrapper">
                <div class="sum-item">
                  <label>
                    厂商：
                  </label>
                  <span class="text-ellipsis">
                    <hite-enum v-model="form.baseInfo.manufacturer" enum="network_manufacturer"/>
                  </span>
                </div>
                <div class="sum-item">
                  <label>
                    型号：
                  </label>
                  <span class="text-ellipsis">
                    <hite-cell-tooltip :value="form.baseInfo.model"/>
                  </span>
                </div>

                <div class="sum-item">
                  <label>
                    MAC地址：
                  </label>
                  <hite-tooltip effect="dark" :content="form.baseInfo.mac" placement="top">
                    <span class="text-ellipsis">
                      {{ form.baseInfo.mac }}
                    </span>
                  </hite-tooltip>
                </div>
                <div class="sum-item">
                  <label>
                    序列号：
                  </label>
                  <hite-tooltip effect="dark" :content="form.baseInfo.serialNumber" placement="top">
                    <span class="text-ellipsis">
                      {{ form.baseInfo.serialNumber }}
                    </span>
                  </hite-tooltip>
                </div>
                <div class="sum-rows-item">
                  <label>
                    状态：
                  </label>
                  <div class="text-ellipsis-wrapper">
                    <div class="text-ellipsis-row">
                      <div class="count-item">
                        <img src="@static/images/widget/wd-port-electric-connect.svg" style="width: 16px; height: 16px;">
                        <span class="text-state-info">
                          <span style="color: #52BC47; margin-left: 4px; margin-right: 4px;">连接</span>
                          <hite-tooltip effect="dark" :content="connectedCount" placement="top">
                            <span class="text-state-count">{{ connectedCount }}</span>
                          </hite-tooltip>
                        </span>
                      </div>
                      <div class="count-item">
                        <img src="@static/images/widget/wd-port-electric-off.svg" style="width: 16px; height: 16px;">
                        <span class="text-state-info">
                          <span style="color: #9B9B9B; margin-left: 4px; margin-right: 4px;">断开</span>
                          <hite-tooltip effect="dark" :content="disconnectedCount" placement="top">
                            <span class="text-state-count">{{ disconnectedCount }}</span>
                          </hite-tooltip>
                        </span>
                      </div>
                    </div>
                    <div class="text-ellipsis-row">
                      <div class="count-item">
                        <img src="@static/images/widget/wd-port-electric-disabled.svg" style="width: 16px; height: 16px;">
                        <span class="text-state-info">
                          <span style="color: #F84040; margin-left: 4px; margin-right: 4px;">禁用</span>
                          <hite-tooltip effect="dark" :content="disabledCount" placement="top">
                            <span class="text-state-count">{{ disabledCount }}</span>
                          </hite-tooltip>
                        </span>
                      </div>
                      <div class="count-item" v-if="unknownCount > 0">
                        <img src="@static/images/widget/wd-port-electric-unknown.svg" style="width: 16px; height: 16px;">
                        <span class="text-state-info">
                          <span style="color: #9B9B9B; margin-left: 4px; margin-right: 4px;">未知</span>
                          <hite-tooltip effect="dark" :content="unknownCount" placement="top">
                            <span class="text-state-count">{{ unknownCount }}</span>
                          </hite-tooltip>
                        </span>
                      </div>
                    </div>
                  </div>
                  <span class="more-status" @click="openHiddenPortDialog" v-if="showMore">
                    <span style="color: var(--basic-font-color); margin-right: 4px;">更多</span><span>{{ hiddenCount }}</span>
                  </span>
                </div>
              </div>
            </div>
          </template>
        </div>
      </section>
      <div class="html-canvas" ref="htmlCanvas" v-else>
        <div class="chart-section">
          <div class="chart-main">
            <template v-for="colIndex in Math.floor((htmlData.length + 1) / 2)">
              <div :class="['main-col-item', { 'two-items': 2*(colIndex-1) + 2 <= htmlData.length }]" :key="colIndex">
                <template v-for="(item, index) in htmlData.slice(2*(colIndex-1), 2*(colIndex-1)+2)">
                  <div class="port-node port-node-top" :key="2*(colIndex-1)+ index" v-if="index % 2 == 0"
                      @mouseenter="popTooltip(item, $event)" @mousemove="tooltipMove(item, $event)" @mouseleave="closeTooltip(item, $event)" @contextmenu.prevent="openMenu(item, $event)">
                    <div class="node-index">{{ 2 * (colIndex - 1) + index + 1 }}</div>
                    <div class="node-icon" style="width: 40px; height: 40px; position: relative;">
                      <svg-icon :icon-class="item.img"
                                style="width: 100%; height: 100%; vertical-align: middle;"></svg-icon>
                      <div class="unknown-symbol" v-if="item.isUnknownState">
                        <i class="unknown-symbol-icon">?</i>
                      </div>
                    </div>
                  </div>
                  <div class="port-node port-node-bottom" :key="2*(colIndex-1)+ index" v-if="index % 2 != 0"
                       @mouseover="popTooltip(item, $event)" @mousemove="tooltipMove(item, $event)" @mouseleave="closeTooltip(item, $event)" @contextmenu.prevent="openMenu(item, $event)">
                    <div class="node-icon" style="width: 40px; height: 40px; position: relative;">
                      <svg-icon :icon-class="item.img"
                                style="width: 100%; height: 100%; vertical-align: middle; transform: rotate(180deg);"></svg-icon>
                      <div class="unknown-symbol" v-if="item.isUnknownState">
                        <i class="unknown-symbol-icon">?</i>
                      </div>
                    </div>
                    <div class="node-index">{{ 2 * (colIndex - 1) + index + 1 }}</div>
                  </div>
                </template>
              </div>
            </template>
          </div>
        </div>
        <div class="detail-section">
          <div class="sum-wrapper-flex-wrapper">
            <div class="sum-wrapper-flex">
              <div class="sum-item">
                <label>
                  厂商：
                </label>
                <span class="text-ellipsis">
                  <hite-enum v-model="form.baseInfo.manufacturer" enum="network_manufacturer"/>
                </span>
              </div>
              <div class="sum-item">
                <label>
                  序列号：
                </label>
                <hite-tooltip effect="dark" :content="form.baseInfo.serialNumber" placement="top">
                  <span class="text-ellipsis">
                    {{ form.baseInfo.serialNumber }}
                  </span>
                </hite-tooltip>
              </div>
            </div>
            <div class="sum-wrapper-flex">
              <div class="sum-item">
                <label>
                  MAC地址：
                </label>
                <hite-tooltip effect="dark" :content="form.baseInfo.mac" placement="top">
                  <span class="text-ellipsis">
                    {{ form.baseInfo.mac }}
                  </span>
                </hite-tooltip>
              </div>
              <div class="sum-item">
                <label>
                  型号：
                </label>
                <hite-tooltip effect="dark" :content="form.baseInfo.model" placement="top">
                  <span class="text-ellipsis">
                    {{ form.baseInfo.model }}
                  </span>
                </hite-tooltip>
              </div>
            </div>
            <div class="sum-wrapper-status">
              <div class="sum-rows-item">
                <label>
                  状态：
                </label>
                <div class="text-ellipsis-wrapper">
                  <div class="text-ellipsis-row">
                    <div class="count-item">
                      <img src="@static/images/widget/wd-port-electric-connect.svg" style="width: 16px; height: 16px;">
                      <span class="text-state-info">
                        <span style="color: #52BC47; margin-left: 4px; margin-right: 4px;">连接</span>
                        <hite-tooltip effect="dark" :content="connectedCount" placement="top">
                          <span class="text-state-count">{{ connectedCount }}</span>
                        </hite-tooltip>
                      </span>
                    </div>
                    <div class="count-item">
                      <img src="@static/images/widget/wd-port-electric-off.svg" style="width: 16px; height: 16px;">
                      <span class="text-state-info">
                        <span style="color: #9B9B9B; margin-left: 4px; margin-right: 4px;">断开</span>
                        <hite-tooltip effect="dark" :content="disconnectedCount" placement="top">
                          <span class="text-state-count">{{ disconnectedCount }}</span>
                        </hite-tooltip>
                      </span>
                    </div>
                  </div>
                  <div class="text-ellipsis-row">
                    <div class="count-item">
                      <img src="@static/images/widget/wd-port-electric-disabled.svg" style="width: 16px; height: 16px;">
                      <span class="text-state-info">
                        <span style="color: #F84040; margin-left: 4px; margin-right: 4px;">禁用</span>
                        <hite-tooltip effect="dark" :content="disabledCount" placement="top">
                          <span class="text-state-count">{{ disabledCount }}</span>
                        </hite-tooltip>
                      </span>
                    </div>
                    <div class="count-item" v-if="unknownCount > 0">
                      <img src="@static/images/widget/wd-port-electric-unknown.svg" style="width: 16px; height: 16px;">
                      <span class="text-state-info">
                        <span style="color: #9B9B9B; margin-left: 4px; margin-right: 4px;">未知</span>
                        <hite-tooltip effect="dark" :content="unknownCount" placement="top">
                          <span class="text-state-count">{{ unknownCount }}</span>
                        </hite-tooltip>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <hite-dialog title="未显示的端口数据" :visible.sync="dialogHiddenPortVisible" width="700" @close="closeHiddenPortDialog">
      <div class="dialog-wrapper">
        <div class="dialog-table" style="padding: 10px 26px 10px 26px; max-height: 500px; overflow: auto;">
          <hite-static-table ref="hiddenPortTable" v-model="hiddenPortTableData" :config="hiddenPortTableConfig">
            <template v-slot:row="data">
              <hite-enum
                v-if="data.column.name === 'ifAdminStatus'"
                :class="getTramAlarmStatusColor(data.row.ifAdminStatus)"
                :value="data.row.ifAdminStatus"
                enum="port_admin_status"
              ></hite-enum>
              <hite-enum
                v-if="data.column.name === 'ifOperStatus'"
                :class="getTramAlarmStatusColor(data.row.ifOperStatus)"
                :value="data.row.ifOperStatus"
                enum="port_status"
              ></hite-enum>
            </template>
          </hite-static-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeHiddenPortDialog">关闭</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="修改Vlan" :visible.sync="dialogEditVlanVisible" width="560px" height="336px" @close="closeEditVlanDialog">
      <div class="dialog-wrapper">
        <hite-form :model="editPortForm" :rules="editPortRules" label-position="left" label-width="80px"
          ref="editVlanForm" class="dialog-form">
          <hite-row>
            <hite-form-item label="Vlan" prop="value">
              <hite-input v-model="editPortForm.value" />
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeEditVlanDialog">取消</hite-button>
        <hite-button :loading="vlanCfmBtnLoading" @click="confirmEditVlan" :disabled="editPortForm.currItem == null || (editPortForm.value == editPortForm.currItem.vlan)">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="修改端口描述" :visible.sync="dialogEditDescVisible" width="560px" height="336px" @close="closeEditDescDialog">
      <div class="dialog-wrapper">
        <hite-form :model="editPortForm" :rules="editPortRules" label-position="left" label-width="80px"
          ref="editDescForm" class="dialog-form">
          <hite-row>
            <hite-form-item label="端口描述">
              <hite-input v-model="editPortForm.value" type="textarea" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeEditDescDialog">取消</hite-button>
        <hite-button :loading="descCfmBtnLoading" @click="confirmEditDesc" :disabled="editPortForm.currItem == null || (editPortForm.value == editPortForm.currItem.description)">确定</hite-button>
      </div>
    </hite-dialog>
    <select-credetial-dialog
      v-if="selCredDialogCfg.visible"
      :visible="selCredDialogCfg.visible"
      :options="selCredDialogCfg.options"
      :portData="selCredDialogCfg.portData"
      :type="selCredDialogCfg.type"
      @confirm="confirmSelCredDialog"
      @close="closeSelCredDialog"
    />
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency"
                 @beep="repaintChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>

    <position-tooltip key="detail-tooltip" :show="show" :x="x" :y="y" :offsetX="offsetX" :offsetY="offsetY">
      <div class="html-port-detail-tooltip" ref="htmlPortDetailTooltip">
      </div>
    </position-tooltip>

    <position-tooltip
      key="contextMenu"
      :show="contextMenuProps.visible"
      :x="contextMenuProps.x"
      :y="contextMenuProps.y"
      :offsetX="6"
      :offsetY="6"
    >
      <hite-context-menu-list
        :options="contextMenuProps.options"
        @click="handleContextMenuClick"
      />
    </position-tooltip>
  </div>
</template>

<script>
import widgetService from '@/api/home/widget/widgetService.js';
import G6 from "@antv/g6";
import portEvent from "./g6Assets/portEvent";
import errNotice from "@/app/home/components/err-notice/index.vue"
import devicePanelService from "@/api/dev/devicePanelService.js";
import onThemeChanged from "@/app/home/mixins/onThemeChanged.js"
import resourceService from "@/api/cmdb/resourceService.js";
import PositionTooltip from "@/app/components/positionTooltip/index.vue"
import { getArray, copyObject } from "@/utils/index";

import SelectCredetialDialog from './components/selectCredetialDialog/index.vue';
import { fetchCredentials, securityConfig, refreshAll } from "./utils/request";
import {
  getSelCredDialogCfg,
  getSecurityConfigParams,
  getContextMenuProps,
  getParamsByOtherCredential,
} from "./utils/config";
import { EDIT_VLAN, EDIT_PORT_STATUS } from "./utils/constant";

export default {
  name: 'panelChart',
  components: {
    errNotice,
    SelectCredetialDialog,
    PositionTooltip
  },
  mixins: [portEvent,onThemeChanged],
  props: {
    settingData: {
      type: Object
    }
  },
  data() {
    return {
      form: {
        baseInfo: {
          portList: [],
          mac: '',
          manufacturer: '',
          model: '',
          serialNumber: ''
        },
        panel: {
          background: '',
          detailModelList: [],
          width: 400,
          height: 400,
          shardPercent: 50,
          shardType: 1,
          showType: 3,
          fontColor: '#FFFFFF',
          portIcon: {},
        }
      },
      graph: null,
      graphData: {nodes: []},
      htmlData: [],
      // htmlTooltipData: {},
      ifAdminStatusOn: 0,
      ifAdminStatusOff: 0,
      operStatusOn: 0,
      operStatusOff: 0,
      connectedCount: 0,
      disconnectedCount: 0,
      disabledCount: 0,
      unknownCount: 0,
      hiddenCount: 0,
      backgroundImg: '',
      mountNodeId: this.randomName(12),
      isBeeper: false,
      zoom: 1,
      showMore: false,
      ifIndexList: [],
      dialogHiddenPortVisible: false,
      hiddenPortTableConfig: {
        selectMode: 'null',
        height: 480,
        columns:[
          { name: "index", label: "端口索引", width: 100 },
          { name: "name", label: "端口名称", width: 100 },
          { name: "portType", label: "端口类型", type: 'enum', options: [{label: '电口', value: 1}, {label: '光口', value: 2},{label: '光电混合', value: 3}], width: 100 },
          { name: "slotIndex", label: "插槽", width: 100 },
          { name: "ifAdminStatus", label: "管理状态", type: "template", enum: "port_admin_status", width: 100 },
          { name: "ifOperStatus", label: "运行状态", type: "template", enum: "port_status", width: 100 },
        ],
      },
      hiddenPortTableData: [],
      dialogEditVlanVisible: false,
      dialogEditDescVisible: false,
      editPortForm: {
        resourceId: this.settingData.resourceId,
        portIndex: null,
        type: '', // alias 端口描述; vlan vlan; adminStatus 管理状态
        value: '',
        currItem: null
      },
      editPortRules: {
        value: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ]
      },
      show: false,
      x: 0,
      y: 0,
      offsetX: 0,
      offsetY: 0,
      contextMenuProps: getContextMenuProps(),
      selCredDialogCfg: getSelCredDialogCfg(),
      vlanCfmBtnLoading: false,
      descCfmBtnLoading: false,
      loading: false,
      loadingTimer: {
        timer: null,
        lock: false,
        count: 0
      },
    }
  },
  computed: {
    panelWidth() {
      if (this.form.panel.shardType == 1 || this.form.panel.shardType == 3) {
        return this.form.panel.width
      } else {
        return this.form.panel.width * this.form.panel.shardPercent / 100
      }
    },
    panelHeight() {
      if (this.form.panel.shardType == 1 || this.form.panel.shardType == 3) {
        return this.form.panel.height * this.form.panel.shardPercent / 100
      } else {
        return this.form.panel.height
      }
    },
  },
  mounted() {
    this.init()

    // 添加点击其他地方时关闭菜单的事件监听
    document.addEventListener("click", this.closeContextMenu);
  },
  beforeDestroy() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.resetLoadingTimer()
    if (this.graph) {
      this.graph = null;
    }

    // 组件销毁时移除事件监听
    document.removeEventListener("click", this.closeContextMenu);
  },
  methods: {
    init() {
      this.$setThemeChangeCallbackName('repaintG6')
      this.getPortPanelData().then(() => {
        if (this.form.panel != null) {
          this.processPanelData()
          this.initG6()
        } else {
          this.processHtmlData()
        }
        this.isBeeper = true
      })
    },
    initG6() {
      if (this.graph) {
        this.graph.destroy();
      }
      this.graph = new G6.Graph({
        container: this.mountNodeId, // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
        width: this.panelWidth,
        height: this.panelHeight,
        linkCenter: true,
      });
      this.graph.data(this.graphData)
      this.graph.render()
      this.graph.zoom(this.zoom, { x: (this.panelWidth) / 2, y: (this.panelHeight) / 2 })
      this.initPortEvent({
        openContextMenu: this.openContextMenu,
      });
    },
    openContextMenu(args = {}) {
      const { data, x, y } = args;
      const options = [];

      if (data.ifAdminStatus == 1) {
        options.push({ label: "端口禁用", value: "ifAdminStatusStop", data });
      } else if (data.ifAdminStatus == 2) {
        options.push({ label: "端口启用", value: "ifAdminStatusStart", data });
      }

      options.push({ label: "修改Vlan", value: "editVlan", data });
      options.push({ label: "修改端口描述", value: "editDesc", data });
      options.push({ label: "刷新全部端口", value: "refreshAll", data });

      this.contextMenuProps.visible = true;
      this.contextMenuProps.x = x;
      this.contextMenuProps.y = y;
      this.contextMenuProps.options = options;
    },
    closeContextMenu() {
      this.contextMenuProps = getContextMenuProps();
    },
    async handleContextMenuClick({ item }) {
      const { value, data } = item;

      if (["ifAdminStatusStop", "ifAdminStatusStart"].includes(value)) {
        this.handlePortStatusChange({ item: data, operationType: value });
      } else if (value === "editVlan") {
        this.editPortForm.type = "vlan";
        this.editPortForm.portIndex = data.index;
        this.editPortForm.value = data.vlan;
        this.editPortForm.currItem = data;
        this.dialogEditVlanVisible = true;
      } else if (value === "editDesc") {
        this.editPortForm.type = "alias";
        this.editPortForm.portIndex = data.index;
        this.editPortForm.value = data.description;
        this.editPortForm.currItem = data;
        this.dialogEditDescVisible = true;
      } else if (value === "refreshAll") {
        const resourceId = this.settingData.resourceId;
        // 刷新全部端口
        const { success, message } = await refreshAll({ resourceId });

        if (success) {
          this.$message.success("刷新成功");
          this.repaintChart();
        } else {
          this.$message.error(message);
        }
      }
    },
    repaintChart() {
      this.getPortPanelData().then(() => {
        if (this.form.panel != null) {
          this.processPanelData()
          this.repaintG6WidthData()
        } else {
          this.processHtmlData()
        }
      })
    },
    resetLoadingTimer() {
      if (this.loadingTimer.timer) {
        clearTimeout(this.loadingTimer.timer);
      }
      this.loadingTimer.timer = null
      this.loadingTimer.lock = false
      this.loadingTimer.count = 0
    },
    comparePortStatus(portIndex, value, portType, loadingTimer) {
      return new Promise((resolve, reject) => {
        if(loadingTimer) {
          loadingTimer.lock = true
          loadingTimer.count++
        }
        this.getPortPanelData().then(() => {
          if(loadingTimer) {
            loadingTimer.lock = false
          }
          const ele = this.form.baseInfo.portList.find(ele => ele.index === portIndex)
          if(ele && ele.index === portIndex) {
            if(ele.ifAdminStatus === value) {
              resolve(true)
            }
          }
          resolve(false)
        }).catch((err) => {
          reject(err)
        })
      })
    },
    closeEditVlanDialog() {
      this.editPortForm.type = ''
      this.editPortForm.portIndex = null
      this.editPortForm.value = null
      this.editPortForm.currItem = null
      this.dialogEditVlanVisible = false
      this.vlanCfmBtnLoading = false;
    },
    confirmEditVlan() {
      this.$refs.editVlanForm.validate(valid => {
        if (valid) {
          this.handleEditVlan({ editPortForm: this.editPortForm });
        } else {
          return false
        }
      })
    },
    async handleEditVlan(args = {}) {
      const { editPortForm } = args;
      const { resourceId } = this.settingData;

      // 查询资源凭据
      const credentialRes = await fetchCredentials({ resourceId });

      if (!credentialRes.success) {
        return this.$errorTip(credentialRes.message);
      } else if (credentialRes.credentialsCount === 0) {
        return this.$errorTip("请先配置资源访问凭据");
      }

      // 如果只有snmp协议，直接调用接口去开关端口
      if (credentialRes.onlySnmp) {
        // 直接调用接口去开关端口
        this.updateVlanBySnmp({ editPortForm: copyObject(editPortForm) });
      } else {
        // 弹出选择凭据对话框，选择凭据后调用接口去开关端口
        this.openSelCredDialog({
          options: credentialRes.credentialOptions,
          portData: editPortForm.currItem,
          type: EDIT_VLAN,
        });
      }
    },
    updateVlanBySnmp(args = {}) {
      const { editPortForm } = args;
      this.closeEditVlanDialog();

      this.vlanCfmBtnLoading = true;
      resourceService.updatePort(editPortForm).then(res => {
        if (res.status === 200) {
          this.$message({
            message: '修改Vlan成功',
            type: 'success'
          });
          this.repaintChart();
        } else {
          this.$errorTip('修改Vlan失败:' + res.message);
        }
      })
      .finally(() => {
        this.vlanCfmBtnLoading = false;
      });
    },
    closeEditDescDialog() {
      this.editPortForm.type = ''
      this.editPortForm.portIndex = null
      this.editPortForm.value = ''
      this.editPortForm.currItem = null
      this.dialogEditDescVisible = false
      this.descCfmBtnLoading = false;
    },
    confirmEditDesc() {
      this.$refs.editDescForm.validate(valid => {
        if (valid) {
          this.descCfmBtnLoading = true;
          resourceService.updatePort(this.editPortForm).then(res => {
            if (res.status === 200) {
              this.closeEditDescDialog()
              this.$message({
                message: '修改端口描述成功',
                type: 'success'
              });
              this.repaintChart();
            } else {
              this.$errorTip('修改端口描述失败:' + res.message);
            }
          })
          .finally(() => {
            this.descCfmBtnLoading = false;
          });
        } else {
          return false
        }
      })
    },
    getPortPanelData() {
      return widgetService.queryWidgetByName.call(this, 'port_panel', {
        resourceId: this.settingData.resourceId,
        config: this.settingData,
      }).then(res => {
        if (res.status == 200) {
          this.form = res.data[0]
          if(this.form.baseInfo.portList && this.form.baseInfo.portList.length > 0) {
            this.form.baseInfo.portList.forEach(item => {
              if(item.type === '电口') {
                item.portType = 1
              } else if(item.type === '光口') {
                item.portType = 2
              }
            })
          }
          this.zoom = (this.form.panel?.scalingRate / 100) || 1
          this.backgroundImg = this.form.panel ? this.form.panel.background : ''
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })
    },
    processPanelData() {
      this.ifIndexList = []
      const portList = this.form.baseInfo.portList || []
      const purePortList = portList.filter(portItem => this.filterPurePort(portItem))
      const pcbPortList = portList.filter(portItem => this.filterPcbPort(portItem))
      let portItemIndex = 0
      this.connectedCount = 0
      this.disconnectedCount = 0
      this.disabledCount = 0
      this.unknownCount = 0
      this.hiddenCount = 0
      this.graphData.nodes = []
      this.form.panel.detailModelList.forEach((dm, index) => {
        let portData = null
        if((dm.type == 1 || dm.type == 2 || dm.type == 3) && purePortList && purePortList.length >= portItemIndex + 1) {
          portData = purePortList[portItemIndex]
          portData.key = portData.id + this.randomName(6)
          this.ifIndexList.push(portData.ifIndex)
          this.graphData.nodes.push({
            id: dm.id + '',
            label: dm.num,
            type: "port-node",
            direction: dm.direction,
            x: dm.x,
            y: dm.y,
            portType: dm.type,
            portData: portData,
            panel: this.form.panel,
            portAlias: dm.portAlias,
          })
          portItemIndex++
        } else if (dm.type == 4) {
          const slot = this.form.slots && this.form.slots.find(slot => slot.slotIndex == dm.num && slot.model != null && slot.model !== '')
          let img = ''
          let pcb = null
          if(slot && this.form.panel && this.form.panel.panelBoardsModelList) {
            pcb = this.form.panel.panelBoardsModelList.find(item => item.model === slot.model)
            if(pcb) {
              img = pcb.background
            }
          }
          this.graphData.nodes.push({
            id: dm.id + '',
            label: dm.num,
            type: "port-node",
            direction: dm.direction,
            x: dm.x,
            y: dm.y,
            portType: dm.type,
            pcbSlotImg: img,
            pcbSlotWidth: dm.width,
            pcbSlotHeight: dm.height,
            panel: this.form.panel,
            portAlias: dm.portAlias,
          })
          if(slot && pcb) {
            // let pcbElectricIndex = -1
            // let pcbOpticalIndex = -1
            // let pcbHybridIndex = -1
            let pcbIndex = -1
            slot.ports.forEach(port => {
              const pcbData = this.findPcbDataByIfIndex(port, pcbPortList)
              if(pcbData) {
                let portData = pcbData
                portData.key = portData.id + this.randomName(6)
                let portInfo = null
                if(portData.portType == 1 || portData.portType == 2 || portData.portType == 3) {
                  portInfo = pcb.detailModelList.find((model, index) => {
                    let flag = index > pcbIndex
                    if(flag) {
                      pcbIndex = index
                    }
                    return flag
                  })
                }
                if(portInfo) {
                  this.ifIndexList.push(portData.ifIndex)
                  let portX = 0
                  let portY = 0
                  if (dm.direction == 1) {
                    portX = dm.x - dm.width / 2 + portInfo.x
                    portY = dm.y - dm.height / 2 + portInfo.y
                  } else if (dm.direction == 2) {
                    portX = dm.x - dm.height / 2 + dm.height - portInfo.y
                    portY = dm.y - dm.width / 2 + portInfo.x
                  } else if (dm.direction == 3) {
                    portX = dm.x - dm.width / 2 + dm.width - portInfo.x
                    portY = dm.y - dm.height / 2 + dm.height - portInfo.y
                  } else if (dm.direction == 4) {
                    portX = dm.x - dm.height / 2 + portInfo.y
                    portY = dm.y - dm.width / 2 + dm.width - portInfo.x
                  }

                  this.graphData.nodes.push({
                    id: dm.id + '_' + portInfo.id,
                    label: portInfo.num,
                    type: "port-node",
                    direction: portInfo.direction,
                    x: portX,
                    y: portY,
                    slotData: dm,
                    portType: portInfo.type,
                    portData: portData,
                    pcb: pcb,
                    panel: this.form.panel,
                    portAlias: portInfo.portAlias,
                  })
                }
              }

            })
          }
        } else {
          if (this.settingData.showSpace) {
            this.graphData.nodes.push({
              id: dm.id + '',
              label: index + 1,
              type: "port-node",
              direction: dm.direction,
              x: dm.x,
              y: dm.y,
              blankNode: true,
              portType: dm.type,
              portData: null
            })
          }
        }
      })
      if(portList.length > this.ifIndexList.length) {
        this.showMore = true
        this.hiddenCount = portList.length - this.ifIndexList.length
      } else {
        this.showMore = false
      }
      if (portList.length > 0) {
        portList.forEach(e => {
          if (e.ifAdminStatus == 1) { // 启用
            if (e.ifOperStatus == 1) { // 连接
              this.connectedCount++
            } else if (e.ifOperStatus == 2) { // 未连接
              this.disconnectedCount++
            } else {
              this.unknownCount++
            }
          } else if (e.ifAdminStatus == 2) { // 禁用
            this.disabledCount++
          } else {
            this.unknownCount++
          }

        })
      }
    },
    filterPurePort(portItem) {
      if(portItem.slotIndex == null || portItem.slotIndex === '' || portItem.panelBoardsModel == null || portItem.panelBoardsModel === '' || !this.form.panel.detailModelList) {
        return true
      }
      const findModel = this.form.panel.detailModelList.find(d => d.num === portItem.slotIndex && d.type === 4)
      if(findModel) {
        if(this.form.panel.panelBoardsModelList && this.form.panel.panelBoardsModelList.findIndex(item => item.model === portItem.panelBoardsModel) >= 0) {
          return false
        }
        return true
      } else {
        return true
      }
    },
    filterPcbPort(portItem) {
      if(portItem.slotIndex != null && portItem.slotIndex !== '' && portItem.panelBoardsModel != null && portItem.panelBoardsModel !== '' && this.form.panel.detailModelList) {
        const findModel = this.form.panel.detailModelList.find(d => d.num === portItem.slotIndex && d.type === 4)
        if(findModel) {
          if(this.form.panel.panelBoardsModelList && this.form.panel.panelBoardsModelList.findIndex(item => item.model === portItem.panelBoardsModel) >= 0) {
            return true
          }
          return false
        } else {
          return false
        }
      }
    },
    findPcbDataByIfIndex(ifIndex, pcbPortList) {
      const ret = pcbPortList.find(ele => ele.ifIndex === ifIndex)
      return ret
    },
    processHtmlData() {
      const portList = this.form.baseInfo.portList || []
      this.htmlData = []
      this.connectedCount = 0
      this.disconnectedCount = 0
      this.disabledCount = 0
      this.unknownCount = 0
      const portListLen = portList.length
      for (let i = 0; i < portListLen; i++) {
        const portItem = portList[i]
        if(portItem.portType === 1) {
          let img = 'wd-port-panel-electric-working'
          let isUnknownState = false
          if (portItem.ifAdminStatus == 1) { // 启用
            if (portItem.ifOperStatus == 1) { // 连接
              img = 'wd-port-panel-electric-working'
            } else if (portItem.ifOperStatus == 2) { // 未连接
              img = 'wd-port-panel-electric-notWorking'
            } else {
              img = 'wd-port-panel-electric-notWorking'
              isUnknownState = true
            }
          } else if (portItem.ifAdminStatus == 2) { // 禁用
            img = 'wd-port-panel-electric-shutDown'
          } else {
            img = 'wd-port-panel-electric-notWorking'
            isUnknownState = true
          }

          const bwUsage = this.__toFixed({ value: portItem.bwUsage, isSigFigValue: true, defaultValue: "" })
          this.htmlData.push({...portItem, img: img, bwUsage, isUnknownState: isUnknownState, key: portItem.id + this.randomName(6), typeKey: 1})
        } else if(portItem.portType === 2) {
          let img = 'wd-port-panel-optical-working'
          let isUnknownState = false
          if (portItem.ifAdminStatus == 1) { // 启用
            if (portItem.ifOperStatus == 1) { // 连接
              img = 'wd-port-panel-optical-working'
            } else if (portItem.ifOperStatus == 2) { // 未连接
              img = 'wd-port-panel-optical-notWorking'
            } else {
              img = 'wd-port-panel-optical-notWorking'
              isUnknownState = true
            }
          } else if (portItem.ifAdminStatus == 2) { // 禁用
            img = 'wd-port-panel-optical-shutDown'
          } else {
            img = 'wd-port-panel-optical-notWorking'
            isUnknownState = true
          }
          const bwUsage = this.__toFixed({ value: portItem.bwUsage, isSigFigValue: true, defaultValue: "" })
          this.htmlData.push({...portItem, img: img, bwUsage, isUnknownState: isUnknownState, key: portItem.id + this.randomName(6), typeKey: 2})
        }
      }

      if (portList.length > 0) {
        portList.forEach(e => {
          if (e.ifAdminStatus == 1) { // 启用
            if (e.ifOperStatus == 1) { // 连接
              this.connectedCount++
            } else if (e.ifOperStatus == 2) { // 未连接
              this.disconnectedCount++
            } else {
              this.unknownCount++
            }
          } else if (e.ifAdminStatus == 2) { // 禁用
            this.disabledCount++
          } else {
            this.unknownCount++
          }

        })
      }
    },
    repaintG6WidthData() {
      this.graph.data(this.graphData)
      this.graph.render()
    },
    repaintG6() {
      this.graph && this.graph.render()
    },
    popTooltip(item, e) {
      let html = this.getHtmlTooltipText(item)
      this.$refs.htmlPortDetailTooltip.innerHTML = html
      this.x = e.clientX
      this.y = e.clientY
      this.offsetX = 10
      this.offsetY = 10
      this.show = true
      if (this.timer) clearTimeout(this.timer);
      this.timer = window.setTimeout(() => {
        this.timer = null;
        devicePanelService.getPortData(this.settingData.resourceId, item.index).then(res => {
          if (res.status == 200) {
            const data = res.data
            let portData = {}
            if (item.typeKey == 1) { // 电口
              // portData = {...model.portData, ...{ifSpeed: data.ifSpeed}, ...{bwUsage: data.bwUsage}, ...{flowRate: data.flowRate}, ...{per: data.per}, ...{ber: data.ber}}
              portData = {...item}
              if (data.ifSpeed != undefined) {
                portData.ifSpeed = data.ifSpeed
              }
              if (data.bwUsage != undefined) {
                portData.bwUsage = data.bwUsage
              }
              if (data.flowRate != undefined) {
                portData.flowRate = data.flowRate
              }
              if (data.per != undefined) {
                portData.per = data.per
              }
              if (data.ber != undefined) {
                portData.ber = data.ber
              }
            } else if (item.typeKey == 2) { // 光口
              // portData = {...model.portData, ...{bitRate: data.bitRate}, ...{txPowerBm: data.txPowerBm}, ...{rxPowerBm: data.rxPowerBm}, ...{temperature: data.temperature}}
              portData = {...item}
              if (data.bitRate != undefined) {
                portData.bitRate = data.bitRate
              }
              if (data.txPowerBm != undefined) {
                portData.txPowerBm = data.txPowerBm
              }
              if (data.rxPowerBm != undefined) {
                portData.rxPowerBm = data.rxPowerBm
              }
              if (data.temperature != undefined) {
                portData.temperature = data.temperature
              }
            } else if (item.typeKey == 3) {
              portData = {...item}
              if (item.type == '电口') {
                if (data.ifSpeed != undefined) {
                  portData.ifSpeed = data.ifSpeed
                }
                if (data.bwUsage != undefined) {
                  portData.bwUsage = data.bwUsage
                }
                if (data.flowRate != undefined) {
                  portData.flowRate = data.flowRate
                }
                if (data.per != undefined) {
                  portData.per = data.per
                }
                if (data.ber != undefined) {
                  portData.ber = data.ber
                }
              } else if (item.type == '光口') {
                if (data.bitRate != undefined) {
                  portData.bitRate = data.bitRate
                }
                if (data.txPowerBm != undefined) {
                  portData.txPowerBm = data.txPowerBm
                }
                if (data.rxPowerBm != undefined) {
                  portData.rxPowerBm = data.rxPowerBm
                }
                if (data.temperature != undefined) {
                  portData.temperature = data.temperature
                }
              }
            }
            html = this.getHtmlTooltipText(portData)
            this.$refs.htmlPortDetailTooltip.innerHTML = html
          }
        })
      }, 5000)
    },
    tooltipMove(item, e) {
      this.x = e.clientX
      this.y = e.clientY
    },
    getHtmlTooltipText(item) {
      let html = ''
      if (item.typeKey == 1 || (item.typeKey == 3 && item.type == '电口')) { // 电口
        html = `
            <ul>
              <li>
                <span class="label">端口名称：</span>
                <span class="text">${item.name != null ? item.name : ''}</span>
              </li>
              <li>
                <span class="label">端口索引：</span>
                <span class="text">${item.ifIndex != null ? item.ifIndex : ''}</span>
              </li>
              <li>
                <span class="label">端口描述：</span>
                <span class="text">${item.description != null ? item.description : ''}</span>
              </li>
              <li>
                <span class="label">端口类型：</span>
                <span class="text">${item.type != null ? item.type : ''}</span>
              </li>
              <li>
                <span class="label">Vlans：</span>
                <span class="text">${item.vlan != null ? item.vlan : ''}</span>
              </li>
              <li>
                <span class="label">汇聚口：</span>
                <span class="text">${item.lagId != null ? item.lagId : ''}</span>
              </li>
              <li>
                <span class="label">管理状态：</span>
                <span class="text" style="${item.ifAdminStatus == 1 ? 'color: #52BC47;' : item.ifAdminStatus == 2 ? 'color: #EC3F3F;' : ''}">${item.ifAdminStatus == 1 ? '启用' : item.ifAdminStatus == 2 ? '禁用' : ''}</span>
              </li>
              <li>
                <span class="label">运行状态：</span>
                <span class="text" style="${item.ifOperStatus == 1 ? 'color: #52BC47;' : item.ifOperStatus == 2 ? 'color: #EC3F3F;' : ''}">${item.ifOperStatus == 1 ? '已连接' : item.ifOperStatus == 2 ? '未连接' : ''}</span>
              </li>
              <li>
                <span class="label">带宽：</span>
                <span class="text">${item.ifSpeed != null ? this.changeUnit(item.ifSpeed, item.ifSpeedUnit, 0) : ''}</span>
              </li>
              <li>
                <span class="label">负载：</span>
                <span class="text">${item.bwUsage != null ? this.changeUnit(item.bwUsage, item.bwUsageUnit) : ''}</span>
              </li>
              <li>
                <span class="label">流量速率：</span>
                <span class="text">${item.flowRate != null ? this.changeUnit(item.flowRate, item.flowRateUnit) : ''}</span>
              </li>
              <li>
                <span class="label">丢包率：</span>
                <span class="text">${item.per != null ? this.changeUnit(item.per, item.perUnit) : ''}</span>
              </li>
              <li>
                <span class="label">误码率：</span>
                <span class="text">${item.ber != null ? this.changeUnit(item.ber, item.berUnit) : ''}</span>
              </li>
            </ul>
        `
      } else if (item.typeKey == 2 || (item.typeKey == 3 && item.type == '光口')) { // 光口
        html = `
            <ul>
              <li>
                <span class="label">端口名称：</span>
                <span class="text">${item.name != null ? item.name : ''}</span>
              </li>
              <li>
                <span class="label">端口索引：</span>
                <span class="text">${item.ifIndex != null ? item.ifIndex : ''}</span>
              </li>
              <li>
                <span class="label">端口描述：</span>
                <span class="text">${item.description != null ? item.description : ''}</span>
              </li>
              <li>
                <span class="label">端口类型：</span>
                <span class="text">${item.type != null ? item.type : ''}</span>
              </li>
              <li>
                <span class="label">Vlans：</span>
                <span class="text">${item.vlan != null ? item.vlan : ''}</span>
              </li>
              <li>
                <span class="label">汇聚口：</span>
                <span class="text">${item.lagId != null ? item.lagId : ''}</span>
              </li>
              <li>
                <span class="label">管理状态：</span>
                <span class="text" style="${item.ifAdminStatus == 1 ? 'color: #52BC47;' : item.ifAdminStatus == 2 ? 'color: #EC3F3F;' : ''}">${item.ifAdminStatus == 1 ? '启用' : item.ifAdminStatus == 2 ? '禁用' : ''}</span>
              </li>
              <li>
                <span class="label">运行状态：</span>
                <span class="text" style="${item.ifOperStatus == 1 ? 'color: #52BC47;' : item.ifOperStatus == 2 ? 'color: #EC3F3F;' : ''}">${item.ifOperStatus == 1 ? '已连接' : item.ifOperStatus == 2 ? '未连接' : ''}</span>
              </li>
              <li>
                <span class="label">传输速率：</span>
                <span class="text">${item.bitRate != null ? parseInt(item.bitRate * 100) / 100 + item.bitRateUnit : ''}</span>
              </li>
              <li>
                <span class="label">发送功率：</span>
                <span class="text">${item.txPowerBm != null ? this.changeUnit(item.txPowerBm, item.txPowerBmUnit) : ''}</span>
              </li>
              <li>
                <span class="label">接收功率：</span>
                <span class="text">${item.rxPowerBm != null ? this.changeUnit(item.rxPowerBm, item.rxPowerBmUnit) : ''}</span>
              </li>
              <li>
                <span class="label">温度：</span>
                <span class="text">${item.temperature != null ? this.changeUnit(item.temperature, item.temperatureUnit) : ''}</span>
              </li>
            </ul>
        `
      }
      return html
    },
    closeTooltip(item, e) {
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
      this.show = false
      // this.resetPosition()
    },
    openHiddenPortDialog() {
      const portList = this.form.baseInfo.portList || []
      this.hiddenPortTableData = []
      portList.forEach(item => {
        if(!this.ifIndexList.includes(item.ifIndex)) {
          this.hiddenPortTableData.push(item)
        }
      })
      this.dialogHiddenPortVisible = true
    },
    closeHiddenPortDialog() {
      this.dialogHiddenPortVisible = false
      this.hiddenPortTableData = []
    },
    openMenu(item, e) {
      const x = e.clientX + 10;
      const y = e.clientY + 10;
      this.openContextMenu({ data: item, x, y });
    },
    validatePort(args = {}) {
      const { changingItem } = args;

      return new Promise((resolve) => {
        const portList = getArray(this.form.baseInfo?.portList);
        const { count: enableCount } = portList.reduce(
          (acc, item) => {
            if (item.ifOperStatus == 1) {
              acc.count++;
            }
            return acc;
          },
          { count: 0 }
        );

        const isCurrentEnable = changingItem.ifOperStatus === 1;
        const isOnlyOneEnable = enableCount === 1;
        const currentIsOnlyEnablePort = isCurrentEnable && isOnlyOneEnable;

        resolve({ currentIsOnlyEnablePort });
      });
    },
    async handlePortStatusChange(args = {}) {
      const { item, operationType } = args;

      // 禁用端口时，判断是否是唯一连接口
      if (operationType === "ifAdminStatusStop") {
        const { currentIsOnlyEnablePort } = await this.validatePort({ changingItem: item });

        if (currentIsOnlyEnablePort) {
          return this.$warn("该端口是该设备唯一的连接口，不可禁用！");
        }
      }

      const { resourceId } = this.settingData;

      this.loading = true;
      // 查询资源凭据
      const credentialRes = await fetchCredentials({ resourceId });
      this.loading = false;

      if (!credentialRes.success) {
        return this.$errorTip(credentialRes.message);
      } else if (credentialRes.credentialsCount === 0) {
        return this.$errorTip("请先配置资源访问凭据");
      }

      // 如果只有snmp协议，直接调用接口去开关端口
      if (credentialRes.onlySnmp) {
        // 直接调用接口去开关端口
        this.opPortStatus(item);
      } else {
        // 弹出选择凭据对话框，选择凭据后调用接口去开关端口
        this.openSelCredDialog({
          options: credentialRes.credentialOptions,
          portData: item,
          type: EDIT_PORT_STATUS,
        });
      }
    },
    openSelCredDialog(args = {}) {
      const { options, portData, type } = args;
      this.selCredDialogCfg.visible = true;
      this.selCredDialogCfg.options = options;
      this.selCredDialogCfg.portData = portData;
      this.selCredDialogCfg.type = type;
    },
    closeSelCredDialog() {
      this.selCredDialogCfg = getSelCredDialogCfg();
    },
    confirmSelCredDialog(args = {}) {
      const { credentialObj, portData, type } = args;
      const { protocol } = credentialObj;

      if (type === EDIT_PORT_STATUS) {
        if (protocol === "snmp") {
          // 直接调用接口去开关端口
          this.opPortStatus(portData);
        } else {
          // 其他协议，调用securityConfig接口去开关端口
          this.securityConfig({ portData, credentialObj });
        }
      } else if (type === EDIT_VLAN) {
        if (protocol === "snmp") {
          // 直接调用接口去开关端口
          this.updateVlanBySnmp({ editPortForm: copyObject(this.editPortForm) });
        } else {
          // 其他协议，调用securityConfig接口去开关端口
          this.updateVlanByOtherCredential({ portData, credentialObj });
        }
      }

      this.closeSelCredDialog();
    },
    async securityConfig(args = {}) {
      const { portData, credentialObj } = args;
      const { ifAdminStatus } = portData;
      const title = ifAdminStatus == 1 ? "禁用" : "启用";
      const result = await this.$hiteConfirm(
        "确认" + title + "此端口吗?",
        "提示",
        {
          type: "warning",
        }
      );

      if (result !== "confirm") {
        return;
      }

      const { resourceId } = this.settingData;

      this.loading = true;
      const params = await getSecurityConfigParams({
        ifAdminStatus,
        portData,
        resourceId,
        credentialObj,
      });
      const securityConfigRes = await securityConfig(params);

      if (!securityConfigRes.success || !securityConfigRes.data) {
        this.loading = false;
        return this.$errorTip(securityConfigRes.message);
      } else if (securityConfigRes.data) {
        // 提示成功
        this.$success(securityConfigRes.message);
        // 同步数据到editPortForm，便于后面定时刷新
        this.editPortForm.type = "adminStatus";
        this.editPortForm.portIndex = portData.index;
        this.editPortForm.value = ifAdminStatus == 1 ? 2 : 1;
        this.editPortForm.currItem = portData;
        this.refreshPortStatus({ data: portData });
      }
    },
    async updateVlanByOtherCredential(args = {}) {
      const editPortForm = copyObject(this.editPortForm);
      const { portData, credentialObj } = args;
      const { resourceId } = this.settingData;

      this.closeEditVlanDialog();

      this.loading = true;
      this.vlanCfmBtnLoading = true;
      const params = await getParamsByOtherCredential({
        editPortForm,
        portData,
        resourceId,
        credentialObj,
      });
      const securityConfigRes = await securityConfig(params);
      this.loading = false;
      this.vlanCfmBtnLoading = false;

      if (!securityConfigRes.success || !securityConfigRes.data) {
        return this.$errorTip(securityConfigRes.message);
      } else if (securityConfigRes.data) {
        // 提示成功
        this.$success(securityConfigRes.message);
        this.closeEditVlanDialog();
        this.repaintChart();
      }
    },
    opPortStatus(data) {
      const title = data.ifAdminStatus == 1? '禁用': '启用'
      this.$hiteConfirm('确认'+ title +'此端口吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.editPortForm.type = 'adminStatus'
        this.editPortForm.portIndex = data.index
        this.editPortForm.value = data.ifAdminStatus == 1? 2: 1
        this.editPortForm.currItem = data
        const params = {...this.editPortForm, indicatorName: 'iftable'}
        //调用端口禁用/启用接口
        this.loading = true
        resourceService.updatePort(params).then(res => {
          if (res.status === 200) {
            // 提示成功
            this.$success(res.message);
            this.refreshPortStatus({ data });
          } else {
            this.loading = false
            this.$errorTip('端口' + title + '失败，' + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    opEditVlan(item) {
      this.editPortForm.type = 'vlan'
      this.editPortForm.portIndex = item.index
      this.editPortForm.value = item.vlan
      this.editPortForm.currItem = item
      this.dialogEditVlanVisible = true
    },
    opEditDesc(item) {
      this.editPortForm.type = 'alias'
      this.editPortForm.portIndex = item.index
      this.editPortForm.value = item.description
      this.editPortForm.currItem = item
      this.dialogEditDescVisible = true
    },
    refreshPortStatus({ data }) {
      this.comparePortStatus(
        this.editPortForm.portIndex,
        this.editPortForm.value,
        data.typeKey
      ).then((ret) => {
        if (!ret) {
          this.resetLoadingTimer();
          this.loadingTimer.timer = setInterval(() => {
            if (!this.loadingTimer.lock && this.loadingTimer.count < 60) {
              this.comparePortStatus(
                this.editPortForm.portIndex,
                this.editPortForm.value,
                data.typeKey,
                this.loadingTimer
              )
                .then((ret) => {
                  if (ret) {
                    this.resetLoadingTimer();
                    if (this.form.panel != null) {
                      this.processPanelData();
                      this.repaintG6WidthData();
                    } else {
                      this.processHtmlData();
                    }
                    this.loading = false;
                  }
                })
                .catch(() => {
                  this.resetLoadingTimer();
                  this.loading = false;
                });
            } else if (this.loadingTimer.count >= 60) {
              this.resetLoadingTimer();
              this.loading = false;
            }
          }, 1000);
        } else {
          if (this.form.panel != null) {
            this.processPanelData();
            this.repaintG6WidthData();
          } else {
            this.processHtmlData();
          }
          this.loading = false;
        }
      });
    },
    getTramAlarmStatusColor(status) {
      if (status === 1) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    resetPosition() {
      this.x = 0,
      this.y = 0,
      this.offsetX = 0,
      this.offsetY = 0
    }
  },
}
</script>

<style lang="scss" scoped>
.panelChart-container {
  width: 100%;
  height: 100%;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  position: relative;

  &.html-container {
    min-width: 800px;
  }

  .panel-wrapper {
    width: 100%;
    height: 100%;
    padding: 10px 10px 10px 10px;
    overflow: auto;

    .designer-content {
      .canvas {
        box-sizing: content-box;
        margin: 0 auto;
        overflow: auto;
        border: 1px solid transparent;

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

            > label {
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
    }

    .html-canvas {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;

      .chart-section {
        flex: 1;
        padding: 18px 90px 28px 90px;
        text-align: center;

        .chart-main {
          display: inline-flex;
          flex-wrap: wrap;

          .main-col-item {
            height: 62px;
            width: 40px;

            &.two-items {
              height: 124px;
            }

            .node-index {
              height: 22px;
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              line-height: 22px;
            }
            .unknown-symbol {
              position: absolute;
              width: 100%;
              height: 100%;
              left: 50%;
              top: 50%;
              transform: translate(-50%, -50%);
              text-align: center;
              background: rgba(0,0,0,0.2);
              .unknown-symbol-icon {
                font-size: 20px;
                font-style: normal;
                color: #DEDEDE;
                font-weight: 700;
                line-height: 40px;
                vertical-align: middle;
              }
            }
          }
        }
      }

      .detail-section {
        padding: 2px 16px;
      }
    }

    .sum-wrapper-flex-wrapper {
      padding: 8px;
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

          > label {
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
        .sum-rows-item {
          // display: flex;
          // white-space: nowrap;
          line-height: 26px;

          > label {
            height: 26px;
            line-height: 26px;
            font-size: 14px;
            font-weight: 600;
            color: var(--basic-font-color);
            vertical-align: top;
          }
          .more-status {
            display: inline-block;
            height: 26px;
            line-height: 26px;
            font-size: 14px;
            vertical-align: top;
            cursor: pointer;
          }

          .text-ellipsis-wrapper {
            // flex: 1;
            // overflow: hidden;
            display: inline-block;
            width: 220px;

            .text-ellipsis-row {
              display: flex;
              white-space: nowrap;
              height: 26px;
              line-height: 26px;
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              // white-space: nowrap;
              // text-overflow: ellipsis;

              .count-item {
                flex: 1;
                overflow: hidden;
                display: flex;
                align-items: center;
                .text-state-info {
                  flex: 1;
                  overflow: hidden;
                  display: flex;
                }
                .text-state-count {
                  flex: 1;
                  overflow: hidden;
                  white-space: nowrap;
                  text-overflow: ellipsis;
                }
              }
            }
          }
        }

      }
    }

  }
}
</style>
<style lang="scss">
/* 端口面板tooltip菜单 */
.port-detail-tooltip, .html-port-detail-tooltip {
  padding-top: 8px;
  padding-bottom: 8px;
  padding-left: 18px;
  padding-right: 18px;
  box-shadow: var(--tags-view-custom-menu-box-shadow);
  border-radius: 4px 4px 4px 4px;
  background-color: var(--tags-view-custom-menu-bg);
  z-index: 9999;

  &.html-port-detail-tooltip {
    display: block;
  }

  ul {
    padding-left: 0;
    margin: 0;
  }

  li {
    height: 30px;
    line-height: 30px;
    font-size: 14px;
    font-weight: 400;
    color: var(--basic-font-color);
    text-align: left;
    // cursor: pointer;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    .label {
      text-align: left;
      height: 30px;
      line-height: 30px;
      font-weight: 600;
      white-space: nowrap;
    }

    .text {
      text-align: left;
      height: 30px;
      line-height: 30px;
      font-weight: 400;
      white-space: nowrap;
    }
  }

  li:hover {
    background: var(--tags-view-custom-menu-ul-bg);
  }
}
</style>
