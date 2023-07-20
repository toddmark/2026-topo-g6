<template>
   <div class="ips-wrapper">
    <el-input-number v-model="ip1" ref="ip1" :disabled="readonlys[0]" @change="ipChange" @keyup.native="e => focusValid(e, 1)" :min="1" :max="255" class="ip-input" :controls="false"></el-input-number>
    <span class="dot">.</span>
    <el-input-number v-model="ip2" ref="ip2" :disabled="readonlys[1]" @change="ipChange" @keyup.native="e => focusValid(e, 2)" :min="0" :max="255" class="ip-input" :controls="false"></el-input-number>
    <span class="dot">.</span>
    <el-input-number v-model="ip3" ref="ip3" :disabled="readonlys[2]" @change="ipChange" @keyup.native="e => focusValid(e, 3)" :min="0" :max="255" class="ip-input" :controls="false"></el-input-number>
    <span class="dot">.</span>
    <el-input-number v-model="ip4" ref="ip4" :disabled="readonlys[3]" @change="ipChange" @keyup.native="e => focusValid(e, 4)" :min="0" :max="255" class="ip-input" :controls="false"></el-input-number>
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
        ip1: undefined,
        ip2: undefined,
        ip3: undefined,
        ip4: undefined
      }
    },
    created() {
      const vs = this.value? this.value.split('.'): []
      const len = vs.length
      this.ip1 = vs[0]
      this.ip2 = len >=2 ? vs[1]: undefined
      this.ip3 = len >=3 ? vs[2]: undefined
      this.ip4 = len >=4 ? vs[3]: undefined
    },
    watch: {
      value() {
        const vs = this.value? this.value.split('.'): []
        const len = vs.length
        this.ip1 = vs[0]
        this.ip2 = len >=2 ? vs[1]: undefined
        this.ip3 = len >=3 ? vs[2]: undefined
        this.ip4 = len >=4 ? vs[3]: undefined
      }
    },
    methods: {
      ipChange() {
        this.$emit('change', this.ip1 + '.' + this.ip2 + '.' + this.ip3 + '.' + this.ip4)
      },
      focusValid(e, num) {
        const inv = e.target.value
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
        this.$emit('inputChange', {num: num, value: inv})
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
      min-width: 30px;
      height: 32px;
      background: #21242C;
      border: 1px solid #495778;
      color: #fff;
      outline-style: none;
      border-radius: 4px;
      ::v-deep {
        .el-input {
          height: 100%;
          .el-input__inner {
            padding-left: 4px;
            padding-right: 4px;
            font-size: 12px;
            border: 0 none;
            height: 100%;
          }
        }
      }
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