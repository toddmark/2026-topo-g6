//! 这个列表记载节点的复杂事件
import {
  addTopology,
} from "@/api/topology";

const createTopoGraph = (self) => {
  // self: mainTopo 的 this
  const leftTreeVue = self.getLeftTree();
  leftTreeVue.openNameDialog('拓扑图', null, false,
    (label, form) => {
      addTopology({
        label,
        categoryId: parseInt(form.treeCheck) || 0,
        // sort: paramsTreeNode.sort + 100,
      }).then((res) => {
        if (res.data === null) {
          // this.$message.error(res.message);
          self.$errorTip(res.message);
          return;
        }
        if (res.data) {
          // *1. 刷新树
          self.$store.dispatch("user/getUserInfo").finally(() => leftTreeVue.getCategoryTree());
          // *2. 保存数据

          // *3. 切换到新图
        }
      });
    },
    '创建子图'
  );
}

export {
  createTopoGraph,
}
