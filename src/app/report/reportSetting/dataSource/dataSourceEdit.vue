<template>
  <div class="container dataSourceEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-permission-button type="primary" permission="report:dataSource:add" @click="dataSourceAdd">新增</hite-permission-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="数据源名称" prop="name">
                      <hite-input v-model="form.name" placeholder="请输入"></hite-input>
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
                      <hite-select v-model="form.dsType" enum="report_ds_type" placeholder="请选择"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <JDBC v-if="form.dsType === 'JDBC'" ref="JDBC" :dsForm="dsForm"></JDBC>
                <PERFORMANCE v-else-if="form.dsType === 'PERFORMANCE'" ref="PERFORMANCE" :dsForm="dsForm"></PERFORMANCE>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section> 
</div>

</template>

<script src="./dataSourceEdit.js">

</script>

<style lang="scss" scoped>
  .dataSourceEdit-container {
  }
  
</style>