<template>
  <div class="container trap-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
            <template #headers>
              <hite-button @click="openSetting">参数</hite-button>
            </template>
            <template v-slot:row="data">
              <span v-if="data.column.name === 'state'">
                {{ data.row.state == 'ON'? '连接': data.row.state == 'OFF'? '断开': data.row.state == 'UK'? '未知': data.row.state }}
              </span>
            </template>
        </hite-main-table>
      </div>
    </div>

    <hite-dialog title="IP监控参数" :visible.sync="setting.visible" width="1000px" height="80%" :append-to-body="false" @close="closeSetting">
      <div class="dialog-wrapper">
        <hite-form v-if="setting.visible" ref="form" :model="setting.settings" label-width="120px" :rules="rules" class="dialog-form">
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="12">
              <hite-form-item label="资源监控间隔(s)" prop="interval">
                <el-input-number v-model="setting.settings.interval" :min="1" :max="60" :controls="false" placeholder="请输入"
                  style="width:100%;" />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="子网监控间隔(s)" prop="otherInterval">
                <el-input-number v-model="setting.settings.otherInterval" :min="10" :controls="false" placeholder="请输入"
                                 style="width:100%;" />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="超时时间(ms)" prop="timeout">
                <el-input-number v-model="setting.settings.timeout" :min="300" :max="10000" :controls="false" placeholder="请输入"
                  style="width:100%;" />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="包数" prop="packageCount">
                <el-input-number v-model="setting.settings.packageCount" :min="1" :max="20" :controls="false" placeholder="请输入"
                  style="width:100%;" />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="包大小(字节)" prop="packageSize">
                <el-input-number v-model="setting.settings.packageSize" :min="10" :max="5000" :controls="false" placeholder="请输入"
                  style="width:100%;" />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="tcp端口" prop="tcpPorts">
                <hite-select v-model="setting.settings.tcpPorts" :options="tcpPortOptions" allow-create filterable default-first-option multiple placeholder="请选择" @change="changePortsOptions"></hite-select>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button  type="default" @click="closeSetting">关闭</hite-button>
        <hite-button @click="saveSetting">保存</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import ipRuleService from "@/api/monitor/ipRuleService.js";
import { getArray } from "@/utils/index";

export default {
  name: "trap",
  components: {},
  computed: {},
  data() {
    const checkTcpPorts = (rule, value, callback) => {
      if (value == null || value.length == 0) {
        callback(new Error('端口不能为空'));
      } else {
        const reg = /^[0-9]+$/
        for(let v of value) {
          if(!reg.test(v)) {
            callback(new Error('端口必须为数字'));
          }
        }
        callback();
      }
    }
    return {
      tableConfig: {
        selectMode: "none",
        columns: [
          { name: "ip", label: "IP地址",  width: 150, type:"IP", widthFixed: true },
          { name: "sources", label: "来源", width: 200, search: false, },
          { name: "state", label: "状态", type: "template", width: 100, search: false, },
          { name: "enabled", label: "启用", type: "enum", options:[{value:true, label: "是"},{value:false, label: "否"}], width: 100, },
          { name: "lastType", label: "检测方法", type: "enum", options:[{value:"PING", label: "Ping"},{value:"SCAN_PORT", label: "端口扫描"}], width: 100, },
          { name: "lastParam", label: "检测参数", width: 200, search: false, },
          { "name": "updatedTime", "label": "更新时间", "type": "Date" }
        ],
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      setting: {
        visible: false,
        settings: null
      },
      rules: {
        tcpPorts: [{ required: true, validator: checkTcpPorts, trigger: 'change' }]
      },
      tcpPortOptions: [],
    };
  },
  created() { },
  methods: {
    loadPage(config) {
      ipRuleService.page(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows.map(item => {
            const sources = getArray(item.sources);

            if (sources.length === 0) {
              item.sources = "";
            } else {
              let sourceCN = ""
              sources.forEach(source => {
                if(source && source.toUpperCase() === 'IP') {
                  sourceCN += '，IP管理'
                } else if(source && source.toUpperCase() === 'RESOURCE') {
                  sourceCN += '，资源管理'
                }
              })
              item.sources = sourceCN.slice(1)
            }

            return item;
          });
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message)
        }
      });
    },
    openSetting(){
      ipRuleService.getConfig().then(res => {
        if (res.status == 200) {
          this.setting.settings = res.data;
          this.setting.visible = true;
          if(this.setting.settings.tcpPorts != null && this.setting.settings.tcpPorts.length > 0) {
            this.setting.settings.tcpPorts.forEach(p => {
              const reg = /^[0-9]+$/
              if(reg.test(p)) {
                const index = this.tcpPortOptions.findIndex(po => po.value == p)
                if(index < 0) {
                  this.tcpPortOptions.push({
                    label: p,
                    value: p
                  })
                }
              }
            })
          }
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    saveSetting(){
      this.$refs.form.validate(valid => {
        if(valid) {
          ipRuleService.setConfig(this.setting.settings).then(res => {
            if (res.status == 200) {
              this.closeSetting();
            } else {
              this.$error("保存失败", res);
            }
          }).catch(err => {
              this.$error("保存失败", res);
          })
        } else {
          return false
        }
      })

    },
    closeSetting(){
      this.setting.visible = false;
      this.setting.settings = null;
    },
    changePortsOptions(param) {
      if(param != null && param.length > 0) {
        param.forEach(p => {
          const reg = /^[0-9]+$/
          if(reg.test(p)) {
            const index = this.tcpPortOptions.findIndex(po => po.value == p)
            if(index < 0) {
              this.tcpPortOptions.push({
                label: p,
                value: p
              })
            }
          }
        })
      }
    },
  },
};
</script>

