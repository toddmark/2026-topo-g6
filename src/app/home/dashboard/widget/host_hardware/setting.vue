<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="88px" ref="form" class="content-form">
          <hite-collapse>
            <setting :form="form"/>
            <hite-collapse-item title="配置信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源类型" prop="resourceClass">
                      <resource-meta
                        v-model="form.resourceClass"
                        :root="root"
                        ref="resourceClass"
                        @change="resourceClassChange"
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.resourceClass != null && form.resourceClass != ''">
                    <hite-form-item label="资源名称" prop="resourceId">
                      <resource-picker v-model="form.resourceId" :meta="form.resourceClass" v-if="form.resourceClass != null && form.resourceClass != ''" :show-para="true"></resource-picker>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="硬件类型" prop="hardwareType">
                      <hite-select v-model="form.hardwareType" :options="[
                      // {
                      //   name: 'cpu',
                      //   label: 'CPU'
                      // }, {
                      //   name: 'memory',
                      //   label: '内存'
                      // }, 
                      {
                        name: 'fan',
                        label: '风扇'
                      }, {
                        name: 'disk',
                        label: '硬盘'
                      }, {
                        name: 'power',
                        label: '电源'
                      }, {
                        name: 'temperature',
                        label: '温度'
                      }]"></hite-select>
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
</style>