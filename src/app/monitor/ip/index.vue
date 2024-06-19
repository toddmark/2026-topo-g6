<template>
  <div class="container trap-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
            <template #headers>
              <hite-button @click="openSetting">参数</hite-button>
            </template>
        </hite-main-table>
      </div>
    </div>

    <hite-dialog title="IP监控参数" :visible.sync="setting.visible" width="1000px" height="80%" :append-to-body="false" @close="closeSetting">
      <div class="dialog-content">
        <hite-form v-if="setting.visible" ref="form" :model="setting.settings" label-width="120px" :rules="rules">
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="12">
              <hite-form-item label="间隔(s)" prop="interval">
                <el-input-number v-model="setting.settings.interval" :min="1" :max="60" :controls="false" placeholder="请输入"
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
    return {
      tableConfig: {
        selectMode: "none",
        columns: [
          { name: "ip", label: "IP地址", width: 120, type: "IP", },
          { name: "enabled", label: "开启", type: "enum", options:[{value:true, label: "是"},{value:false, label: "否"}], width: 100, },
          { name: "sources", label: "来源", width: 200, search: false, },
          { name: "state", label: "状态", width: 100, search: false, },
          { "name": "updatedTime", "label": "更新时间", "type": "Date" }
        ],
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      setting: {
        visible: false,
        settings: null
      },
      rules: {}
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
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    saveSetting(){
      ipRuleService.setConfig(this.setting.settings).then(res => {
        if (res.status == 200) {
          this.closeSetting();
        } else {
          this.$error("保存失败", res);
        }
      }).catch(err => {
          this.$error("保存失败", res);
      })
    },
    closeSetting(){
      this.setting.visible = false;
      this.setting.settings = null;
    }
  },
};
</script>

