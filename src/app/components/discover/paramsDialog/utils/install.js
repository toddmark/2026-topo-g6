import Vue from 'vue';

const files = require.context('@/app/components/discover/paramsDialog', false, /index.vue$/);
files.keys().forEach(item => {
  const component = files(item).default;
  if(component.disabled){
  }else{
    Vue.component(component.name, component);
  }
})

export default {
}
