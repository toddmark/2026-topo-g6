<template>
  <span style="border:1px dashed #cfd2d6; border-radius: 5px;display: flex; min-height: 32px;" v-html="html"></span>
</template>

<script>
export default {
  props: {
    value: {},
    element: {
      required: false
    },
    form: {
      required: false,
    },
  },
  watch: {},
  methods: {},
  computed: {
    html() {
      return this.element.parameters.html;
    }
  }
};
</script>
