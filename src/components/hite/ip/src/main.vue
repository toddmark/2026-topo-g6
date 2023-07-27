<template>
   <div class="ips-wrapper">
    <input :value="ip1" ref="ip1" :disabled="readonlys[0]" @keyup="e => focusValid(e, 1)" class="ip-input" />
    <span class="dot">.</span>
    <input :value="ip2" ref="ip2" :disabled="readonlys[1]" @keyup="e => focusValid(e, 2)" class="ip-input" />
    <span class="dot">.</span>
    <input :value="ip3" ref="ip3" :disabled="readonlys[2]" @keyup="e => focusValid(e, 3)" class="ip-input" />
    <span class="dot">.</span>
    <input :value="ip4" ref="ip4" :disabled="readonlys[3]" @keyup="e => focusValid(e, 4)" class="ip-input" />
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
      const len = vs.length
      this.ip1 = vs[0]||''
      this.ip2 = len >=2 ? vs[1]||'': ''
      this.ip3 = len >=3 ? vs[2]||'': ''
      this.ip4 = len >=4 ? vs[3]||'': ''
    },
    watch: {
      value() {
        const vs = this.value? this.value.split('.'): []
        const len = vs.length
        this.ip1 = vs[0]||''
        this.ip2 = len >=2 ? vs[1]||'': ''
        this.ip3 = len >=3 ? vs[2]||'': ''
        this.ip4 = len >=4 ? vs[3]||'': ''
      }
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
              this.$refs.ip4.$refs.input.blur()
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
              this.$refs.ip4.$refs.input.blur()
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
        this.$emit('change', this.ip1 + '.' + this.ip2 + '.' + this.ip3 + '.' + this.ip4)
      }
    }
  };
</script>
<style lang="scss" scoped>
  .ips-wrapper {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    .ip-input {
      width: 100%;
      min-width: 30px;
      height: 32px;
      background: #21242C;
      border: 1px solid #495778;
      color: #fff;
      outline-style: none;
      border-radius: 4px;
    }
    .dot {
      width: 8px;
      height: 32px;
      line-height: 32px;
      color: #495778;
      text-align: center;
    }
  }
</style>