<template>
  <div :class="['panelChart-container', {'html-container': form.panel == null}]">
    <div class="panel-wrapper">
      <section class="designer-content" v-if="form.panel != null">
        <div class="canvas" :style="{width: form.panel.width + 'px', height: form.panel.height + 'px', display: (form.panel.shardType == 2 || form.panel.shardType == 4)? 'flex': 'block'}">
          <template v-if="form.panel.shardType == 2 || form.panel.shardType == 3">
            <div class="canvas-segment sum-canvas" key="1" v-if="form.panel.shardType == 2" :style="'height: 100%; width:' + (form.panel.width * (100 - form.panel.shardPercent) / 100) + 'px;'">
              <div class="sum-wrapper">
                <div class="sum-item">
                  <label>
                    厂商：
                  </label>
                  <el-tooltip effect="dark" :content="form.baseInfo.manufacturer" :disabled="form.baseInfo.manufacturer == null" placement="top-start">
                    <span class="text-ellipsis">
                      <hite-enum v-model="form.baseInfo.manufacturer" enum="network_manufacturer"/>
                    </span>
                  </el-tooltip>
                </div>
                <div class="sum-item">
                  <label>
                    型号：
                  </label>
                  <el-tooltip effect="dark" :content="form.baseInfo.model" :disabled="form.baseInfo.model == null" placement="top-start">
                    <span class="text-ellipsis">
                      {{ form.baseInfo.model }}
                    </span>
                  </el-tooltip>
                </div>
                  
                <div class="sum-item">
                  <label>
                    MAC地址：
                  </label>
                  <el-tooltip effect="dark" :content="form.baseInfo.mac" :disabled="form.baseInfo.mac == null" placement="top-start">
                    <span class="text-ellipsis">
                      {{ form.baseInfo.mac }}
                    </span>
                  </el-tooltip>
                </div>
                <div class="sum-item">
                  <label>
                    序列号：
                  </label>
                  <el-tooltip effect="dark" :content="form.baseInfo.serialNumber" :disabled="form.baseInfo.serialNumber == null" placement="top-start">
                    <span class="text-ellipsis">
                      {{ form.baseInfo.serialNumber }}
                    </span>
                  </el-tooltip>
                </div>
                <div class="sum-item">
                  <label>
                    管理状态：
                  </label>
                  <el-tooltip effect="dark" placement="top-start">
                    <div slot="content"><span style="color: #52BC47; margin-right: 4px;">启用</span><span>{{ ifAdminStatusOn }}</span><br/><span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>{{ ifAdminStatusOff }}</span></div>
                    <span class="text-ellipsis">
                      <span class="text-state-info">
                        <span style="color: #52BC47; margin-right: 4px;">启用</span><span>{{ ifAdminStatusOn }}</span>
                      </span>
                      <span class="text-state-info">
                        <span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>{{ ifAdminStatusOff }}</span>
                      </span>
                    </span>
                  </el-tooltip>
                </div>                                        
                <div class="sum-item">
                  <label>
                    运行状态：
                  </label>
                  <el-tooltip effect="dark" placement="top-start">
                    <div slot="content"><span style="color: #52BC47; margin-right: 4px;">连接</span><span>{{ operStatusOn }}</span><br/><span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>{{ operStatusOff }}</span></div>
                    <span class="text-ellipsis">
                      <span class="text-state-info">
                        <span style="color: #52BC47; margin-right: 4px;">连接</span><span>{{ operStatusOn }}</span>
                      </span>
                      <span class="text-state-info">
                        <span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>{{ operStatusOff }}</span>
                      </span>
                    </span>
                  </el-tooltip>
                </div>
              </div>
            </div>
            <div class="canvas-segment sum-canvas" key="2" v-if="form.panel.shardType == 3" :style="'width: ' + panelWidth + 'px; height:' + (form.panel.height * (100 - form.panel.shardPercent) / 100) + 'px;'">
              <div class="sum-wrapper-flex-wrapper">
                <div class="sum-wrapper-flex">
                  <div class="sum-item">
                    <label>
                      厂商：
                    </label>
                    <el-tooltip effect="dark" :content="form.baseInfo.manufacturer" :disabled="form.baseInfo.manufacturer == null" placement="top-start">
                      <span class="text-ellipsis">
                        <hite-enum v-model="form.baseInfo.manufacturer" enum="network_manufacturer"/>
                      </span>
                    </el-tooltip>
                  </div>
                  <div class="sum-item">
                    <label>
                      MAC地址：
                    </label>
                    <el-tooltip effect="dark" :content="form.baseInfo.mac" :disabled="form.baseInfo.mac == null" placement="top-start">
                      <span class="text-ellipsis">
                        {{ form.baseInfo.mac }}
                      </span>
                    </el-tooltip>
                  </div>
                  <div class="sum-item">
                    <label>
                      管理状态：
                    </label>
                    <el-tooltip effect="dark" placement="top-start">
                      <div slot="content"><span style="color: #52BC47; margin-right: 4px;">启用</span><span>{{ ifAdminStatusOn }}</span><br/><span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>{{ ifAdminStatusOff }}</span></div>
                      <span class="text-ellipsis">
                        <span class="text-state-info">
                          <span style="color: #52BC47; margin-right: 4px;">启用</span><span>{{ ifAdminStatusOn }}</span>
                        </span>
                        <span class="text-state-info">
                          <span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>{{ ifAdminStatusOff }}</span>
                        </span>
                      </span>
                    </el-tooltip>
                  </div>                       
                </div>  
                <div class="sum-wrapper-flex">
                  <div class="sum-item">
                    <label>
                      序列号：
                    </label>
                    <el-tooltip effect="dark" :content="form.baseInfo.serialNumber" :disabled="form.baseInfo.serialNumber == null" placement="top-start">
                      <span class="text-ellipsis">
                        {{ form.baseInfo.serialNumber }}
                      </span>
                    </el-tooltip>
                  </div>
                  <div class="sum-item">
                    <label>
                      型号：
                    </label>
                    <el-tooltip effect="dark" :content="form.baseInfo.model" :disabled="form.baseInfo.model == null" placement="top-start">
                      <span class="text-ellipsis">
                        {{ form.baseInfo.model }}
                      </span>
                    </el-tooltip>
                  </div>                                       
                  <div class="sum-item">
                    <label>
                      运行状态：
                    </label>
                    <el-tooltip effect="dark" placement="top-start">
                      <div slot="content"><span style="color: #52BC47; margin-right: 4px;">连接</span><span>{{ operStatusOn }}</span><br/><span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>{{ operStatusOff }}</span></div>
                      <span class="text-ellipsis">
                        <span class="text-state-info">
                          <span style="color: #52BC47; margin-right: 4px;">连接</span><span>{{ operStatusOn }}</span>
                        </span>
                        <span class="text-state-info">
                          <span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>{{ operStatusOff }}</span>
                        </span>
                      </span>
                    </el-tooltip>
                  </div>
                </div> 
              </div>
            </div>
          </template> 
          <div class="canvas-segment panel-canvas" :style="'width: ' + panelWidth + 'px; height:' + panelHeight + 'px;'">
            <div :id="mountNodeId" key="3" :style="'background: url(ops/api/v1/icon/download/' + form.panel.background + ')  50% 50% no-repeat'"></div>
          </div>
          <template v-if="form.panel.shardType == 1 || form.panel.shardType == 4">
            <div class="canvas-segment sum-canvas" key="4" v-if="form.panel.shardType == 1" :style="'width: 100%; height:' + (form.panel.height * (100 - form.panel.shardPercent) / 100) + 'px;'">
              <div class="sum-wrapper-flex-wrapper">
                <div class="sum-wrapper-flex">
                  <div class="sum-item">
                    <label>
                      厂商：
                    </label>
                    <el-tooltip effect="dark" :content="form.baseInfo.manufacturer" :disabled="form.baseInfo.manufacturer == null" placement="top-start">
                      <span class="text-ellipsis">
                        <hite-enum v-model="form.baseInfo.manufacturer" enum="network_manufacturer"/>
                      </span>
                    </el-tooltip>
                  </div>
                  <div class="sum-item">
                    <label>
                      MAC地址：
                    </label>
                    <el-tooltip effect="dark" :content="form.baseInfo.mac" :disabled="form.baseInfo.mac == null" placement="top-start">
                      <span class="text-ellipsis">
                        {{ form.baseInfo.mac }}
                      </span>
                    </el-tooltip>
                  </div>
                  <div class="sum-item">
                    <label>
                      管理状态：
                    </label>
                    <el-tooltip effect="dark" placement="top-start">
                      <div slot="content"><span style="color: #52BC47; margin-right: 4px;">启用</span><span>{{ ifAdminStatusOn }}</span><br/><span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>{{ ifAdminStatusOff }}</span></div>
                      <span class="text-ellipsis">
                        <span class="text-state-info">
                          <span style="color: #52BC47; margin-right: 4px;">启用</span><span>{{ ifAdminStatusOn }}</span>
                        </span>
                        <span class="text-state-info">
                          <span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>{{ ifAdminStatusOff }}</span>
                        </span>
                      </span>
                    </el-tooltip>
                  </div>                       
                </div>  
                <div class="sum-wrapper-flex">
                  <div class="sum-item">
                    <label>
                      序列号：
                    </label>
                    <el-tooltip effect="dark" :content="form.baseInfo.serialNumber" :disabled="form.baseInfo.serialNumber == null" placement="top-start">
                      <span class="text-ellipsis">
                        {{ form.baseInfo.serialNumber }}
                      </span>
                    </el-tooltip>
                  </div>
                  <div class="sum-item">
                    <label>
                      型号：
                    </label>
                    <el-tooltip effect="dark" :content="form.baseInfo.model" :disabled="form.baseInfo.model == null" placement="top-start">
                      <span class="text-ellipsis">
                        {{ form.baseInfo.model }}
                      </span>
                    </el-tooltip>
                  </div>                                       
                  <div class="sum-item">
                    <label>
                      运行状态：
                    </label>
                    <el-tooltip effect="dark" placement="top-start">
                      <div slot="content"><span style="color: #52BC47; margin-right: 4px;">连接</span><span>{{ operStatusOn }}</span><br/><span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>{{ operStatusOff }}</span></div>
                      <span class="text-ellipsis">
                        <span class="text-state-info">
                          <span style="color: #52BC47; margin-right: 4px;">连接</span><span>{{ operStatusOn }}</span>
                        </span>
                        <span class="text-state-info">
                          <span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>{{ operStatusOff }}</span>
                        </span>
                      </span>
                    </el-tooltip>
                  </div>
                </div> 
              </div>
            </div>
            <div class="canvas-segment sum-canvas" key="5" v-if="form.panel.shardType == 4" :style="'height: 100%; width:' + (form.panel.width * (100 - form.panel.shardPercent) / 100) + 'px;'">
              <div class="sum-wrapper">
                <div class="sum-item">
                  <label>
                    厂商：
                  </label>
                  <el-tooltip effect="dark" :content="form.baseInfo.manufacturer" :disabled="form.baseInfo.manufacturer == null" placement="top-start">
                    <span class="text-ellipsis">
                      <hite-enum v-model="form.baseInfo.manufacturer" enum="network_manufacturer"/>
                    </span>
                  </el-tooltip>
                </div>
                <div class="sum-item">
                  <label>
                    型号：
                  </label>
                  <el-tooltip effect="dark" :content="form.baseInfo.model" :disabled="form.baseInfo.model == null" placement="top-start">
                    <span class="text-ellipsis">
                      {{ form.baseInfo.model }}
                    </span>
                  </el-tooltip>
                </div>
                  
                <div class="sum-item">
                  <label>
                    MAC地址：
                  </label>
                  <el-tooltip effect="dark" :content="form.baseInfo.mac" :disabled="form.baseInfo.mac == null" placement="top-start">
                    <span class="text-ellipsis">
                      {{ form.baseInfo.mac }}
                    </span>
                  </el-tooltip>
                </div>
                <div class="sum-item">
                  <label>
                    序列号：
                  </label>
                  <el-tooltip effect="dark" :content="form.baseInfo.serialNumber" :disabled="form.baseInfo.serialNumber == null" placement="top-start">
                    <span class="text-ellipsis">
                      {{ form.baseInfo.serialNumber }}
                    </span>
                  </el-tooltip>
                </div>
                <div class="sum-item">
                  <label>
                    管理状态：
                  </label>
                  <el-tooltip effect="dark" placement="top-start">
                    <div slot="content"><span style="color: #52BC47; margin-right: 4px;">启用</span><span>{{ ifAdminStatusOn }}</span><br/><span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>{{ ifAdminStatusOff }}</span></div>
                    <span class="text-ellipsis">
                      <span class="text-state-info">
                        <span style="color: #52BC47; margin-right: 4px;">启用</span><span>{{ ifAdminStatusOn }}</span>
                      </span>
                      <span class="text-state-info">
                        <span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>{{ ifAdminStatusOff }}</span>
                      </span>
                    </span>
                  </el-tooltip>
                </div>                                        
                <div class="sum-item">
                  <label>
                    运行状态：
                  </label>
                  <el-tooltip effect="dark" placement="top-start">
                    <div slot="content"><span style="color: #52BC47; margin-right: 4px;">连接</span><span>{{ operStatusOn }}</span><br/><span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>{{ operStatusOff }}</span></div>
                    <span class="text-ellipsis">
                      <span class="text-state-info">
                        <span style="color: #52BC47; margin-right: 4px;">连接</span><span>{{ operStatusOn }}</span>
                      </span>
                      <span class="text-state-info">
                        <span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>{{ operStatusOff }}</span>
                      </span>
                    </span>
                  </el-tooltip>
                </div>
              </div>
            </div>
          </template>
        </div>
      </section>
      <div class="html-canvas" v-else>
        <div class="chart-section">
          <div class="chart-main">
            <template v-for="colIndex in Math.floor((htmlData.length + 1) / 2)">
              <div :class="['main-col-item', { 'two-items': 2*(colIndex-1) + 2 <= htmlData.length }]" :key="colIndex">
                <template v-for="(item, index) in htmlData.slice(2*(colIndex-1), 2*(colIndex-1)+2)">
                  <div class="port-node port-node-top" :key="2*(colIndex-1)+ index" v-if="index % 2 == 0" @mouseover="popTooltip(item, $event)" @mouseout="closeTooltip(item, $event)">
                    <div class="node-index">{{ 2*(colIndex-1)+ index + 1 }}</div>
                    <div class="node-icon" style="width: 40px; height: 40px;">
                      <svg-icon :icon-class="item.img" style="width: 100%; height: 100%; vertical-align: middle;"></svg-icon>
                    </div>
                  </div>
                  <div class="port-node port-node-bottom" :key="2*(colIndex-1)+ index" v-if="index % 2 != 0" @mouseover="popTooltip(item, $event)" @mouseout="closeTooltip(item, $event)">
                    <div class="node-icon" style="width: 40px; height: 40px;">
                      <svg-icon :icon-class="item.img" style="width: 100%; height: 100%; vertical-align: middle;"></svg-icon>
                    </div>
                    <div class="node-index">{{ 2*(colIndex-1)+ index + 1 }}</div>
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
                <el-tooltip effect="dark" :content="form.baseInfo.manufacturer" :disabled="form.baseInfo.manufacturer == null" placement="top-start">
                  <span class="text-ellipsis">
                    <hite-enum v-model="form.baseInfo.manufacturer" enum="network_manufacturer"/>
                  </span>
                </el-tooltip>
              </div>
              <div class="sum-item">
                <label>
                  MAC地址：
                </label>
                <el-tooltip effect="dark" :content="form.baseInfo.mac" :disabled="form.baseInfo.mac == null" placement="top-start">
                  <span class="text-ellipsis">
                    {{ form.baseInfo.mac }}
                  </span>
                </el-tooltip>
              </div>
              <div class="sum-item">
                <label>
                  管理状态：
                </label>
                <el-tooltip effect="dark" placement="top-start">
                  <div slot="content"><span style="color: #52BC47; margin-right: 4px;">启用</span><span>{{ ifAdminStatusOn }}</span><br/><span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>{{ ifAdminStatusOff }}</span></div>
                  <span class="text-ellipsis">
                    <span class="text-state-info">
                      <span style="color: #52BC47; margin-right: 4px;">启用</span><span>{{ ifAdminStatusOn }}</span>
                    </span>
                    <span class="text-state-info">
                      <span style="color: #EC3F3F; margin-right: 4px;">关闭</span><span>{{ ifAdminStatusOff }}</span>
                    </span>
                  </span>
                </el-tooltip>
              </div>                       
            </div>  
            <div class="sum-wrapper-flex">
              <div class="sum-item">
                <label>
                  序列号：
                </label>
                <el-tooltip effect="dark" :content="form.baseInfo.serialNumber" :disabled="form.baseInfo.serialNumber == null" placement="top-start">
                  <span class="text-ellipsis">
                    {{ form.baseInfo.serialNumber }}
                  </span>
                </el-tooltip>
              </div>
              <div class="sum-item">
                <label>
                  型号：
                </label>
                <el-tooltip effect="dark" :content="form.baseInfo.model" :disabled="form.baseInfo.model == null" placement="top-start">
                  <span class="text-ellipsis">
                    {{ form.baseInfo.model }}
                  </span>
                </el-tooltip>
              </div>                                       
              <div class="sum-item">
                <label>
                  运行状态：
                </label>
                <el-tooltip effect="dark" placement="top-start">
                  <div slot="content"><span style="color: #52BC47; margin-right: 4px;">连接</span><span>{{ operStatusOn }}</span><br/><span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>{{ operStatusOff }}</span></div>
                  <span class="text-ellipsis">
                    <span class="text-state-info">
                      <span style="color: #52BC47; margin-right: 4px;">连接</span><span>{{ operStatusOn }}</span>
                    </span>
                    <span class="text-state-info">
                      <span style="color: #EC3F3F; margin-right: 4px;">未连接</span><span>{{ operStatusOff }}</span>
                    </span>
                  </span>
                </el-tooltip>
              </div>
            </div> 
          </div>
        </div>
      </div>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency" @beep="repaitChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import G6 from "@antv/g6";
   import portEvent from "./g6Assets/portEvent";
   import { randomName } from "@/utils";
   import errNotice from "@/app/home/components/err-notice/index.vue"
   import devicePanelService from "@/api/dev/devicePanelService.js";

   export default {
    name: 'panelChart',
    components: {
      errNotice
    },
    mixins: [portEvent],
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
        graphData: { nodes: [] },
        htmlData: [],
        // htmlTooltipData: {},
        ifAdminStatusOn: 0,
        ifAdminStatusOff: 0,
        operStatusOn: 0,
        operStatusOff: 0,
        tooltipPortData: {
          portType: 1,
          data: {}
        },
        mountNodeId: randomName(12),
        customMenuId: randomName(12),
        isBeeper: false,
        theme: 'dark',
      }
    },
    computed: {
      panelWidth() {
        if(this.form.panel.shardType == 1 || this.form.panel.shardType == 3) {
          return this.form.panel.width
        } else {
          return this.form.panel.width * this.form.panel.shardPercent / 100
        }
      },
      panelHeight() {
        if(this.form.panel.shardType == 1 || this.form.panel.shardType == 3) {
          return this.form.panel.height * this.form.panel.shardPercent / 100
        } else {
          return this.form.panel.height
        }
      }
    },
    mounted() {
      this.init()
      this.theme = window.localStorage.getItem('theme') || 'dark'
      const _this = this
      window.addEventListener("setItemEvent",function(e){
        if(e.key === "theme"){
          _this.theme = e.newValue
          if(_this.graph) {
            _this.repaitG6()
          }
        }
      })
    },
    methods: {
      init() {
        this.$nextTick(() => {
          widgetService.queryWidgetByName('port_panel', {
            resourceId: this.settingData.resourceId,
            config: this.settingData,
          }).then(res => {
            if(res.status == 200) {
              this.form = res.data[0]
              if(this.form.panel != null) {
                this.processPanelData()
                this.initG6()
              } else {
                this.processHtmlData()
              }
              this.isBeeper = true
            } else {
              this.$refs.errNotice.open(res.message)
            }
          })
        })
      },
      initG6() {
        if (this.graph) {
          this.graph.destroy();
        }
        this.graph = new G6.Graph({
          container: this.mountNodeId, // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
          width: this.panelWidth - 5,
          height: this.panelHeight - 5,
          linkCenter: true,
          plugins: [this.tooltip()],
        });
        this.graph.data(this.graphData)
        this.graph.render()
        this.initPortEvent();
      },
      repaitChart() {
        widgetService.queryWidgetByName('port_panel', {
          resourceId: this.settingData.resourceId,
          config: this.settingData,
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0]
            if(this.form.panel != null) {
              this.processPanelData()
              this.repaitG6WidthData()
            } else {
              this.processHtmlData()
            }
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      processPanelData() {
        let electricData = this.form.baseInfo.electric? this.form.baseInfo.electric: []
        let opticalData = this.form.baseInfo.optical? this.form.baseInfo.optical: []
        let electricIndex = 0
        let opticalIndex = 0
        this.graphData.nodes = []
        this.form.panel.detailModelList.forEach((dm, index) => {
          let portData = null
          if(dm.type == 1 && electricData && electricData.length >= electricIndex + 1) {
            portData = electricData[electricIndex]
            portData.key = portData.id + randomName(6)
            this.graphData.nodes.push({
              id: dm.id + '',
              label: index + 1, 
              type: "port-node",
              direction: dm.direction,
              x: dm.x,
              y: dm.y,
              portType: dm.type,
              portData: portData
            })
            electricIndex++
          } else if(dm.type == 2 && opticalData && opticalData.length >= opticalIndex + 1) {
            portData = opticalData[opticalIndex]
            portData.key = portData.id + randomName(6)
            this.graphData.nodes.push({
              id: dm.id + '',
              label: index + 1, 
              type: "port-node",
              direction: dm.direction,
              x: dm.x,
              y: dm.y,
              portType: dm.type,
              portData: portData
            })
            opticalIndex++
          } else if(this.settingData.showSpace) {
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
        })
        this.ifAdminStatusOn = 0
        this.ifAdminStatusOff = 0
        this.operStatusOn = 0
        this.operStatusOff = 0
        if(electricData.length > 0) {
          electricData.forEach(e => {
            if(e.ifAdminStatus == 1) { // 启用
              this.ifAdminStatusOn++
            } else if(e.ifAdminStatus == 2) { // 禁用
              this.ifAdminStatusOff++
            }

            if(e.ifOperStatus == 1) { // 连接
              this.operStatusOn++
            } else if(e.ifOperStatus == 2) { // 未连接
              this.operStatusOff++
            }
          })
        }
        if(opticalData.length > 0) {
          opticalData.forEach(e => {
            if(e.ifAdminStatus == 1) { // 启用
              this.ifAdminStatusOn++
            } else if(e.ifAdminStatus == 2) { // 禁用
              this.ifAdminStatusOff++
            }

            if(e.ifOperStatus == 1) { // 连接
              this.operStatusOn++
            } else if(e.ifOperStatus == 2) { // 未连接
              this.operStatusOff++
            }
          })
        }
      },
      processHtmlData() {
        let electricData = this.form.baseInfo.electric? this.form.baseInfo.electric: []
        let opticalData = this.form.baseInfo.optical? this.form.baseInfo.optical: []
        this.htmlData = []
        let electricDataLen = electricData.length
        let opticalDataLen = opticalData.length
        if(electricDataLen >= opticalDataLen) {
          let len = opticalDataLen
          for(let i = 0; i < len; i++) {
            const electricItem = electricData[i]
            const opticalItem = opticalData[i]
            let img = 'wd-port-panel-electric-working'
            if(electricItem.ifAdminStatus == 2) { // 关闭
              img = 'wd-port-panel-electric-shutDown'
            } else if(electricItem.ifOperStatus == 1) { // 工作
              img = 'wd-port-panel-electric-working'
            } else if(electricItem.ifOperStatus == 2) { // 非工作
              img = 'wd-port-panel-electric-notWorking'
            }

            this.htmlData.push({...electricItem, img: img, key:electricItem.id + randomName(6), typeKey: 1, ifSpeed: '哈哈哈'})
            img = 'wd-port-panel-optical-working'
            if(opticalItem.ifAdminStatus == 2) { // 关闭
              img = 'wd-port-panel-optical-shutDown'
            } else if(opticalItem.ifOperStatus == 1) { // 工作
              img = 'wd-port-panel-optical-working'
            } else if(opticalItem.ifOperStatus == 2) { // 非工作
              img = 'wd-port-panel-optical-notWorking'
            }
            this.htmlData.push({...opticalItem, img: img, key:opticalItem.id + randomName(6), typeKey: 2})
          }
          for(let i = len; i < electricDataLen; i++) {
            const electricItem = electricData[i]
            let img = 'wd-port-panel-electric-working'
            if(electricItem.ifAdminStatus == 2) { // 关闭
              img = 'wd-port-panel-electric-shutDown'
            } else if(electricItem.ifOperStatus == 1) { // 工作
              img = 'wd-port-panel-electric-working'
            } else if(electricItem.ifOperStatus == 2) { // 非工作
              img = 'wd-port-panel-electric-notWorking'
            }
            this.htmlData.push({...electricItem, img: img, key:electricItem.id + randomName(6), typeKey: 1})
          }
        } else {
          let len = electricDataLen
          for(let i = 0; i < len; i++) {
            const electricItem = electricData[i]
            const opticalItem = opticalData[i]
            let img = 'wd-port-panel-electric-working'
            if(electricItem.ifAdminStatus == 2) { // 关闭
              img = 'wd-port-panel-electric-shutDown'
            } else if(electricItem.ifOperStatus == 1) { // 工作
              img = 'wd-port-panel-electric-working'
            } else if(electricItem.ifOperStatus == 2) { // 非工作
              img = 'wd-port-panel-electric-notWorking'
            }

            this.htmlData.push({...electricItem, img: img, key:electricItem.id + randomName(6), typeKey: 1})
            img = 'wd-port-panel-optical-working'
            if(opticalItem.ifAdminStatus == 2) { // 关闭
              img = 'wd-port-panel-optical-shutDown'
            } else if(opticalItem.ifOperStatus == 1) { // 工作
              img = 'wd-port-panel-optical-working'
            } else if(opticalItem.ifOperStatus == 2) { // 非工作
              img = 'wd-port-panel-optical-notWorking'
            }
            this.htmlData.push({...opticalItem, img: img, key:opticalItem.id + randomName(6), typeKey: 2})
          }
          for(let i = len; i < opticalDataLen; i++) {
            const opticalItem = opticalData[i]
            let img = 'wd-port-panel-optical-working'
            if(opticalItem.ifAdminStatus == 2) { // 关闭
              img = 'wd-port-panel-optical-shutDown'
            } else if(opticalItem.ifOperStatus == 1) { // 工作
              img = 'wd-port-panel-optical-working'
            } else if(opticalItem.ifOperStatus == 2) { // 非工作
              img = 'wd-port-panel-optical-notWorking'
            }
            this.htmlData.push({...opticalItem, img: img, key:opticalItem.id + randomName(6), typeKey: 2})
          }
        }

        this.ifAdminStatusOn = 0
        this.ifAdminStatusOff = 0
        this.operStatusOn = 0
        this.operStatusOff = 0
        if(electricData.length > 0) {
          electricData.forEach(e => {
            if(e.ifAdminStatus == 1) { // 启用
              this.ifAdminStatusOn++
            } else if(e.ifAdminStatus == 2) { // 禁用
              this.ifAdminStatusOff++
            }

            if(e.ifOperStatus == 1) { // 连接
              this.operStatusOn++
            } else if(e.ifOperStatus == 2) { // 未连接
              this.operStatusOff++
            }
          })
        }
        if(opticalData.length > 0) {
          opticalData.forEach(e => {
            if(e.ifAdminStatus == 1) { // 启用
              this.ifAdminStatusOn++
            } else if(e.ifAdminStatus == 2) { // 禁用
              this.ifAdminStatusOff++
            }

            if(e.ifOperStatus == 1) { // 连接
              this.operStatusOn++
            } else if(e.ifOperStatus == 2) { // 未连接
              this.operStatusOff++
            }
          })
        }
      },
      repaitG6WidthData() {
        this.graph.data(this.graphData)
        this.graph.render()
      },
      repaitG6() {
        this.graph.render()
      },
      resizeG6() {
        this.graph.changeSize(this.panelWidth - 5, this.panelHeight - 5)
      },
      popTooltip(item, e) {
        let html = this.getHtmlTooltipText(item)
        const tooltipDom = document.createElement("div");
        tooltipDom.className = "html-port-detail-tooltip";
        tooltipDom.key = item.key
        tooltipDom.innerHTML = html
        tooltipDom.style.left = e.clientX + 10 + "px";
        tooltipDom.style.top = e.clientY + 10 + "px";
        document.body.appendChild(tooltipDom)
        if (this.timer) clearTimeout(this.timer);
        this.timer = window.setTimeout(() => {
          this.timer = null;
          this.tooltipPortData = {
            portType: 1,
            data: {}
          }
          devicePanelService.getPortData(this.settingData.resourceId, item.index).then(res => {
            if(res.status == 200) {
              const data = res.data
              let portData = {}
              if(item.typeKey == 1) { // 电口
                // portData = {...model.portData, ...{ifSpeed: data.ifSpeed}, ...{bwUsage: data.bwUsage}, ...{flowRate: data.flowRate}, ...{per: data.per}, ...{ber: data.ber}}
                portData = {...item}
                if(data.ifSpeed != undefined) {
                  portData.ifSpeed = data.ifSpeed
                }
                if(data.bwUsage != undefined) {
                  portData.bwUsage = data.bwUsage
                }
                if(data.flowRate != undefined) {
                  portData.flowRate = data.flowRate
                }
                if(data.per != undefined) {
                  portData.per = data.per
                }
                if(data.ber != undefined) {
                  portData.ber = data.ber
                }
              } else if(item.typeKey == 2) { // 光口
                // portData = {...model.portData, ...{bitRate: data.bitRate}, ...{txPowerBm: data.txPowerBm}, ...{rxPowerBm: data.rxPowerBm}, ...{temperature: data.temperature}}
                portData = {...item}
                if(data.bitRate != undefined) {
                  portData.bitRate = data.bitRate
                }
                if(data.txPowerBm != undefined) {
                  portData.txPowerBm = data.txPowerBm
                }
                if(data.rxPowerBm != undefined) {
                  portData.rxPowerBm = data.rxPowerBm
                }
                if(data.temperature != undefined) {
                  portData.temperature = data.temperature
                }
              }
              html = this.getHtmlTooltipText(portData)
              tooltipDom.innerHTML = html
            }
          })
        }, 5000)
      },
      getHtmlTooltipText(item) {
        let html = ''
        if(item.typeKey == 1) { // 电口
          html = `
            <ul>
              <li>
                <span class="label">端口名称：</span>
                <span class="text">${item.name != null? item.name: ''}</span>
              </li>
              <li>
                <span class="label">端口类型：</span>
                <span class="text">${item.type != null? item.type: ''}</span>
              </li>
              <li>
                <span class="label">Vlans：</span>
                <span class="text">${item.vlan != null? item.vlan: ''}</span>
              </li>
              <li>
                <span class="label">汇聚口：</span>
                <span class="text">${item.lagId != null? item.lagId: ''}</span>
              </li>
              <li>
                <span class="label">管理状态：</span>
                <span class="text" style="${item.ifAdminStatus == 1? 'color: #52BC47;': item.ifAdminStatus == 2? 'color: #EC3F3F;': ''}">${item.ifAdminStatus == 1? '启用': item.ifAdminStatus == 2? '禁用': ''}</span>
              </li>
              <li>
                <span class="label">运行状态：</span>
                <span class="text" style="${item.ifOperStatus == 1? 'color: #52BC47;': item.ifOperStatus == 2? 'color: #EC3F3F;': ''}">${item.ifOperStatus == 1? '已连接': item.ifOperStatus == 2? '未连接': ''}</span>
              </li>
              <li>
                <span class="label">带宽：</span>
                <span class="text">${item.ifSpeed != null? item.ifSpeed: ''}</span>
              </li>
              <li>
                <span class="label">负载：</span>
                <span class="text">${item.bwUsage != null? item.bwUsage: ''}</span>
              </li>
              <li>
                <span class="label">流量速率：</span>
                <span class="text">${item.flowRate != null? item.flowRate: ''}</span>
              </li>
              <li>
                <span class="label">丢包率：</span>
                <span class="text">${item.per != null? item.per: ''}</span>
              </li>
              <li>
                <span class="label">误码率：</span>
                <span class="text">${item.ber != null? item.ber: ''}</span>
              </li>
            </ul>
        `
        } else if(item.typeKey == 2) { // 光口
          html = `
            <ul>
              <li>
                <span class="label">端口名称：</span>
                <span class="text">${item.name != null? item.name: ''}</span>
              </li>
              <li>
                <span class="label">端口类型：</span>
                <span class="text">${item.type != null? item.type: ''}</span>
              </li>
              <li>
                <span class="label">Vlans：</span>
                <span class="text">${item.vlan != null? item.vlan: ''}</span>
              </li>
              <li>
                <span class="label">汇聚口：</span>
                <span class="text">${item.lagId != null? item.lagId: ''}</span>
              </li>
              <li>
                <span class="label">管理状态：</span>
                <span class="text" style="${item.ifAdminStatus == 1? 'color: #52BC47;': item.ifAdminStatus == 2? 'color: #EC3F3F;': ''}">${item.ifAdminStatus == 1? '启用': item.ifAdminStatus == 2? '禁用': ''}</span>
              </li>
              <li>
                <span class="label">运行状态：</span>
                <span class="text" style="${item.ifOperStatus == 1? 'color: #52BC47;': item.ifOperStatus == 2? 'color: #EC3F3F;': ''}">${item.ifOperStatus == 1? '已连接': item.ifOperStatus == 2? '未连接': ''}</span>
              </li>
              <li>
                <span class="label">名义速率：</span>
                <span class="text">${item.bitRate != null? item.bitRate: ''}</span>
              </li>
              <li>
                <span class="label">发送功率：</span>
                <span class="text">${item.txPowerBm != null? item.txPowerBm: ''}</span>
              </li>
              <li>
                <span class="label">接收功率：</span>
                <span class="text">${item.rxPowerBm != null? item.rxPowerBm: ''}</span>
              </li>
              <li>
                <span class="label">温度：</span>
                <span class="text">${item.temperature != null? item.temperature: ''}</span>
              </li>
            </ul>
        `
        }
        return html
      },
      closeTooltip(item, e) {
        if (this.timer) clearTimeout(this.timer);
        document.body.removeChild(document.querySelector('.html-port-detail-tooltip'));
      },
    },
    beforeDestroy() {
      window.removeEventListener("click", this.hideCustomMenu);
    },
  }
</script>

<style lang="scss" scoped>
  .panelChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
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
        }
      }
      .html-canvas {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        .chart-section {
          flex: 1;
          padding: 18px 90px 28px  90px;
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
    position: fixed;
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
    .label {
      float: left;
      text-align: left;
      height: 30px;
      line-height: 30px;
      font-size: 600;
      white-space: nowrap;
    }
    .text {
      float: left;
      text-align: left;
      height: 30px;
      line-height: 30px;
      font-size: 400;
      white-space: nowrap;
    }
    &::after {
      visibility: hidden;
      display: block;
      font-size: 0;
      content: " ";
      clear: both;
      height: 0;
    }
  }
  li:hover {
    background: var(--tags-view-custom-menu-ul-bg);
  }
}
</style>