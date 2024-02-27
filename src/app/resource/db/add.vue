<template>
  <div class="container" v-if="formName != null && formName != ''">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button permission="resource:resource:add" @click="save">保存</hite-button>
      </div>
      <section class="main-content">
        <form-body v-model="object" :form="form" :mode="mode" ref="form"></form-body>
      </section>
    </section>
  </div>
</template>

<script src="./add.js">
</script>
