<template>
  <div class="container trapSetting-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getTrapAlarmList">
          <template #headers>
            <hite-button type="primary" @click="popReceiveDialog">接收设置</hite-button>
            <hite-button type="primary" @click="addTrapSetting">新增</hite-button>
            <hite-button type="primary" @click="batchDelTrapSetting">删除</hite-button>
          </template>
          <template v-slot:row="data">
            <span
              v-if="data.column.name === 'enable'"
              :class="getTramAlarmStatusColor(data.row.enable)"
            >
              {{ data.row.enable? '启用': '停用' }}
            </span>
            <hite-enum
              v-if="data.column.name === 'level'"
              :class="__getAlarmLevelColor(data.row.level)"
              :value="data.row.level"
              enum="monitor_detector_level"
            ></hite-enum>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="Trap接收设置" :visible.sync="dialogReceiveVisible" width="800px">
      <div class="dialog-wrapper">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="100px" ref="form" class="dialog-form">
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="接收状态">
                <hite-switch
                  v-model="form.enable"
                  active-color="#13ce66"
                  inactive-color="#ff4949">
                </hite-switch>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="保存时间" prop="validity">
                <!-- <el-input-number v-model="form.validity" :min="7" :max="300" controls-position="right"></el-input-number> -->
                <hite-radio-group v-model="form.validity" enum="monitor_trap_validity"></hite-radio-group>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-form-item label="侦听端口" prop="port">
              <hite-select v-model="ports" :options="portOptions" allow-create filterable default-first-option multiple placeholder="请选择" @change="changePortOptions"></hite-select>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="管理IP" prop="ip">
              <hite-ip-range v-model="ips" :multiple="true"></hite-ip-range>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogReceiveVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmReceive">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>
