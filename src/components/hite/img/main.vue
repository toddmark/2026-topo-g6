<template>
  <img v-if="code != null && code != ''" :src="'ops/api/v1/icon/download/' + code">
</template>

<script>
  export default {
    name: 'HiteImg',
    props: {
      code: {
        type: String,
      },
    },
    data() {
      return {
      }
    },
    created() {
    },
    watch: {
    },
    methods: {
    }
  };
</script>