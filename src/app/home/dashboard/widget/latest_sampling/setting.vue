<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="88px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="面板名称" prop="label">
                      <hite-input v-model="form.label"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="刷新频率" prop="frequency">
                      <hite-select v-model="form.frequency" enum="widget_frequency"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="显示标题">
                      <hite-checkbox :value="form.showLabel === '1'" @change="v => form.showLabel = v? '1': '0'"></hite-checkbox>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="配置信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源名称" prop="resourceId">
                      <resource-picker v-model="form.resourceId" @change="resourceChange" :show-para="true"></resource-picker>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.resourceId != null">
                    <hite-form-item label="资源类型" prop="resourceClass">
                      <resource-meta
                        v-model="form.resourceClass"
                        :root="root"
                        :disabled="form.resourceId != -1"
                        @change="resourceClassChange"
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.resourceClass != null && form.resourceClass != ''">
                  <hite-col :span="24">
                    <hite-form-item label="指标" prop="indicator">
                      <!-- <hite-reference :items="form.indicator" paramKey="name" paramLabel="label" @closeItem="closeIndicator" multiple placeholder="请选择">
                        <div class="append-icon" @click="openIndicatorDialog">
                          <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                        </div>
                      </hite-reference> -->
                      <div class="checkbox-group-wrapper">
                        <hite-checkbox-group  v-model="form.indicator">
                          <hite-checkbox :label="item.value" v-for="item in indicatorOptions" :key="item.value">
                            <span class="checkbox-label" :title="item.label">{{ item.label }}</span>
                          </hite-checkbox>
                        </hite-checkbox-group>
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
  </div>
</template>

<script src="./setting.js"></script>

<style lang="scss" scoped>
  .widgetDialog-container {
    .checkbox-group-wrapper {
      line-height: 22px;
      background: var(--select-el-tag_bg);
      padding: 4px 8px;
      .hite-check-group {
        white-space: normal;
      }
      .el-checkbox {
        display: inline-flex;
        justify-content: flex-start;
        align-items: center;
        ::v-deep {
          .checkbox-label {
            display: inline-block;
            width: 210px;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
          }
        }
      }
    }
  }
</style>