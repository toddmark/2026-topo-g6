<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="88px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <setting :form="form" />
            <hite-collapse-item title="面板配置" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="生效IP网段" prop="includeListArray">
                      <hite-ip-range
                        v-model="form.includeListArray"
                        :multiple="true"
                        default-mode="range"
                      ></hite-ip-range>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="24">
                    <hite-form-item label="排除IP网段" prop="excludeListArray">
                      <hite-ip-range
                        v-model="form.excludeListArray"
                        :multiple="true"
                        default-mode="range"
                      ></hite-ip-range>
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
  .show-type-icon {
    height: 32px;
    line-height: 32px;
  }
}
</style>
