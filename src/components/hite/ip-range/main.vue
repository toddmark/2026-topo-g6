<template>
   <div class="ips-wrapper">
    <input :value="ip1" ref="ip1" :readonly="readonlys[0]" @keyup="e => focusValid(e, 1)" class="native-input" />
    <span class="dot">.</span>
    <input :value="ip2" ref="ip2" :readonly="readonlys[1]" @keyup="e => focusValid(e, 2)" class="native-input" />
    <span class="dot">.</span>
    <input :value="ip3" ref="ip3" :readonly="readonlys[2]" @keyup="e => focusValid(e, 3)" class="native-input" />
    <span class="dot">.</span>
    <input :value="ip4" ref="ip4" :readonly="readonlys[3]" @keyup="e => focusValid(e, 4)" class="native-input" />
  </div>
</template>

<script>
  export default {
    name: 'HiteIpRange',
    model: {
      prop: 'value',
      event: 'change'
    },
    props: {
      value: {
        type: [String, Array],
        required: true
      },
      readonly: {
        type: Boolean,
        default: false
      }
    },
    data() {
      return {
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
        this.$emit('change', this.ip1 + '.' + this.ip2 + '.' + this.ip3 + '.' + this.ip4)
      }
    }
  };
</script>
<style lang="scss" scoped>
</style>