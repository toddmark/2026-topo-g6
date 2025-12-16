//! 记载节点的复杂事件
import { groupBy, cloneDeep } from "lodash";
import {
  addTopology,
  topologySave,
} from "@/api/topology";

import resourceService from "@/api/cmdb/resourceService";
import { isFloatImgById, isTerminalNode } from "../../../g6Assets/utils";


const createTopoGraph = (self) => {
  const leftTreeVue = self.getLeftTree();
  leftTreeVue.openNameDialog('拓扑图', null, false,
    (label, form) => {
      const currentTopoNode = JSON.parse(window.localStorage.getItem("currentTopoNode"));
      // return;
      addTopology({
        label,
        categoryId: parseInt(form.treeCheck) || 0,
        sort: parseInt(form.treeCheck) ? 100 : currentTopoNode.sort,
      }).then((res) => {
        if (res.data === null) {
          // this.$message.error(res.message);
          self.$errorTip(res.message, {
            confirmFn: () => {
              createTopoGraph(self);
            }
          });
          return;
        }
        if (res.data) {
          // *1. 刷新树
          // !一定要先去获取用户数据，因为要更新拓扑权限
          self.$store.dispatch("user/getUserInfo").finally(() => {
            // *2. 保存数据
            const allSelectedNodes = self.graph
              .findAllByState("node", "selected")
              .filter((item) => {
                const model = item.getModel();
                // 过滤掉浮动背景和终端定位节点
                return !isFloatImgById(model.id) && !isTerminalNode(model);
              });
            const getAllEdge = [];
            allSelectedNodes.forEach(item => {
              const edgesOnNode = item.getEdges();
              if (edgesOnNode.length > 0) {
                edgesOnNode.forEach((item) => {
                  getAllEdge.push(cloneDeep(item.getModel()));
                });
              }
            })

            // getModel每次返回都是同一个对象引用，不能这么做，要复制一份
            let elements = allSelectedNodes.map((item) =>
              cloneDeep(item.getModel())
            );

            // 用于id字段映射到资源id
            const graphIdToResourceIDMap = elements.reduce((acc, item) => {
              acc[item.id] = item.resourceId;
              return acc;
            }, {});

            elements = elements.map(item => {
              const newItem = structuredClone(item)
              newItem.tempId = item.id;
              delete newItem.id
              return newItem;
            });

            const lines = [];
            const linesGroup = groupBy(getAllEdge, (item) => item.id);
            Object.keys(linesGroup).forEach(item => {
              if (linesGroup[item].length > 1) {
                delete linesGroup[item][0].id;
                const line = linesGroup[item][0];
                line.tempFromId = line.source;
                line.tempToId = line.target;
                delete line.fromId;
                delete line.toId;
                if (!line.config?.notSave) {
                  lines.push(line)
                }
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
              leftTreeVue.getCategoryTree(() => {
                // leftTreeVue.nodeClick({ id: treeId, isLeaf: true });
                self.$success("子图创建成功！")
              })
            })
          });
        }
      });
    },
    '创建'
  );
}

const deleteEventHandle = (allSelectedNodes, allSelectedEdges, mainTopo, event) => {
  return {
    label: "删除资源",
    name: "resourceDelete",
    onClick: () => {
      const deleteGroup = [];
      const deleteItems = [];
      allSelectedNodes.forEach(item => {
        const model = item.getModel();
        if (model.resourceId) {
          deleteGroup.push(model.resourceId)
          deleteItems.push(item);
        }
      })

      allSelectedEdges.forEach(item => {
        const model = item.getModel();
        if (model.resourceId) {
          deleteGroup.push(model.resourceId)
          deleteItems.push(item);
        }
      })

      if (event && event.item) {
        const model = event.item.getModel();
        if (model.resourceId) {
          // 右键物理资源的场景
          deleteGroup.push(model.resourceId)
          deleteItems.push(event.item);
        }
      }
      if (deleteGroup.length === 0) {
        // 删除图元
        mainTopo.delete({
          callback: () => {
            mainTopo.save();
          }
        });
      } else {
        //删除资源
        mainTopo.$hiteConfirm('确认删除选中的资源吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          resourceService.deletesByTopology(deleteGroup.join(',')).then(res => {
            if (res.status == 200) {
              mainTopo.$deleteInfo(res.data);
              deleteItems.forEach(item => {
                mainTopo.graph.removeItem(item);
              })
              mainTopo.graph.emit('aftercreateedge')
            } else {
              mainTopo.$error("删除失败", res);
            }
          })
        }).catch(res => {

        })
      }


    },
  }
}

export {
  createTopoGraph,
  deleteEventHandle
}
