<template>
  <div class="container trapRecognizeEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save" :disabled="!unsave" v-if="form.flag == '1'">保存</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="Trap处理" prop="eventType">
                      <hite-select v-model="form.eventType" enum="monitor_trap_handler" placeholder="请选择"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="TrapOID识别" prop="eventProperty">
                      <hite-select v-model="form.eventProperty" enum="monitor_trap_identify" placeholder="请选择"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="OID" prop="oid">
                      <oid-select v-model="form.oid"></oid-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select
                        v-model="form.flag"
                        :enum="'system_flag'"
                        :disabled="true"
                        placeholder="自定义"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.eventProperty === 'ifOperStatus'">
                  <hite-col :span="12">
                    <hite-form-item label="值" prop="value">
                      <hite-input v-model="form.value" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="端口状态" prop="portStatus">
                      <hite-select v-model="form.portStatus" enum="port_status" placeholder="请选择"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <hite-input :rows="3" placeholder="请输入" v-model="form.description" type="textarea" maxlength="255"/>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>

</div>

</template>

<script src="./trapRecognizeEdit.js">

</script>

<style lang="scss" scoped>
  .trapRecognizeEdit-container {

  }

</style>