<template>
  <div class="container trap-translate-base-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <slot/>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="label">
                      <hite-input v-model="form.label" :placeholder="isReadonly('label')?'': '请输入'" maxlength="500" :readonly="isReadonly('label')"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记" prop="flag">
                      <hite-select v-model="form.flag" enum="system_flag" :disabled="true"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="OID" prop="oid">
                      <hite-input v-model="form.oid" :placeholder="isReadonly('oid')?'': '请输入'" maxlength="255" :readonly="isReadonly('oid')"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="值" prop="value">
                      <hite-input v-model="form.value" :placeholder="isReadonly('value')?'': '请输入'" maxlength="255" :readonly="isReadonly('value')"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="企业OID" prop="enterprise">
                      <hite-input v-model="form.enterprise" :placeholder="isReadonly('enterprise')?'': '请输入'" maxlength="255" :readonly="isReadonly('enterprise')"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="企业特殊码" prop="specificTrap">
                      <hite-input v-model="form.specificTrap" :placeholder="isReadonly('specificTrap')?'': '请输入'" style="width:100%;" :disabled="isReadonly('specificTrap')"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="版本" prop="version">
                      <hite-select v-model="form.version" :disabled="isReadonly('version')" :options="[{label: 'V1',value: 'V1'}, {label: 'V2C',value: 'V2C'}]" />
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

<script src="./base.js">
</script>

<style lang="scss" scoped>
.trap-translate-base-container {

}
</style>
