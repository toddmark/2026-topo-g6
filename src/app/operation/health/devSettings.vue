<template>
  <div class="container health-dev-settings-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="saveSettings">保存</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="settings" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="参数设置" name="1">
              <main class="content">
                <hite-row v-for="category in settings" :key="category.name">
                  <hite-form-item :label="category.label">
                    <hite-static-table ref="table" :value="variableList" :config="tableConfig">

                    </hite-static-table>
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

<script src="./devSettings.js">
</script>

<style lang="scss" scoped>
.health-dev-settings-container {

}
</style>
