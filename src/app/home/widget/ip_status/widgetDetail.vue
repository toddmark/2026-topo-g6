<template>
  <div class="container widgetDetail-container">
    <section class="main-collapse-wrapper" v-if="step === 1">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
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
                    <hite-form-item label="生效IP" prop="effectIpType">
                      <hite-radio-group v-model="form.effectIpType" :options="effectIpTypeOptions">
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="生效范围" prop="includeListArray">
                      <div class="ips-item" v-for="(item, index) in form.includeListArray" :key="index">
                        <div class="ips-start">
                          <input type="text" class="ip-input" v-model="item[0]">
                          <input type="text" class="ip-input" v-model="item[1]">
                          <input type="text" class="ip-input" v-model="item[2]">
                          <input type="text" class="ip-input" v-model="item[3]">
                        </div>
                        <span class="ip-split">-</span>
                        <div class="ips-end">
                          <input type="text" class="ip-input" v-model="item[0]" disabled>
                          <input type="text" class="ip-input" v-model="item[1]" disabled>
                          <input type="text" class="ip-input" v-model="item[2]" disabled>
                          <input type="text" class="ip-input" v-model="item[4]">
                        </div>
                        <div class="row-btn">
                          <i v-if="index === (form.includeListArray.length-1)" class="row-icon el-icon-plus" @click="addIncludeList"></i>
                          <i v-if="form.includeListArray.length !== 1" class="row-icon el-icon-minus" @click="delIncludeList(index)"></i>
                        </div>
                      </div>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="排除范围" prop="excludeListArray">
                      <div class="ips-item" v-for="(item, index) in form.excludeListArray" :key="index">
                        <div class="ips-start">
                          <input type="text" class="ip-input" v-model="item[0]">
                          <input type="text" class="ip-input" v-model="item[1]">
                          <input type="text" class="ip-input" v-model="item[2]">
                          <input type="text" class="ip-input" v-model="item[3]">
                        </div>
                        <span class="ip-split">-</span>
                        <div class="ips-end">
                          <input type="text" class="ip-input" v-model="item[0]" disabled>
                          <input type="text" class="ip-input" v-model="item[1]" disabled>
                          <input type="text" class="ip-input" v-model="item[2]" disabled>
                          <input type="text" class="ip-input" v-model="item[4]">
                        </div>
                        <div class="row-btn">
                          <i v-if="index === (form.excludeListArray.length-1)" class="row-icon el-icon-plus" @click="addExcludeList"></i>
                          <i v-if="form.excludeListArray.length !== 1" class="row-icon el-icon-minus" @click="delExcludeList(index)"></i>
                        </div>
                      </div>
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
    .dialog-wrapper {
      height: 100%;
      display: flex;
      flex-direction: column;
      .echarts-container {
        background: #fff;
        width: 100%;
        border: 1px solid #1890ff;
        position: relative;
      }
      .table-wrapper {
        height: 100%;
        overflow: auto;
      }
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
    .ip-input {
      width: 30px;
      height: 32px;
      background: #FFFFFF;
      border: 1px solid #D9D9D9;
      outline-style: none;
      border-radius: 4px;
    }
    .row-btn {
      display: flex;
      align-items: center;
      margin-left: 4px;
      .row-icon {
        height: 32px;
        width: 32px;
        line-height: 32px;
        color: #fff;
        font-weight: 600;
        text-align: center;
        font-size: 14px;
        border-radius: 4px 4px 4px 4px;
        border: 1px solid #495778;
        cursor: pointer;
        &:not(:last-of-type) {
          margin-right: 2px;
        }
      }
    }
  }
</style>