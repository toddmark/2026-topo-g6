<template>
  <span class="thisOrgNav">
    {{ orgNames }}
  </span>
</template>
<script>
  export default {
    name: 'HiteOrgNav',
    props: {
      orgId: {
        type: Number
      }
    },
    data() {
      return {
        orgNames: '',
        treeData: []
      }
    },
    watch: {
      orgId(val) {
        if(val != null && val != '') {
          this.init()
        } else {
          this.orgNames = ''
        }
      }
    },
    created() {
      this.treeData = JSON.parse(localStorage.getItem('treeData'))
      this.initNodeParent(null, this.treeData)
      if(this.orgId != null && this.orgId != '') {
        this.init()
      } else {
        this.orgNames = ''
      }
    },
    methods: {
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
            const result = this.getNode(data.children)

            if (result) {
              return result;
            }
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
  }
</script>