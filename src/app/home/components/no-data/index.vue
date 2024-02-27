<template>
  <div class="no-data">
    <div class="no-data-icon">
      <svg-icon
        :icon-class="$$theme == 'dark'? 'wd-nodata-dark': 'wd-nodata-light'"
        style="width: 80px; height: 64px; vertical-align: middle;"
        class-name="wd-nodata"
      />
      <p>{{ text }}</p>
    </div>
  </div>
</template>
<script>
  export default {
    name: 'no-data',
    props: {
      text: {
        type: String,
        default: 'N/A'
      }
    },
    data() {
      return {
      }
    },
    mounted() {
    },
    methods: {
    }
  }
</script>
<style lang="scss" scoped>
.no-data {
  width: 100%;
  height: 100%;
  min-height: 86px;
  text-align: center;
  // position: relative;
  .no-data-icon {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
  p {
    height: 22px;
    font-size: 14px;
    font-weight: 400;
    color: var(--basic-font-color);
    line-height: 22px;
  }
}
</style>