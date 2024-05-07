<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="88px" ref="form" class="content-form">
          <hite-collapse>
            <setting :form="form"/>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./setting.js"></script>

<style lang="scss" scoped>
</style>