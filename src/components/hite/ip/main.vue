<template>
   <div class="ips-wrapper" :class="{ 'ips-wrapper-readonly': ifAllReadOnly }">
    <input :value="ip1" ref="ip1" :readonly="readonlys[0]" @keyup="e => focusValid(e, 1)" class="native-input" @keydown.enter="enter" @blur="handleBlur"/>
    <span class="dot">.</span>
    <input :value="ip2" ref="ip2" :readonly="readonlys[1]" @keyup="e => focusValid(e, 2)" class="native-input"  @keydown.enter="enter" @blur="handleBlur"/>
    <span class="dot">.</span>
    <input :value="ip3" ref="ip3" :readonly="readonlys[2]" @keyup="e => focusValid(e, 3)" class="native-input"  @keydown.enter="enter" @blur="handleBlur"/>
    <span class="dot">.</span>
    <input :value="ip4" ref="ip4" :readonly="readonlys[3]" @keyup="e => focusValid(e, 4)" class="native-input"  @keydown.enter="enter" @blur="handleBlur"/>
  </div>
</template>

<script>
  export default {
    name: 'HiteIp',
    model: {
      prop: 'value',
      event: 'change'
    },
    props: {
      value: {
        type: String
      },
      readonlys: {
        type: Array,
        default: function() {
          return [false, false, false,false]
        }
      }
    },
    data() {
      return {
        ip1: '',
        ip2: '',
        ip3: '',
        ip4: ''
      }
    },
    created() {
      const vs = this.value? this.value.split('.'): []
      this.ip1 = vs[0]||''
      this.ip2 = vs[1]||''
      this.ip3 = vs[2]||''
      this.ip4 = vs[3]||''
    },
    watch: {
      value() {
        const vs = this.value? this.value.split('.'): []
        this.ip1 = vs[0]||''
        this.ip2 = vs[1]||''
        this.ip3 = vs[2]||''
        this.ip4 = vs[3]||''

        const val = this.ip1 + '.' + this.ip2 + '.' + this.ip3 + '.' + this.ip4;
        this.dispatch('ElFormItem', 'el.form.change', [val]);
      }
    },
    computed: {
      ifAllReadOnly() {
        return this.readonlys.every(readonly => readonly);
      },
    },
    methods: {
      focusValid(e, num) {
        e.target.value = e.target.value.replace(/[^\d]/g,'')
        if(parseInt(e.target.value) > 255) {
          e.target.value = '255'
        }
        if(e.key == '.') {
          if(e.target.value != undefined && e.target.value != null && e.target.value != '') {
            if(num === 1) {
              this.$refs.ip2.focus()
            } else if(num === 2) {
              this.$refs.ip3.focus()
            } else if(num === 3) {
              this.$refs.ip4.focus()
            } else if(num === 4) {
              this.$refs.ip4.blur()
            }
          }
          return
        }
        if(e.target.value != undefined && e.target.value != null && e.target.value != '') {
          const inv = parseInt(e.target.value)
          if(num === 1) {
            if(inv != undefined && inv >= 100) {
              this.$refs.ip2.focus()
            }
          } else if(num === 2) {
            if(inv != undefined && inv >= 100) {
              this.$refs.ip3.focus()
            }
          } else if(num === 3) {
            if(inv != undefined && inv >= 100) {
              this.$refs.ip4.focus()
            }
          } else if(num === 4) {
            if(inv != undefined && inv >= 100) {
              this.$refs.ip4.blur()
            }
          }
        }
        this.$emit('inputChange', {num: num, value: e.target.value})

        if(num === 1) {
          this.ip1 = e.target.value
        } else if(num === 2) {
          this.ip2 = e.target.value
        } else if(num === 3) {
          this.ip3 = e.target.value
        } else if(num === 4) {
          this.ip4 = e.target.value
        }
        
        const val = this.ip1 + '.' + this.ip2 + '.' + this.ip3 + '.' + this.ip4;
        
        this.$emit('change', val)
        this.dispatch('ElFormItem', 'el.form.change', [val]);
      },
      validate(){
        if(this.ip1 == null || this.ip1 == ""){
          return false;
        }
        if(this.ip2 == null || this.ip2 == ""){
          return false;
        }
        if(this.ip3 == null || this.ip3 == ""){
          return false;
        }
        if(this.ip4 == null || this.ip4 == ""){
          return false;
        }
        return true;
      },
      enter(event){
        this.$emit("enter", event);
      },
      handleBlur() {
        // 开启宏任务进行获取
        setTimeout(() => {
          const val = this.ip1 + '.' + this.ip2 + '.' + this.ip3 + '.' + this.ip4;
          this.dispatch('ElFormItem', 'el.form.blur', [val]);
        }, 0)
      },
      dispatch(componentName, eventName, params) {
        var parent = this.$parent || this.$root;
        var name = parent.$options.componentName;

        while (parent && (!name || name !== componentName)) {
          parent = parent.$parent;

          if (parent) {
            name = parent.$options.componentName;
          }
        }
        if (parent) {
          parent.$emit.apply(parent, [eventName].concat(params));
        }
      }
    }
  };
</script>
<style lang="scss" scoped>
  .ips-wrapper {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    overflow: auto;
    background: var(--input-bg-color);
    border: 1px solid var(--basic-border-color);
    border-radius: 4px;
    box-sizing: border-box;
    &:hover {
      border-color: var(--input__inner-hover-border);
    }

    &[disabled],
    &[readonly] {
      color: var(--input__inner-disabled-color);
      background: var(--input__inner-disabled-bg);
      border-color: var(--input__inner-disabled-border);
      cursor: default;
    }
    .native-input {
      flex: 1;
      min-width: 30px;
      border: none;
      background: var(--input-bg-color);
      color: var(--basic-font-color);
      &[disabled],
      &[readonly] {
        color: var(--input__inner-disabled-color);
        background: var(--input__inner-disabled-bg);
      }
    }
    .dot {
      display: inline-block;
      width: 2px;
      height: 32px;
      line-height: 30px;
      margin-left: 3px;
      margin-right: 3px;
      color: var(--basic-font-color);
      text-align: center;
    }
  }
  .ips-wrapper-readonly {
    color: var(--input__inner-disabled-color);
    background: var(--input__inner-disabled-bg);
    border-color: var(--input__inner-disabled-border);
    cursor: default;
    &:hover {
      border-color: var(--input__inner-disabled-border);
    }
  }
</style>