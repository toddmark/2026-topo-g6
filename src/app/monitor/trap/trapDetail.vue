<template>
  <div class="container trapDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="主题" prop="label">
                      <hite-input v-model="form.label" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源名称" prop="resourceId">
                      <resource-picker v-model="form.resourceId" :meta="'Resource'" :readonly="true" :composeData="getDefaultResource"></resource-picker>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="资源类型" prop="resourceClass">
                      <resource-meta
                        v-model="form.resourceClass"
                        :root="root"
                        :disabled="true"
                        v-if="form.resourceClass != null && form.resourceClass != ''"
                      ></resource-meta>
                      <hite-input value="其它" disabled v-else></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="管理IP" prop="ip">
                      <hite-input v-model="form.ip" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>                
                  <hite-col :span="12">
                    <hite-form-item label="接收时间" prop="collectTime">
                      <hite-input :value="formatterTime(form.collectTime)" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col> 
                </hite-row>
                <!-- <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="版本" prop="protocol">
                      <hite-select
                        v-model="form.version"
                        :options="snmpOptions"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="共同体名" prop="community">
                      <hite-input v-model="form.community" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row> -->
                <!-- <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="Trap类型" prop="type">
                      <hite-select v-model="form.type" enum="generic_trap" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="企业OID" prop="oid">
                      <hite-input v-model="form.oid" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row> -->
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="日志信息" name="2">
              <main class="content">
                <hite-form-item label="" prop="properties">
                  <div>
                    <hite-static-table
                      ref="table"
                      :value="variableList"
                      :config="tableConfig"
                    >
                    </hite-static-table>
                  </div>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./trapDetail.js">

</script>

<style lang="scss" scoped>
  .trapDetail-container {
  }
</style>