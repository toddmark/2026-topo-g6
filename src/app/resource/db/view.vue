<template>
  <div class="container">
    <hite-no-data v-if="status == 404" info="资源已删除!"></hite-no-data>
    <section v-else-if="object != null" class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button @click="toEdit">编辑</hite-button>
        <hite-button v-if="form.monitorState === 1" @click="setCredential">访问凭据</hite-button>
      </div>
      <section class="main-content">
        <form-body v-model="object" :form="form" :mode="mode" ref="form" :readonly="true"></form-body>
      </section>
    </section>
  </div>
</template>

<script src="./view.js"></script>
