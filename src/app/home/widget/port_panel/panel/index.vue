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
                      {{ form.baseInfo.manufacturer }}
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
                        {{ form.baseInfo.manufacturer }}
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
                        {{ form.baseInfo.manufacturer }}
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
                      {{ form.baseInfo.manufacturer }}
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
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import G6 from "@antv/g6";
   import portEvent from "./g6Assets/portEvent";
   import { randomName } from "@/utils";

   export default {
    name: 'panelChart',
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
        this.form = {
        "baseInfo": {
          "serialNumber": null,
          "hybrid": null,
          "electric": [
            {
              "ifIndex": 1,
              "ifHCOutUcastPkts": 0,
              "_index": "1",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:dd",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 1 - 1 Gbit",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 17,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 3,
              "flowRate": "2709bps",
              "createdTime": 1694600467000,
              "ifHCOutOctets": 2134,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 1,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600467000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "1000mbps",
              "index": 1,
              "ifHCInOctets": 575,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 8,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "1/1",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 1,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 2,
              "ifHCOutUcastPkts": 44,
              "_index": "2",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:de",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 2 - 1 Gbit",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 8,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "14050bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 6484,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 2,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "1000mbps",
              "index": 2,
              "ifHCInOctets": 7566,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 17,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "1/2",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 3,
              "ifOperStatus": 1,
              "ifHCInUcastPkts": 43,
              "status": "1"
            },
            {
              "ifIndex": 3,
              "ifHCOutUcastPkts": 0,
              "_index": "3",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:df",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 3 - 1 Gbit",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 3,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 3,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "1/3",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 4,
              "ifHCOutUcastPkts": 0,
              "_index": "4",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:e0",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 4 - 1 Gbit",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 4,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 4,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "1/4",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 5,
              "ifHCOutUcastPkts": 0,
              "_index": "5",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:e1",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 5 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 25,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "6454bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 2512,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 5,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "100mbps",
              "index": 5,
              "ifHCInOctets": 3942,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 33,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "1/5",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 3,
              "ifOperStatus": 1,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 6,
              "ifHCOutUcastPkts": 22,
              "_index": "6",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:e2",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 6 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 9,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 3,
              "flowRate": "4766bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 3136,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 6,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "100mbps",
              "index": 6,
              "ifHCInOctets": 1630,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "1/6",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 1,
              "ifHCInUcastPkts": 22,
              "status": "1"
            },
            {
              "ifIndex": 7,
              "ifHCOutUcastPkts": 5,
              "_index": "7",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:e3",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 7 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 5,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 2,
              "flowRate": "3237bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 1776,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 7,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "100mbps",
              "index": 7,
              "ifHCInOctets": 1461,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "1/7",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 1,
              "ifHCInUcastPkts": 6,
              "status": "1"
            },
            {
              "ifIndex": 8,
              "ifHCOutUcastPkts": 4,
              "_index": "8",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:e4",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 8 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 5,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "2637bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 1845,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 8,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "100mbps",
              "index": 8,
              "ifHCInOctets": 792,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "1/8",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 1,
              "ifHCInUcastPkts": 3,
              "status": "1"
            },
            {
              "ifIndex": 9,
              "ifHCOutUcastPkts": 0,
              "_index": "9",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:e5",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 9 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 9,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 9,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "1/9",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 10,
              "ifHCOutUcastPkts": 0,
              "_index": "10",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:e6",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 10 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 10,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 10,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "1/10",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 11,
              "ifHCOutUcastPkts": 0,
              "_index": "11",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:e7",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 11 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 11,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 11,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "2/1",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 12,
              "ifHCOutUcastPkts": 0,
              "_index": "12",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:e8",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 12 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 12,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 12,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "2/2",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 13,
              "ifHCOutUcastPkts": 0,
              "_index": "13",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:e9",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 13 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 13,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 13,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "2/3",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 14,
              "ifHCOutUcastPkts": 0,
              "_index": "14",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:ea",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 14 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 14,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 14,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "2/4",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 15,
              "ifHCOutUcastPkts": 0,
              "_index": "15",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:eb",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 15 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 15,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 15,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "2/5",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 16,
              "ifHCOutUcastPkts": 0,
              "_index": "16",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:ec",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 16 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 16,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 16,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "2/6",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 17,
              "ifHCOutUcastPkts": 0,
              "_index": "17",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:ed",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 17 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 17,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 17,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "2/7",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 18,
              "ifHCOutUcastPkts": 0,
              "_index": "18",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:ee",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 18 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 18,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 18,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "2/8",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 19,
              "ifHCOutUcastPkts": 0,
              "_index": "19",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:ef",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 19 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 19,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 19,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "2/9",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 22,
              "ifHCOutUcastPkts": 0,
              "_index": "22",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:f2",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 22 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 22,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 22,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "3/2",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 23,
              "ifHCOutUcastPkts": 0,
              "_index": "23",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:f3",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 23 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 23,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 23,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "3/3",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 24,
              "ifHCOutUcastPkts": 0,
              "_index": "24",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:f4",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 24 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 24,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 24,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "3/4",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            },
            {
              "ifIndex": 25,
              "ifHCOutUcastPkts": 0,
              "_index": "25",
              "ifPromiscuousMode": 1,
              "ifType": 6,
              "metaClass": "Port",
              "ifPhysAddress": "00:80:63:cd:ba:f5",
              "type": "电口",
              "speed": 1000,
              "ifDescr": "Module: 1 Port: 25 - 10/100 Mbit TX",
              "ber": "0%",
              "lagId": "1/1",
              "ifHCOutMulticastPkts": 0,
              "vlan": "Vlan1",
              "pvid": 1,
              "ifHCOutBroadcastPkts": 0,
              "flowRate": "0bps",
              "createdTime": 1694600816000,
              "ifHCOutOctets": 0,
              "ifOutErrors": 0,
              "bwUsage": 0,
              "id": 25,
              "ifLinkUpDownTrapEnable": 1,
              "per": "0%",
              "updatedTime": 1694600816000,
              "ifAdminStatus": 1,
              "updatedBy": "admin",
              "ifInDiscards": 0,
              "ifSpeed": "0mbps",
              "index": 25,
              "ifHCInOctets": 0,
              "ifInErrors": 0,
              "ifHCInMulticastPkts": 0,
              "ifOutDiscards": 0,
              "createdBy": "admin",
              "metaTemplate": "component",
              "name": "3/5",
              "operStatus": "1",
              "ifHCInBroadcastPkts": 0,
              "ifOperStatus": 2,
              "ifHCInUcastPkts": 0,
              "status": "1"
            }
          ],
          "model": "HSM-RUGGEDSWITCH",
          "mac": "00:80:63:cd:ba:d5",
          "optical": [
            {
              "updatedTime": 1694600816000,
              "updatedBy": "admin",
              "metaClass": "Port",
              "index": 20,
              "type": "光口",
              "speed": 1000,
              "lagId": 1,
              "vlan": "1",
              "createdBy": "admin",
              "pvid": 1,
              "metaTemplate": "component",
              "name": "2/10",
              "operStatus": "1",
              "createdTime": 1694600816000,
              "id": 20,
              "status": "1",
              "ifOperStatus": 2,
              "ifAdminStatus": 1
            },
            {
              "updatedTime": 1694600816000,
              "updatedBy": "admin",
              "metaClass": "Port",
              "index": 21,
              "type": "光口",
              "speed": 1000,
              "lagId": 1,
              "vlan": "1",
              "createdBy": "admin",
              "pvid": 1,
              "metaTemplate": "component",
              "name": "3/1",
              "operStatus": "1",
              "createdTime": 1694600816000,
              "id": 21,
              "status": "1",
              "ifOperStatus": 2,
              "ifAdminStatus": 1
            }
          ],
          "manufacturer": "赫思曼"
        },
        "resourceId": 8,
        "panel": {
          "background": "panel_background",
          "detailModelList": [
            {
              "direction": 1,
              "height": null,
              "id": 45,
              "type": 1,
              "width": null,
              "x": 63,
              "y": 121
            },
            {
              "direction": 1,
              "height": null,
              "id": 46,
              "type": 1,
              "width": null,
              "x": 102,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 47,
              "type": 1,
              "width": null,
              "x": 102,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 48,
              "type": 1,
              "width": null,
              "x": 141,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 49,
              "type": 1,
              "width": null,
              "x": 141,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 50,
              "type": 1,
              "width": null,
              "x": 180,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 51,
              "type": 1,
              "width": null,
              "x": 180,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 52,
              "type": 1,
              "width": null,
              "x": 229,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 53,
              "type": 1,
              "width": null,
              "x": 229,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 54,
              "type": 1,
              "width": null,
              "x": 268,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 55,
              "type": 1,
              "width": null,
              "x": 268,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 56,
              "type": 1,
              "width": null,
              "x": 308,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 57,
              "type": 1,
              "width": null,
              "x": 308,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 58,
              "type": 1,
              "width": null,
              "x": 347,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 59,
              "type": 1,
              "width": null,
              "x": 347,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 60,
              "type": 1,
              "width": null,
              "x": 396,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 61,
              "type": 1,
              "width": null,
              "x": 396,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 62,
              "type": 1,
              "width": null,
              "x": 435,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 63,
              "type": 1,
              "width": null,
              "x": 435,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 64,
              "type": 1,
              "width": null,
              "x": 474,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 65,
              "type": 1,
              "width": null,
              "x": 474,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 66,
              "type": 1,
              "width": null,
              "x": 513,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 67,
              "type": 1,
              "width": null,
              "x": 513,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 68,
              "type": 1,
              "width": null,
              "x": 562,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 69,
              "type": 1,
              "width": null,
              "x": 562,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 70,
              "type": 1,
              "width": null,
              "x": 601,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 71,
              "type": 1,
              "width": null,
              "x": 601,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 72,
              "type": 1,
              "width": null,
              "x": 640,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 73,
              "type": 1,
              "width": null,
              "x": 640,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 74,
              "type": 1,
              "width": null,
              "x": 679,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 75,
              "type": 1,
              "width": null,
              "x": 679,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 76,
              "type": 1,
              "width": null,
              "x": 728,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 77,
              "type": 1,
              "width": null,
              "x": 728,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 78,
              "type": 1,
              "width": null,
              "x": 767,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 79,
              "type": 1,
              "width": null,
              "x": 767,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 80,
              "type": 1,
              "width": null,
              "x": 806,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 81,
              "type": 1,
              "width": null,
              "x": 806,
              "y": 160
            },
            {
              "direction": 1,
              "height": null,
              "id": 82,
              "type": 1,
              "width": null,
              "x": 845,
              "y": 121
            },
            {
              "direction": 3,
              "height": null,
              "id": 83,
              "type": 1,
              "width": null,
              "x": 845,
              "y": 160
            }
          ],
          "flag": "0",
          "height": 450,
          "id": 1,
          "isDefault": true,
          "label": "网络设备缺省面板",
          "manufacturer": "",
          "model": "",
          "name": "network_default",
          "panelType": 1,
          "portIcon": {
            "electric": {
              "height": 40,
              "id": 2,
              "notWorking": "75b32fe26f814f399cd9aea882c87771",
              "panelId": 1,
              "shutDown": "11a7d20f54dd40f3b52c52dbe549cbeb",
              "type": 1,
              "width": 40,
              "working": "45cebddfbbbc4d2eb8069d102a58957e"
            },
            "hybrid": {
              "height": 40,
              "id": 3,
              "notWorking": "hybrid_not_working",
              "panelId": 1,
              "shutDown": "hybrid_shutdown",
              "type": 3,
              "width": 80,
              "working": "hybrid_working"
            },
            "optical": {
              "height": 40,
              "id": 1,
              "notWorking": "01bacd0982f648059d162ca184aa45ae",
              "panelId": 1,
              "shutDown": "optical_shutdown",
              "type": 2,
              "width": 40,
              "working": "0279a8bfe2c649aa975020a0ac866b6b"
            }
          },
          "remark": "",
          "resourceIds": "",
          "shardPercent": 70,
          "shardType": 1,
          "showType": 1,
          "width": 915
        },
        "config": {
          "resourceId": 8,
          "hasSetting": true,
          "name": "port_panel",
          "id": 10,
          "label": "端口面板",
          "showLabel": "1",
          "frequency": 300
        }
      }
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

                // return {
                //     id: dm.id + '',
                //     label: index + 1, 
                //     type: "port-node",
                //     direction: dm.direction,
                //     x: dm.x,
                //     y: dm.y,
                //     portType: dm.type,
                //     portData: portData
                //   }
                }
              )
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
    width: 900px;
    height: 356px;
    padding-left: 8px;
    padding-right: 8px;
    padding-top: 8px;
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