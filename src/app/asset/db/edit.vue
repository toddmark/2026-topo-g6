<template>
  <div class="container" v-if="object != null">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button  type="default" @click="goback">返回</hite-button>
        <hite-button :disabled="!unsave" @click="save">保存</hite-button>
      </div>
      <section class="main-content">
        <form-body v-model="object" :form="form" :mode="mode" ref="form"></form-body>
      </section>
    </section>
  </div>
</template>

<script src="./edit.js">
</script>
