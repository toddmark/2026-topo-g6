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
                        childFilter="network, host, Link, terminal, database, middleware"
                        ref="resourceClass"
                        @change="resourceClassChange"
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.resourceClass != null && form.resourceClass != ''">
                    <hite-form-item label="资源名称" prop="resourceId">
                      <resource-picker v-model="form.resourceId" :meta="form.resourceClass" :show-para="true"></resource-picker>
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
