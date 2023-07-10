<template>
  <div class="container" v-if="object != null">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="toAdd">新增</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
      </div>
      <section class="main-content">
        <form-detail v-model="object" :form="form" :mode="mode" ref="form"></form-detail>
      </section>
    </section>
  </div>
</template>

<script src="./edit.js">
</script>
