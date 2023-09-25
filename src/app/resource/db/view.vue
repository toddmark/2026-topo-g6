<template>
  <div class="container" v-if="object != null">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="toEdit">编辑</hite-button>
      </div>
      <section class="main-content">
        <form-body v-model="object" :form="form" :mode="mode" ref="form" :readonly="true"></form-body>
      </section>
    </section>
  </div>
</template>

<script src="./view.js"></script>
