<template>
    <div class="container" :style="{backgroundColor: containerBackGroundColor}">
        <slot></slot>
    </div>
</template>
<script>
      export default {
        name: 'CommonTemplate',
        props: {
            containerBackGroundColor: {
                type: String,
                default: '#fff'
            },
        }
      }
</script>
<style lang="scss" scoped>
    .container {
        display: flex;
        height: 100%;
    }
</style>