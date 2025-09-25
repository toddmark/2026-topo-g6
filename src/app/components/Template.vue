<template>
  <div class="template-container">
    <h1>{{ title }}</h1>
    <p>{{ description }}</p>
    <!-- 在此处添加您的模板内容 -->
  </div>
</template>

<script>
export default {
  name: 'Template',
  props: {
    // 定义需要从父组件传递的属性
  },
  data() {
    return {
      title: 'Vue2 Template',
      description: '这是一个Vue2模板组件'
    };
  },
  computed: {
    // 计算属性
  },
  watch: {
    // 监听器
  },
  created() {
    // 实例创建完成后调用
  },
  mounted() {
    // 实例挂载完成后调用
  },
  beforeDestroy() {
    // 实例销毁前调用
  },
  methods: {
    // 方法定义
  }
};
</script>

<style lang="scss" scoped>
.template-container {
  padding: 20px;
}
</style>