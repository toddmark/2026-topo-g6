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
    
    <hite-dialog title="IP监控参数" :visible.sync="sync.visible" width="1000px" height="80%" :append-to-body="false" @close="closeSetting">
      <div class="dialog-content">
        <hite-form ref="form" :model="settings" label-width="120px" :rules="rules">
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="12">
              <hite-form-item label="IP地址" prop="ipAddress" key="ipAddress">
                <ip-picker v-model="config.params.ipAddress" />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="端口" prop="port" key="port">
                <el-input-number v-model="config.params.port" :min="1" :max="8000" :controls="false" placeholder="请输入"
                  style="width:100%;" />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="用户名" prop="userName" key="userName">
                <hite-input v-model="config.params.userName" placeholder="请输入" :maxlength="50"></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="密码" prop="password" key="password">
                <hite-input v-model="config.params.password" type="password" :show-password="false" placeholder="请输入"
                  :maxlength="255"></hite-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="12">
              <hite-form-item label="采集器" prop="samplingId" key="samplingId">
                <sampling-select v-model="config.params.samplingId"></sampling-select>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row v-if="result" :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="24">
              <hite-form-item label="执行结果" key="result">
                <div class="excute-result"><i class="el-icon-success"></i>访问正常</div>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button  type="default" @click="closeSetting">关闭</hite-button>
        <hite-button @click="confirmSetting">保存</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import ipRuleService from "@/api/monitor/ipRuleService.js";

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
          { name: "sources", label: "来源", width: 120, },
          { "name": "updatedTime", "label": "更新时间", "type": "Date" }
        ],
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      settings: {},
      rules: {}
    };
  },
  created() { },
  methods: {
    loadPage(config) {
      ipRuleService.page(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message)
        }
      });
    },
  },
};
</script>

