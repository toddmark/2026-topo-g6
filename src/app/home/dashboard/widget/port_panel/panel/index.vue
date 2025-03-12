<template>
  <div :class="['panelChart-container', {'html-container': form.panel == null}]" v-loading="loading">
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
                        <img src="/static/images/widget/wd-port-electric-connect.svg" style="width: 16px; height: 16px;">
                        <span class="text-state-info">
                          <span style="color: #52BC47; margin-left: 4px; margin-right: 4px;">连接</span>
                          <hite-tooltip effect="dark" :content="connectedCount" placement="top">
                            <span class="text-state-count">{{ connectedCount }}</span>
                          </hite-tooltip>
                        </span>
                      </div>
                      <div class="count-item">
                        <img src="/static/images/widget/wd-port-electric-off.svg" style="width: 16px; height: 16px;">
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
                        <img src="/static/images/widget/wd-port-electric-disabled.svg" style="width: 16px; height: 16px;">
                        <span class="text-state-info">
                          <span style="color: #F84040; margin-left: 4px; margin-right: 4px;">禁用</span>
                          <hite-tooltip effect="dark" :content="disabledCount" placement="top">
                            <span class="text-state-count">{{ disabledCount }}</span>
                          </hite-tooltip>
                        </span>
                      </div>
                      <div class="count-item" v-if="unknownCount > 0">
                        <img src="/static/images/widget/wd-port-electric-unknown.svg" style="width: 16px; height: 16px;">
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
                          <img src="/static/images/widget/wd-port-electric-connect.svg" style="width: 16px; height: 16px;">
                          <span class="text-state-info">
                            <span style="color: #52BC47; margin-left: 4px; margin-right: 4px;">连接</span>
                            <hite-tooltip effect="dark" :content="connectedCount" placement="top">
                              <span class="text-state-count">{{ connectedCount }}</span>
                            </hite-tooltip>
                          </span>
                        </div>
                        <div class="count-item">
                          <img src="/static/images/widget/wd-port-electric-off.svg" style="width: 16px; height: 16px;">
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
                          <img src="/static/images/widget/wd-port-electric-disabled.svg" style="width: 16px; height: 16px;">
                          <span class="text-state-info">
                            <span style="color: #F84040; margin-left: 4px; margin-right: 4px;">禁用</span>
                            <hite-tooltip effect="dark" :content="disabledCount" placement="top">
                              <span class="text-state-count">{{ disabledCount }}</span>
                            </hite-tooltip>
                          </span>
                        </div>
                        <div class="count-item" v-if="unknownCount > 0">
                          <img src="/static/images/widget/wd-port-electric-unknown.svg" style="width: 16px; height: 16px;">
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
            <img class="panel-background" :src="'ops/api/v1/icon/download/' + backgroundImg" v-if="backgroundImg" :style="'transform: translate(-50%, -50%) scale(' + zoom * 100 + '%)'">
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
                      {{ form.baseInfo.model }}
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
                          <img src="/static/images/widget/wd-port-electric-connect.svg" style="width: 16px; height: 16px;">
                          <span class="text-state-info">
                            <span style="color: #52BC47; margin-left: 4px; margin-right: 4px;">连接</span>
                            <hite-tooltip effect="dark" :content="connectedCount" placement="top">
                              <span class="text-state-count">{{ connectedCount }}</span>
                            </hite-tooltip>
                          </span>
                        </div>
                        <div class="count-item">
                          <img src="/static/images/widget/wd-port-electric-off.svg" style="width: 16px; height: 16px;">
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
                          <img src="/static/images/widget/wd-port-electric-disabled.svg" style="width: 16px; height: 16px;">
                          <span class="text-state-info">
                            <span style="color: #F84040; margin-left: 4px; margin-right: 4px;">禁用</span>
                            <hite-tooltip effect="dark" :content="disabledCount" placement="top">
                              <span class="text-state-count">{{ disabledCount }}</span>
                            </hite-tooltip>
                          </span>
                        </div>
                        <div class="count-item" v-if="unknownCount > 0">
                          <img src="/static/images/widget/wd-port-electric-unknown.svg" style="width: 16px; height: 16px;">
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
                    {{ form.baseInfo.model }}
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
                        <img src="/static/images/widget/wd-port-electric-connect.svg" style="width: 16px; height: 16px;">
                        <span class="text-state-info">
                          <span style="color: #52BC47; margin-left: 4px; margin-right: 4px;">连接</span>
                          <hite-tooltip effect="dark" :content="connectedCount" placement="top">
                            <span class="text-state-count">{{ connectedCount }}</span>
                          </hite-tooltip>
                        </span>
                      </div>
                      <div class="count-item">
                        <img src="/static/images/widget/wd-port-electric-off.svg" style="width: 16px; height: 16px;">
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
                        <img src="/static/images/widget/wd-port-electric-disabled.svg" style="width: 16px; height: 16px;">
                        <span class="text-state-info">
                          <span style="color: #F84040; margin-left: 4px; margin-right: 4px;">禁用</span>
                          <hite-tooltip effect="dark" :content="disabledCount" placement="top">
                            <span class="text-state-count">{{ disabledCount }}</span>
                          </hite-tooltip>
                        </span>
                      </div>
                      <div class="count-item" v-if="unknownCount > 0">
                        <img src="/static/images/widget/wd-port-electric-unknown.svg" style="width: 16px; height: 16px;">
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
                    <div class="node-icon" style="width: 40px; height: 40px;">
                      <svg-icon :icon-class="item.img"
                                style="width: 100%; height: 100%; vertical-align: middle;"></svg-icon>
                    </div>
                  </div>
                  <div class="port-node port-node-bottom" :key="2*(colIndex-1)+ index" v-if="index % 2 != 0"
                       @mouseover="popTooltip(item, $event)" @mousemove="tooltipMove(item, $event)" @mouseleave="closeTooltip(item, $event)" @contextmenu.prevent="openMenu(item, $event)">
                    <div class="node-icon" style="width: 40px; height: 40px; transform: rotate(180deg);">
                      <svg-icon :icon-class="item.img"
                                style="width: 100%; height: 100%; vertical-align: middle;"></svg-icon>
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
                      <img src="/static/images/widget/wd-port-electric-connect.svg" style="width: 16px; height: 16px;">
                      <span class="text-state-info">
                        <span style="color: #52BC47; margin-left: 4px; margin-right: 4px;">连接</span>
                        <hite-tooltip effect="dark" :content="connectedCount" placement="top">
                          <span class="text-state-count">{{ connectedCount }}</span>
                        </hite-tooltip>
                      </span>
                    </div>
                    <div class="count-item">
                      <img src="/static/images/widget/wd-port-electric-off.svg" style="width: 16px; height: 16px;">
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
                      <img src="/static/images/widget/wd-port-electric-disabled.svg" style="width: 16px; height: 16px;">
                      <span class="text-state-info">
                        <span style="color: #F84040; margin-left: 4px; margin-right: 4px;">禁用</span>
                        <hite-tooltip effect="dark" :content="disabledCount" placement="top">
                          <span class="text-state-count">{{ disabledCount }}</span>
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
        <hite-button @click="confirmEditVlan" :disabled="editPortForm.currItem == null || (editPortForm.value == editPortForm.currItem.vlan)">确定</hite-button>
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
        <hite-button @click="confirmEditDesc" :disabled="editPortForm.currItem == null || (editPortForm.value == editPortForm.currItem.description)">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency"
                 @beep="repaintChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
    
    <position-tooltip :show="show" :x="x" :y="y" :offsetX="offsetX" :offsetY="offsetY">
      <div class="html-port-detail-tooltip" ref="htmlPortDetailTooltip">
      </div>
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

export default {
  name: 'panelChart',
  components: {
    errNotice,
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
          electric: [],
          optical: [],
          hybrid: [],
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
      tooltipPortData: {
        portType: 1,
        data: {}
      },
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
          { name: "portType", label: "端口类型", type: 'enum', options: [{label: '电口', value: 1}, {label: '光口', value: 2},{label: '广电混合', value: 3}], width: 100 },
          { name: "vlan", label: "VLAN", width: 100 },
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
      loading: false,
      loadingTimer: {
        timer: null,
        lock: false,
        count: 0
      }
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
    const menus = document.body.querySelectorAll(".port-panel-context-menu-custom");
    if(menus && menus.length > 0) {
      for(const _menu of menus) {
        _menu.parentNode.removeChild(_menu);
      }
    }
    window.removeEventListener("click", this.hideCustomMenu);
  },
  methods: {
    init() {
      this.$setThemeChangeCallbackName('repaintG6')
      this.initRemoveContextMenu();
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
      const _this = this
      const menu = new G6.Menu({
        className: 'port-panel-context-menu',
        offsetX: 6,
        offsetY: 6,
        itemTypes: ['node'],
        getContent(e) {
          const data = e.item.getModel().portData
          let ul = '<ul class="port-panel-context-menu-ul">'
          if(data.ifAdminStatus != null) {
            const title = data.ifAdminStatus == 1? "端口禁用": "端口启用"
            ul += '<li data-op-type="ifAdminStatus">' + title + '</li>'
          }
          ul += '<li data-op-type="editVlan">修改Vlan</li>' +
            '<li data-op-type="editDesc">修改端口描述</li>' +
            '</ul>'
          return ul
        },
        handleMenuClick(target, item)  {
          const portType = item.getModel().portType
          const opType = target.dataset['opType']
          if (opType != null && opType == 'editVlan') {
            const model = item.getModel()
            _this.editPortForm.type = 'vlan'
            _this.editPortForm.portIndex = model.portData.index
            _this.editPortForm.value = model.portData.vlan
            _this.editPortForm.currItem = model.portData
            _this.dialogEditVlanVisible = true
          } else if (opType != null && opType == 'ifAdminStatus') {
            const model = item.getModel()
            const data = model.portData
            const title = data.ifAdminStatus == 1? '禁用': '启用'
            _this.$hiteConfirm('确认'+ title +'此端口吗?', '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            }).then(() => {
              _this.editPortForm.type = 'adminStatus'
              _this.editPortForm.portIndex = data.index
              _this.editPortForm.value = data.ifAdminStatus == 1? 2: 1
              _this.editPortForm.currItem = model.portData
              const params = {..._this.editPortForm, indicatorName: 'ifstream'}
              //调用端口禁用/启用接口
              _this.loading = true
              resourceService.updatePort(params).then(res => {
                if (res.status === 200) {
                  _this.comparePortStatus(_this.editPortForm.portIndex, _this.editPortForm.value, portType).then(ret => {
                    if(!ret) {
                      _this.resetLoadingTimer()
                      _this.loadingTimer.timer = setInterval(() => {
                        if(!_this.loadingTimer.lock && _this.loadingTimer.count < 60) {
                          _this.comparePortStatus(_this.editPortForm.portIndex, _this.editPortForm.value, portType, _this.loadingTimer).then(ret => {
                            if(ret) {
                              _this.resetLoadingTimer()
                              if (_this.form.panel != null) {
                                _this.processPanelData()
                                _this.repaintG6WidthData()
                              } else {
                                _this.processHtmlData()
                              }
                              _this.loading = false
                            }
                          }).catch(() => {
                            _this.resetLoadingTimer()
                            _this.loading = false
                          })
                        } else if(_this.loadingTimer.count >= 60) {
                          _this.resetLoadingTimer()
                          _this.loading = false
                        }
                      }, 1000)
                    } else {
                      if (_this.form.panel != null) {
                        _this.processPanelData()
                        _this.repaintG6WidthData()
                      } else {
                        _this.processHtmlData()
                      }
                      _this.loading = false
                    }
                  })
                } else {
                  _this.loading = false
                  _this.$errorTip('端口' + title + '失败:' + res.message);
                }
              })
            }).catch(() => {
              _this.$message({
                type: 'info',
                message: '已取消操作'
              })
            })

          } else if (opType != null && opType == 'editDesc') {
            const model = item.getModel()
            _this.editPortForm.type = 'alias'
            _this.editPortForm.portIndex = model.portData.index
            _this.editPortForm.value = model.portData.description
            _this.editPortForm.currItem = model.portData
            _this.dialogEditDescVisible = true
          }
        },
        itemTypes: ['node', 'canvas'],
      });
      this.graph = new G6.Graph({
        container: this.mountNodeId, // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
        width: this.panelWidth,
        height: this.panelHeight,
        linkCenter: true,
        plugins: [menu],
      });
      this.graph.data(this.graphData)
      this.graph.render()
      this.graph.zoom(this.zoom, { x: (this.panelWidth) / 2, y: (this.panelHeight) / 2 })
      this.initPortEvent();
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
          if(portType == 1) {
            const ele = this.form.baseInfo.electric.find(ele => ele.index === portIndex)
            if(ele && ele.index === portIndex) {
              if(ele.ifAdminStatus === value) {
                resolve(true)
              }
            }
          } else if(portType == 2) {
            const ele = this.form.baseInfo.optical.find(ele => ele.index === portIndex)
            if(ele && ele.index === portIndex) {
              if(ele.ifAdminStatus === value) {
                resolve(true)
              }
            }
          } else if(portType == 3) {
            const ele = this.form.baseInfo.hybrid.find(ele => ele.index === portIndex)
            if(ele && ele.index === portIndex) {
              if(ele.ifAdminStatus === value) {
                resolve(true)
              }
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
    },
    confirmEditVlan() {
      this.$refs.editVlanForm.validate(valid => {
        if (valid) {
          if(this.editPortForm.value.split(',').length > 1 || this.editPortForm.value.split('，').length > 1) {
            this.$message({
              message: '不支持多Vlan',
              type: 'warning'
            });
            return
          }
          resourceService.updatePort(this.editPortForm).then(res => {
            if (res.status === 200) {
              this.closeEditVlanDialog()
              this.$message({
                message: '修改Vlan成功',
                type: 'success'
              });
              this.repaintChart()
            } else {
              this.$errorTip('修改Vlan失败:' + res.message);
            }
          })
        } else {
          return false
        }
      })
    },
    closeEditDescDialog() {
      this.editPortForm.type = ''
      this.editPortForm.portIndex = null
      this.editPortForm.value = ''
      this.editPortForm.currItem = null
      this.dialogEditDescVisible = false
    },
    confirmEditDesc() {
      this.$refs.editDescForm.validate(valid => {
        if (valid) {
          resourceService.updatePort(this.editPortForm).then(res => {
            if (res.status === 200) {
              this.closeEditDescDialog()
              this.$message({
                message: '修改端口描述成功',
                type: 'success'
              });
              this.repaintChart()
            } else {
              this.$errorTip('修改端口描述失败:' + res.message);
            }
          })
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
          if(this.form.baseInfo.electric && this.form.baseInfo.electric.length > 0) {
            this.form.baseInfo.electric.forEach(item => item.portType = 1)
          }
          if(this.form.baseInfo.optical && this.form.baseInfo.optical.length > 0) {
            this.form.baseInfo.optical.forEach(item => item.portType = 2)
          }
          if(this.form.baseInfo.hybrid && this.form.baseInfo.hybrid.length > 0) {
            this.form.baseInfo.hybrid.forEach(item => item.portType = 3)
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
      let electricData = this.form.baseInfo.electric ? this.form.baseInfo.electric : []
      let opticalData = this.form.baseInfo.optical ? this.form.baseInfo.optical : []
      let hybridData = this.form.baseInfo.hybrid ? this.form.baseInfo.hybrid : []

      let pureElectricData = electricData.filter(ele => ele.slotIndex == null || ele.slotIndex === '' || ele.panelBoardsModel == null || ele.panelBoardsModel === '' || !this.form.panel.detailModelList ||  this.form.panel.detailModelList.findIndex(d => d.num === ele.slotIndex) < 0)
      let pureOpticalData = opticalData.filter(ele => ele.slotIndex == null || ele.slotIndex === '' || ele.panelBoardsModel == null || ele.panelBoardsModel === '' || !this.form.panel.detailModelList ||  this.form.panel.detailModelList.findIndex(d => d.num === ele.slotIndex) < 0)
      let pureHybridData = hybridData.filter(ele => ele.slotIndex == null || ele.slotIndex === '' || ele.panelBoardsModel == null || ele.panelBoardsModel === '' || !this.form.panel.detailModelList ||  this.form.panel.detailModelList.findIndex(d => d.num === ele.slotIndex) < 0)

      let pcbElectricData = electricData.filter(ele => ele.slotIndex != null && ele.slotIndex !== '' && ele.panelBoardsModel != null && ele.panelBoardsModel !== '' && this.form.panel.detailModelList && this.form.panel.detailModelList.findIndex(d => d.num === ele.slotIndex) >= 0)
      let pcbOpticalData = opticalData.filter(ele => ele.slotIndex != null && ele.slotIndex !== '' && ele.panelBoardsModel != null && ele.panelBoardsModel !== '' && this.form.panel.detailModelList && this.form.panel.detailModelList.findIndex(d => d.num === ele.slotIndex) >= 0)
      let pcbHybridData = hybridData.filter(ele => ele.slotIndex != null && ele.slotIndex !== '' && ele.panelBoardsModel != null && ele.panelBoardsModel !== '' && this.form.panel.detailModelList && this.form.panel.detailModelList.findIndex(d => d.num === ele.slotIndex) >= 0)
      let electricIndex = 0
      let opticalIndex = 0
      let hybridIndex = 0
      this.connectedCount = 0
      this.disconnectedCount = 0
      this.disabledCount = 0
      this.unknownCount = 0
      this.hiddenCount = 0
      this.graphData.nodes = []
      const runPureOpticalCount = pureOpticalData.length
      const panelOptical = this.form.panel.detailModelList.filter(dm => dm.type == 2)
      const panelOpticalCount = panelOptical.length
      let opticalMissingCount = 0
      // 存在光口没有插线，识别成电口的问题。碰到这种情况，则用电口替换缺少的光口
      if(runPureOpticalCount < panelOpticalCount) {
        opticalMissingCount = panelOpticalCount - runPureOpticalCount
      }
      if(opticalMissingCount > 0) {
        let misrecognitionIndex = 0
        panelOptical.forEach((dm, index) => {
          if(pureOpticalData && pureOpticalData.length >= opticalIndex + 1) {
            const portData = pureOpticalData[opticalIndex]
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
              panel: this.form.panel
            })
            opticalIndex++
          } else if(misrecognitionIndex < opticalMissingCount){
            const portData = pureElectricData[misrecognitionIndex]
            portData.key = portData.id + this.randomName(6)
            this.ifIndexList.push(portData.ifIndex)
            this.graphData.nodes.push({
              id: dm.id + '',
              label: dm.num,
              type: "port-node",
              direction: dm.direction,
              x: dm.x,
              y: dm.y,
              portType: 2, // 强制把电口的图标显示成光口
              portData: portData, // tooltip还是显示电口，让用户知道是识别出错了
              panel: this.form.panel
            })
            misrecognitionIndex++
            electricIndex++
          }

        })
      }

      this.form.panel.detailModelList.forEach((dm, index) => {
        let portData = null
        if (dm.type == 1 && pureElectricData && pureElectricData.length >= electricIndex + 1) {
          portData = pureElectricData[electricIndex]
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
            panel: this.form.panel
          })
          electricIndex++
        } else if (dm.type == 2 && pureOpticalData && pureOpticalData.length >= opticalIndex + 1 && opticalMissingCount <= 0) { // 如果出现光口识别成电口的，之前已经处理了，这里就不用处理了
          portData = pureOpticalData[opticalIndex]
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
            panel: this.form.panel
          })
          opticalIndex++
        } else if (dm.type == 3 && pureHybridData && pureHybridData.length >= hybridIndex + 1) {
          portData = pureHybridData[hybridIndex]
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
            panel: this.form.panel
          })
          hybridIndex++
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
            panel: this.form.panel
          })
          if(slot && pcb) {
            let pcbElectricIndex = 0
            let pcbOpticalIndex = 0
            let pcbHybridIndex = 0
            const runPcbOpticalData = pcbOpticalData.filter(ele => ele.slotIndex === dm.num)
            const runPcbOpticalDataCount = runPcbOpticalData.length
            const panelPcbOptical = pcb.detailModelList.filter(dm => dm.type == 2)
            const panelPcbOpticalCount = panelPcbOptical.length
            let pcbOpticalMissingCount = 0
            if(runPcbOpticalDataCount < panelPcbOpticalCount) {
              pcbOpticalMissingCount = panelPcbOpticalCount - runPcbOpticalDataCount
            }
            const pcbData = this.findPcbDatasByIfIndex(slot.ports, pcbElectricData, pcbOpticalData, pcbHybridData)
            if(pcbOpticalMissingCount > 0) {
              let misrecognitionPcbIndex = 0
              panelPcbOptical.forEach(pdm => {
                if(pcbData.optical && pcbData.optical.length >= pcbOpticalIndex + 1 ) {
                  const pcbportData = pcbData.optical[opticalIndex]
                  this.addPcbNodeDataByPortInfo(pdm, dm, pcb, pcbportData)
                  this.ifIndexList.push(pcbportData.ifIndex)
                  pcbOpticalIndex++
                } else if(misrecognitionPcbIndex < pcbOpticalMissingCount){
                  const pcbportData = pcbData.electric[misrecognitionPcbIndex]
                  this.addPcbNodeDataByPortInfo(pdm, dm, pcb, pcbportData, 2)
                  this.ifIndexList.push(pcbportData.ifIndex)
                  misrecognitionPcbIndex++
                  pcbElectricIndex++
                }
              })
            }

            pcb.detailModelList.forEach((pdm, index) => {
              let pcbportData = null
              if (pdm.type == 1 && pcbData.electric && pcbData.electric.length >= pcbElectricIndex + 1) {
                pcbportData = pcbData.electric[pcbElectricIndex]
                this.addPcbNodeDataByPortInfo(pdm, dm, pcb, pcbportData)
                this.ifIndexList.push(pcbportData.ifIndex)
                pcbElectricIndex++
              } else if (pdm.type == 2 && pcbData.optical && pcbData.optical.length >= pcbOpticalIndex + 1 && pcbOpticalMissingCount <= 0) { // 如果出现光口识别成电口的，之前已经处理了，这里就不用处理了
                pcbportData = pcbData.optical[pcbOpticalIndex]
                this.addPcbNodeDataByPortInfo(pdm, dm, pcb, pcbportData)
                this.ifIndexList.push(pcbportData.ifIndex)
                pcbOpticalIndex++
              } else if (dm.type == 3 && pcbData.hybrid && pcbData.hybrid.length >= pcbHybridIndex + 1) {
                pcbportData = pcbData.hybrid[pcbHybridIndex]
                this.addPcbNodeDataByPortInfo(pdm, dm, pcb, pcbportData)
                this.ifIndexList.push(pcbportData.ifIndex)
                pcbHybridIndex++
              } else {
                if (this.settingData.showSpace) {
                  const pointXY = this.getPcbXY(dm, pdm)
                  this.graphData.nodes.push({
                    id: dm.id + '_' + pdm.id,
                    label: pdm.num,
                    type: "port-node",
                    direction: pdm.direction,
                    x: pointXY.x,
                    y: pointXY.y,
                    blankNode: true,
                    slotData: dm,
                    portType: pdm.type,
                    portData: null,
                    pcb: pcb,
                    panel: this.form.panel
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
              portData: null,
              panel: this.form.panel
            })
          }
        }
      })
      if(electricData.length + opticalData.length + hybridData.length > this.ifIndexList.length) {
        this.showMore = true
        this.hiddenCount = electricData.length + opticalData.length + hybridData.length - this.ifIndexList.length
      } else {
        this.showMore = false
      }

      if (electricData.length > 0) {
        electricData.forEach(e => {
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
      if (opticalData.length > 0) {
        opticalData.forEach(e => {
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
      if (hybridData.length > 0) {
        hybridData.forEach(e => {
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
    getPcbXY(dm, pdm) {
      let portX = 0
      let portY = 0
      if (dm.direction == 1) {
        portX = dm.x - dm.width / 2 + pdm.x
        portY = dm.y - dm.height / 2 + pdm.y
      } else if (dm.direction == 2) {
        portX = dm.x - dm.height / 2 + dm.height - pdm.y
        portY = dm.y - dm.width / 2 + pdm.x
      } else if (dm.direction == 3) {
        portX = dm.x - dm.width / 2 + dm.width - pdm.x
        portY = dm.y - dm.height / 2 + dm.height - pdm.y
      } else if (dm.direction == 4) {
        portX = dm.x - dm.height / 2 + pdm.y
        portY = dm.y - dm.width / 2 + dm.width - pdm.x
      }
      return {
        x: portX,
        y: portY
      }
    },
    addPcbNodeDataByPortInfo(pdm, dm, pcb, pcbportData, forcePortType) {
      pcbportData.key = pcbportData.id + this.randomName(6)
      const pointXY = this.getPcbXY(dm, pdm)
      const portType = forcePortType != null? forcePortType: pdm.type
      this.graphData.nodes.push({
        id: dm.id + '_' + pdm.id,
        label: pdm.num,
        type: "port-node",
        direction: pdm.direction,
        x: pointXY.x,
        y: pointXY.y,
        slotData: dm,
        portType: portType,
        portData: pcbportData,
        pcb: pcb,
        panel: this.form.panel
      })
    },
    findPcbDatasByIfIndex(ports, pcbElectricData, pcbOpticalData, pcbHybridData) {
      const pcbData = {
        electric: [],
        optical: [],
        hybrid: []
      }
      ports.forEach(ifIndex => {
        let ret = pcbElectricData.find(ele => ele.ifIndex === ifIndex)
        if(ret) {
          pcbData.electric.push(ret)
          return
        }
        ret = pcbOpticalData.find(ele => ele.ifIndex === ifIndex)
        if(ret) {
          pcbData.optical.push(ret)
          return
        }
        ret = pcbHybridData.find(ele => ele.ifIndex === ifIndex)
        if(ret) {
          pcbData.hybrid.push(ret)
        }
      })
      return pcbData
    },
    findPcbDataByIfIndex(ifIndex, pcbElectricData, pcbOpticalData, pcbHybridData) {
      let ret = null
      ret = pcbElectricData.find(ele => ele.ifIndex === ifIndex)
      if(!ret) {
        ret = pcbOpticalData.find(ele => ele.ifIndex === ifIndex)
      }
      if(!ret) {
        ret = pcbHybridData.find(ele => ele.ifIndex === ifIndex)
      }
      return ret
    },
    processHtmlData() {
      let electricData = this.form.baseInfo.electric ? this.form.baseInfo.electric : []
      let opticalData = this.form.baseInfo.optical ? this.form.baseInfo.optical : []
      let hybridData = this.form.baseInfo.hybrid ? this.form.baseInfo.hybrid : []
      this.htmlData = []
      this.connectedCount = 0
      this.disconnectedCount = 0
      this.disabledCount = 0
      this.unknownCount = 0
      let electricDataLen = electricData.length
      let opticalDataLen = opticalData.length
      let hybridDataLen = hybridData.length
      for (let i = 0; i < electricDataLen; i++) {
        const electricItem = electricData[i]
        let img = 'wd-port-panel-electric-working'
        if (electricItem.ifAdminStatus == 1) { // 启用
          if (electricItem.ifOperStatus == 1) { // 连接
            img = 'wd-port-panel-electric-working'
          } else if (electricItem.ifOperStatus == 2) { // 未连接
            img = 'wd-port-panel-electric-notWorking'
          }
        } else if (electricItem.ifAdminStatus == 2) { // 禁用
          img = 'wd-port-panel-electric-shutDown'
        }
        this.htmlData.push({...electricItem, img: img, key: electricItem.id + this.randomName(6), typeKey: 1})
      }
      for (let i = 0; i < opticalDataLen; i++) {
        const opticalItem = opticalData[i]
        let img = 'wd-port-panel-optical-working'
        if (opticalItem.ifAdminStatus == 1) { // 启用
          if (opticalItem.ifOperStatus == 1) { // 连接
            img = 'wd-port-panel-optical-working'
          } else if (opticalItem.ifOperStatus == 2) { // 未连接
            img = 'wd-port-panel-optical-notWorking'
          }
        } else if (opticalItem.ifAdminStatus == 2) { // 禁用
          img = 'wd-port-panel-optical-shutDown'
        }
        this.htmlData.push({...opticalItem, img: img, key: opticalItem.id + this.randomName(6), typeKey: 2})
      }
      for (let i = 0; i < hybridDataLen; i++) {
        const hybridItem = hybridData[i]
        let img = hybridItem.type == '电口' ? 'wd-port-panel-hybrid-electric-working' : 'wd-port-panel-hybrid-optical-working'
        if (hybridItem.ifAdminStatus == 1) { // 启用
          if (hybridItem.ifOperStatus == 1) { // 连接
            hybridItem.type == '电口' ? 'wd-port-panel-hybrid-electric-working' : 'wd-port-panel-hybrid-optical-working'
          } else if (hybridItem.ifOperStatus == 2) { // 未连接
            img = 'wd-port-panel-hybrid-notWorking'
          }
        } else if (hybridItem.ifAdminStatus == 2) { // 禁用
          img = 'wd-port-panel-hybrid-shutDown'
        }
        this.htmlData.push({...hybridItem, img: img, key: hybridItem.id + this.randomName(6), typeKey: 3})
      }
      this.htmlData.sort((a, b) => a.ifIndex - b.ifIndex)
      if (electricData.length > 0) {
        electricData.forEach(e => {
          if (e.ifAdminStatus == 1) { // 启用
            if (e.ifOperStatus == 1) { // 连接
              this.connectedCount++
            } else if (e.ifOperStatus == 2) { // 未连接
              this.disconnectedCount++
            }
          } else if (e.ifAdminStatus == 2) { // 禁用
            this.disabledCount++
          }
        })
      }
      if (opticalData.length > 0) {
        opticalData.forEach(e => {
          if (e.ifAdminStatus == 1) { // 启用
            if (e.ifOperStatus == 1) { // 连接
              this.connectedCount++
            } else if (e.ifOperStatus == 2) { // 未连接
              this.disconnectedCount++
            }
          } else if (e.ifAdminStatus == 2) { // 禁用
            this.disabledCount++
          }
        })
      }
      if (hybridData.length > 0) {
        hybridData.forEach(e => {
          if (e.ifAdminStatus == 1) { // 启用
            if (e.ifOperStatus == 1) { // 连接
              this.connectedCount++
            } else if (e.ifOperStatus == 2) { // 未连接
              this.disconnectedCount++
            }
          } else if (e.ifAdminStatus == 2) { // 禁用
            this.disabledCount++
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
        this.tooltipPortData = {
          portType: 1,
          data: {}
        }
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
      let electricData = this.form.baseInfo.electric ? this.form.baseInfo.electric : []
      let opticalData = this.form.baseInfo.optical ? this.form.baseInfo.optical : []
      let hybridData = this.form.baseInfo.hybrid ? this.form.baseInfo.hybrid : []
      this.hiddenPortTableData = []
      electricData.forEach(item => {
        if(!this.ifIndexList.includes(item.ifIndex)) {
          this.hiddenPortTableData.push(item)
        }
      })
      opticalData.forEach(item => {
        if(!this.ifIndexList.includes(item.ifIndex)) {
          this.hiddenPortTableData.push(item)
        }
      })
      hybridData.forEach(item => {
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
      const portMenu = document.body.querySelector('.port-panel-context-menu-custom')
      portMenu && document.body.removeChild(portMenu);
      const div = document.createElement('div')
      div.className = "port-panel-context-menu-custom";
      const ul = document.createElement('ul')
      ul.className = "port-panel-context-menu-ul"
      const statusLi = document.createElement('li')
      statusLi.innerText = (item.ifAdminStatus == 1? '端口禁用': '端口启用')
      statusLi.onclick = () => this.opPortStatus(item)
      const vlanLi = document.createElement('li')
      vlanLi.innerText = '修改Vlan'
      vlanLi.onclick = () => this.opEditVlan(item)
      const descLi = document.createElement('li')
      descLi.innerText = '修改端口描述'
      descLi.onclick = () => this.opEditDesc(item)
      item.ifAdminStatus != null && ul.appendChild(statusLi)
      ul.appendChild(vlanLi)
      ul.appendChild(descLi)
      div.appendChild(ul)
      div.style.left = e.clientX + 10 + "px";
      div.style.top = e.clientY + 10 + "px";
      document.body.appendChild(div)
    },
    opPortStatus(data) {
      this.hideCustomMenu()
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
        const params = {...this.editPortForm, indicatorName: 'ifstream'}
        //调用端口禁用/启用接口
        this.loading = true
        resourceService.updatePort(params).then(res => {
          if (res.status === 200) {
            this.comparePortStatus(this.editPortForm.portIndex, this.editPortForm.value, data.typeKey).then(ret => {
              if(!ret) {
                this.resetLoadingTimer()
                this.loadingTimer.timer = setInterval(() => {
                  if(!this.loadingTimer.lock && this.loadingTimer.count < 60) {
                    this.comparePortStatus(this.editPortForm.portIndex, this.editPortForm.value, data.typeKey, this.loadingTimer).then(ret => {
                      if(ret) {
                        this.resetLoadingTimer()
                        if (this.form.panel != null) {
                          this.processPanelData()
                          this.repaintG6WidthData()
                        } else {
                          this.processHtmlData()
                        }
                        this.loading = false
                      }
                    }).catch(() => {
                      this.resetLoadingTimer()
                      this.loading = false
                    })

                  } else if(this.loadingTimer.count >= 60) {
                    this.resetLoadingTimer()
                    this.loading = false
                  }
                }, 1000)
              } else {
                if (this.form.panel != null) {
                  this.processPanelData()
                  this.repaintG6WidthData()
                } else {
                  this.processHtmlData()
                }
                this.loading = false
              }
            })
          } else {
            this.loading = false
            this.$errorTip('端口' + title + '失败:' + res.message);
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
      this.hideCustomMenu()
      this.editPortForm.type = 'vlan'
      this.editPortForm.portIndex = item.index
      this.editPortForm.value = item.vlan
      this.editPortForm.currItem = item
      this.dialogEditVlanVisible = true
    },
    opEditDesc(item) {
      this.hideCustomMenu()
      this.editPortForm.type = 'alias'
      this.editPortForm.portIndex = item.index
      this.editPortForm.value = item.description
      this.editPortForm.currItem = item
      this.dialogEditDescVisible = true
    },
    hideCustomMenu(e) {
      const menus = document.body.querySelectorAll(".port-panel-context-menu-custom");
      if(menus && menus.length > 0) {
        for(const _menu of menus) {
          if(e && !_menu.contains(e.target)) {
            _menu.parentNode.removeChild(_menu);
          } else if(!e) {
            _menu.parentNode.removeChild(_menu);
          }
        }
      }
    },
    initRemoveContextMenu() {
      // 鼠标点击其他位置时隐藏菜单
      window.addEventListener("click", this.hideCustomMenu);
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
.port-panel-context-menu, .port-panel-context-menu-custom {
  width: 140px;
  background: var(--basic-bg-color);
  box-shadow: 0px 0px 6px 0px rgba(0,0,0,0.2);
  border-radius: 4px 4px 4px 4px;
  opacity: 1;
  border: 1px solid var(--basic-border-color);
  position: absolute;
  z-index: 9999;
  .port-panel-context-menu-ul {
    padding: 0;
    margin-top: 7px;
    margin-bottom: 7px;
    li {
      padding: 0 27px;
      height: 32px;
      line-height: 32px;
      color: var(--basic-font-color);
      font-size: 14px;
      font-weight: 400;
      text-align: left;
      cursor: pointer;
      &:hover {
        background: rgba(20,123,244,0.2);
        color: #39ADFF;
      }
    }
  }
}
</style>
