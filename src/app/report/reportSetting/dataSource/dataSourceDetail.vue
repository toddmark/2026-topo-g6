<template>
  <div class="container dataSourceDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-permission-button type="primary" permission="report:dataSource:edit" @click="goEdit">编辑</hite-permission-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="数据源名称" prop="name">
                      <hite-input v-model="form.name" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select v-model="form.flag" enum="system_flag" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="数据源类型" prop="dsType">
                      <hite-select v-model="form.dsType" enum="report_ds_type" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <JDBC v-if="form.dsType === 'JDBC'" ref="JDBC" readonly :dsForm="dsForm"></JDBC>
                <PERFORMANCE v-else-if="form.dsType === 'PERFORMANCE'" ref="PERFORMANCE" readonly :dsForm="dsForm"></PERFORMANCE>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section> 
</div>

</template>

<script src="./dataSourceDetail.js">

</script>

<style lang="scss" scoped>
  .dataSourceDetail-container {
  }

</style>