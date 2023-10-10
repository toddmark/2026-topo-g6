import Vue from 'vue';
import commonTemplate from '@/components/template/common-template/index.vue'
import leftRightTemplate from '@/components/template/left-right-template/index.vue'

const files = require.context('@/components/template', true, /index.vue$/);
files.keys().forEach(item => {
  const component = files(item).default;
  if(component.disabled){
  }else{
    Vue.component(component.name, component);
  }
})

export default {
}
