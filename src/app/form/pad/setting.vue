<template>
    <el-row>
      <component :is="value.setting" :element="value" :metaClass="metaClass"></component>
    </el-row>
</template>

<script>

export default {
  model: {
    prop: "value",
    event: ["change"],
  },
  components: {},
  props: {
    value: {
      required: false,
    },
    metaClass: {
      required: false,
    },
  },
};
</script>
