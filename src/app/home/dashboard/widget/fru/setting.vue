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
                    <hite-form-item label="资源" prop="resourceId">
                      <resource-picker v-model="form.resourceId" :meta="root" :show-para="true"></resource-picker>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="布局" prop="layout">
                      <el-radio-group v-model="form.layout">
                        <el-radio :label="4">一行四列</el-radio>
                        <el-radio :label="2">一行两列</el-radio>
                      </el-radio-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="类型" prop="fruType" class="fru-type-item">
                      <hite-checkbox-group-enum v-model="form.fruType" enum="fru_type_enum" />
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
.fru-type-item {
  width: fit-content;
}
</style>