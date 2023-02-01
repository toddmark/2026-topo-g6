<template>
  <left-right-template :leftWidth="250" leftBackGroundColor="#f00" rightBackGroundColor="#0f0" height="300px">
    <div slot="leftside">
      <h1>实时告警左侧栏</h1>
    </div>
    <div slot="rightside">
      <h1>实时告警右侧内容</h1>
    </div>
  </left-right-template>
</template>

<script>
import LeftRightTemplate from '@/components/template/left-right-template';

export default {
  name: 'currentAlarm',
  components: {
    LeftRightTemplate
  },
  computed: {
  },
  data(){
    return {};
  },
  created() { },
  methods: {
  },
};
</script>