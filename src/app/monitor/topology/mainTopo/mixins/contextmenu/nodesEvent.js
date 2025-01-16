//! 这个列表记载节点的复杂事件
import {
  addTopology,
  topologySave,
} from "@/api/topology";

const createTopoGraph = (self) => {
  // self: mainTopo 的 this
  const leftTreeVue = self.getLeftTree();
  leftTreeVue.openNameDialog('拓扑图', null, false,
    (label, form) => {
      const currentTopoNode = JSON.parse(window.localStorage.getItem("currentTopoNode"));
      addTopology({
        label,
        categoryId: parseInt(form.treeCheck) || 0,
        sort: parseInt(form.treeCheck) ? 100 : currentTopoNode.sort,
      }).then((res) => {
        if (res.data === null) {
          // this.$message.error(res.message);
          self.$errorTip(res.message);
          return;
        }
        if (res.data) {
          // *1. 刷新树
          // !一定要先去获取用户数据，因为要更新拓扑权限
          self.$store.dispatch("user/getUserInfo").finally(() => {
            leftTreeVue.getCategoryTree()
            // *2. 保存数据
            const allSelectedNodes = self.graph.findAllByState("node", "selected");
            const getAllEdge = [];
            allSelectedNodes.forEach(item => {
              const edgesOnNode = item.getEdges();
              if (edgesOnNode.length > 0) {
                edgesOnNode.forEach(item => {
                  getAllEdge.push(item.getModel());
                })
              }
            })

            let elements = allSelectedNodes.map(item => item.getModel());

            // 用于id字段映射到资源id
            const graphIdToResourceIDMap = elements.reduce((acc, item) => {
              acc[item.id] = item.resourceId;
              return acc;
            }, {});

            elements = elements.map(item => {
              item.tempId = item.id;
              delete item.id
              return item;
            });

            const lines = [];
            const linesGroup = Object.groupBy(getAllEdge, (item) => item.id);
            Object.keys(linesGroup).forEach(item => {
              if (linesGroup[item].length > 1) {
                delete linesGroup[item][0].id;
                const line = linesGroup[item][0];
                line.tempFromId = line.source;
                line.tempToId = line.target;
                delete line.fromId;
                delete line.toId;
                lines.push(line)
              }
            })

            const topologySaveData = {
              id: res.data,
              config: self.config,
              elements,
              lines,
            };
            const treeId = res.data;
            topologySave(topologySaveData).then((res) => {
              // *3. 切换到新图
              leftTreeVue.nodeClick({ id: treeId, isLeaf: true });
              self.$success("子图创建，切换成功！")
            })
          });
        }
      });
    },
    '创建子图'
  );
}

export {
  createTopoGraph,
}
