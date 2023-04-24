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
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="数据库" prop="dbType">
                      <hite-select v-model="form.dbType" enum="report_db_type" placeholder="请选择"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="URL" prop="url">
                    <hite-input v-model="form.url" placeholder="请输入"></hite-input>
                  </hite-form-item>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="用户名" prop="username">
                      <hite-input v-model="form.username" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="密码" prop="password">
                      <hite-input v-model="form.password" :type="showPwd? 'text': 'password'" placeholder="请输入">
                        <div class="append-icon" slot="append" @click="showPwd = !showPwd">
                          <svg-icon
                            :icon-class="showPwd? 'eye-see': 'eye-hidden'"
                            style="width: 16px; height: 16px"
                            :class-name="showPwd? 'eye-see': 'eye-hidden'"
                          />
                        </div>
                      </hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" placeholder="请输入"></hite-input>
                    </hite-form-item>
                </hite-row>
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
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  
  .table_first {
      color: #1890FF;
  }
  
</style>