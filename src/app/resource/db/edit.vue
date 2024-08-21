<template>
  <div class="container" v-if="object != null">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button @click="save" :disabled="!unsave">保存</hite-button>
        <hite-button v-permission="$ifLikeAdministrator() || [`cmdb:resource:${meta}:add`]" @click="toAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <form-body
          v-model="object"
          :form="form"
          :mode="mode"
          ref="form"
          @dirty="onDirty"
        ></form-body>
      </section>
    </section>
  </div>
</template>

<script src="./edit.js">
</script>
