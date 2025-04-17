<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="78px" ref="form" class="content-form">
          <hite-collapse>
            <setting :form="form"/>
            <hite-collapse-item title="配置信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="告警等级" prop="alarmLevel">
                      <alarm-input v-model="form.alarmLevel" multiple />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="离线时长" prop="duration">
                      <hite-checkbox-group v-model="form.duration">
                        <hite-checkbox :label="2">2小时</hite-checkbox>
                        <hite-checkbox :label="4">4小时</hite-checkbox>
                        <hite-checkbox :label="6">6小时</hite-checkbox>
                        <hite-checkbox :label="8">8小时</hite-checkbox>
                        <hite-checkbox :label="12">12小时</hite-checkbox>
                        <hite-checkbox :label="24">24小时</hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="资源" prop="resourceId">
                      <resource-picker v-model="form.resourceId" :meta="root" multiple ignore="Subnet,macDevice,hubDevice"></resource-picker>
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

<script src="./setting.js"></script>

<style lang="scss" scoped>
  .widgetDialog-container {
    .input-number-item {
      display: flex;
      .input-number-input {
        flex: 1;
        margin-left: 4px;
        margin-right: 4px;
      }
    }
    .no-label-item {
      padding-right: 40px;
      margin-bottom: 5px;
      line-height: 32px;
      position: relative;
      font-size: 14px;
    }
  }
</style>
