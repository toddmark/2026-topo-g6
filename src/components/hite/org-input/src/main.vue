<template>
  <el-input
    :value="orgNames"
    :readonly="true"
    :validateEvent="false"
    :suffixIcon="suffixIcon"
    :prefixIcon="prefixIcon"
    :label="label"
    v-on="$listeners"
    v-bind="$attrs"
    ref="elInput"
  >
    <template v-slot:prepend>
      <slot name="prepend"></slot>
    </template>
    <template v-slot:prefix>
      <slot name="prefix"></slot>
    </template>
    <template v-slot:suffix>
      <slot name="suffix"></slot>
    </template>
    <template v-slot:append>
      <slot name="append"></slot>
    </template>
  </el-input>
</template>

<script>
  export default {
    name: 'HiteOrgInput',
    inheritAttrs: false,
    props: {
      suffixIcon: String,
      prefixIcon: String,
      label: String,
      orgId: {
        type: Number
      }
    },
    model: {
      prop: 'orgId',
      event: 'change'
    },
    data() {
      return {
        orgNames: '',
        treeData: []
      }
    },
    watch: {
      orgId() {
        this.init()
      },
      orgNames(v) {
        this.$emit('input', v)
      }
    },
    created() {
      this.treeData = JSON.parse(localStorage.getItem('treeData'))
      this.initNodeParent(null, this.treeData)
      this.init()
    },
    methods: {
      focus() {
        this.$refs.elInput.focus()
      },
      init() {
        const node = this.getNode(this.treeData)
        if(node) {
          this.orgNames = this.getOrgNames(node)
        }
      },
      initNodeParent(p, datas) {
        datas.forEach(data => {
          data.parent = p
          if(data.children && data.children.length > 0) {
            this.initNodeParent(data, data.children)
          }
        })
      },
      getNode(datas) {
        for(let i = 0; i < datas.length; i++) {
          const data = datas[i]
          if(data.id == this.orgId) {
            return data
          }
          if(data.children && data.children.length > 0) {
            return this.getNode(data.children)
          }
        }
        return null
      },
      getOrgNames(node) {
        let tempDepartFormat = node.name
        while(node.parent) {
          let pNode = node.parent
          tempDepartFormat = pNode.name + '/' + tempDepartFormat
          node = pNode
        }
        return tempDepartFormat
      }
    }
  };
</script>