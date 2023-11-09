<template>
  <div class="container widgetDetail-container">
    <section class="main-collapse-wrapper" v-if="step === 1">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="88px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本配置" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="面板名称" prop="label">
                      <hite-input v-model="form.label" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="显示标题">
                      <hite-checkbox :value="form.showLabel === '1'" @change="v => form.showLabel = v? '1': '0'"></hite-checkbox>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="刷新频率" prop="frequency">
                      <hite-select v-model="form.frequency" enum="monitor_sampling_interval" :ignore="[0]"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="面板配置" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="生效范围" prop="includeListArray">
                      <hite-ip-range v-model="form.includeListArray" :multiple="true" :modes="['range']" default-mode="range"></hite-ip-range>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="排除范围" prop="excludeListArray">
                      <hite-ip-range v-model="form.excludeListArray" :multiple="true" :modes="['range']" default-mode="range"></hite-ip-range>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <template v-if="step === 2">
      <scatter-chart></scatter-chart>
    </template>
  </div>
</template>

<script src="./widgetDetail.js">

</script>

<style lang="scss" scoped>
  .widgetDetail-container {
    .main-collapse-wrapper .main-content .content {
      padding: 24px 24px 0px 20px;
    }
    .ips-item {
      display: flex;
      &:nth-child(n + 2) {
        margin-top: 8px;
      }
      .ip-split {
        font-size: 8px;
        height: 32px;
        line-height: 32px;
        margin-left: 4px;
        margin-right: 4px;
      }
    }
    .row-btn {
      display: flex;
      align-items: center;
      margin-left: 4px;
      .row-icon {
        height: 32px;
        width: 32px;
        line-height: 32px;
        color: var(--basic-font-color);
        font-weight: 600;
        text-align: center;
        font-size: 14px;
        border-radius: 4px 4px 4px 4px;
        border: 1px solid var(--basic-border-color);
        cursor: pointer;
        &:not(:last-of-type) {
          margin-right: 2px;
        }
      }
    }
  }
</style>