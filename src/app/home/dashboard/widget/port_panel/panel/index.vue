<template>
  <div class="panelChart-container">
    <div class="panel-wrapper">
      <section class="designer-content">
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
        electricData: [],
        opticalData: [],
        hybridData: [],
        graph: null,
        graphData: { nodes: [] },
        ifAdminStatusOn: 0,
        ifAdminStatusOff: 0,
        operStatusOn: 0,
        operStatusOff: 0,
        tooltipPortData: {
          portType: 1,
          data: {}
        },
        mountNodeId: randomName(12),
        isBeeper: false,
        theme: 'dark',
        // customMenuId: randomName(12)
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
              this.electricData = this.form.baseInfo.electric? this.form.baseInfo.electric: []
              this.opticalData = this.form.baseInfo.optical? this.form.baseInfo.optical: []
              this.hybridData = this.form.baseInfo.hybrid? this.form.baseInfo.hybrid: []
              let electricIndex = 0
              let opticalIndex = 0
              let hybridIndex = 0
              this.graphData.nodes = []
              this.form.panel.detailModelList.forEach((dm, index) => {
                let portData = null
                if(dm.type == 1 && this.electricData && this.electricData.length >= electricIndex + 1) {
                  portData = this.electricData[electricIndex]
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
                } else if(dm.type == 2 && this.opticalData && this.opticalData.length >= opticalIndex + 1) {
                  portData = this.opticalData[opticalIndex]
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
                } else if(dm.type == 3 && this.hybridData && this.hybridData.length >= hybridIndex + 1) {
                  portData = this.hybridData[hybridIndex]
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
                  hybridIndex++
                }
              })
              this.ifAdminStatusOn = 0
              this.ifAdminStatusOff = 0
              this.operStatusOn = 0
              this.operStatusOff = 0
              if(this.electricData.length > 0) {
                this.electricData.forEach(e => {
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
              if(this.opticalData.length > 0) {
                this.opticalData.forEach(e => {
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
              if(this.hybridData.length > 0) {
                this.hybridData.forEach(e => {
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
              this.initG6()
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
            this.electricData = this.form.baseInfo.electric? this.form.baseInfo.electric: []
            this.opticalData = this.form.baseInfo.optical? this.form.baseInfo.optical: []
            this.hybridData = this.form.baseInfo.hybrid? this.form.baseInfo.hybrid: []
            let electricIndex = 0
            let opticalIndex = 0
            let hybridIndex = 0
            this.graphData.nodes = []
            this.form.panel.detailModelList.forEach((dm, index) => {
              let portData = null
              if(dm.type == 1 && this.electricData && this.electricData.length >= electricIndex + 1) {
                portData = this.electricData[electricIndex]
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
              } else if(dm.type == 2 && this.opticalData && this.opticalData.length >= opticalIndex + 1) {
                portData = this.opticalData[opticalIndex]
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
              } else if(dm.type == 3 && this.hybridData && this.hybridData.length >= hybridIndex + 1) {
                portData = this.hybridData[hybridIndex]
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
                hybridIndex++
              }
            })
            this.ifAdminStatusOn = 0
            this.ifAdminStatusOff = 0
            this.operStatusOn = 0
            this.operStatusOff = 0
            if(this.electricData.length > 0) {
              this.electricData.forEach(e => {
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
            if(this.opticalData.length > 0) {
              this.opticalData.forEach(e => {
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
            if(this.hybridData.length > 0) {
              this.hybridData.forEach(e => {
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
            this.repaitG6WidthData()
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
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
    }
  }
</style>
<style lang="scss">
/* 端口面板tooltip菜单 */
.port-detail-tooltip {
  padding-top: 8px;
  padding-bottom: 8px;
  padding-left: 18px;
  padding-right: 18px;
  box-shadow: var(--tags-view-custom-menu-box-shadow);
  border-radius: 4px 4px 4px 4px;
  background-color: var(--tags-view-custom-menu-bg);
  z-index: 9999;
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