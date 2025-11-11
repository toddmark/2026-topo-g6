//! 记载节点的复杂事件
import { groupBy } from "lodash";
import {
  addTopology,
  topologySave,
} from "@/api/topology";

import resourceService from "@/api/cmdb/resourceService";
import { isFloatImgById } from "../../../g6Assets/utils";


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
              //NMS2-6505 新增拓扑图，名称重复，提示拓扑图已存在，确认后应返回输入拓扑图名称的框体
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
            const allSelectedNodes = self.graph.findAllByState("node", "selected").filter(item => !isFloatImgById(item.getModel().id));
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
                lines.push(line)
              }
            })

            // 泰雷兹默认展开
            // self.config.topoAlarm = true;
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
                //NMS2-8508 【泰雷兹】快捷创建拓扑图后，弹出的提示不对“子图创建，切换成功”
                leftTreeVue.nodeClick({ id: treeId, isLeaf: true });
                self.$success("子图创建，切换成功！")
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
          resourceService.deletes(deleteGroup.join(',')).then(res => {
            if (res.status == 200) {
              mainTopo.$deleteInfo(res.data);
              deleteItems.forEach(item => {
                if (!item.destroyed) {
                  const model = item.getModel();
                  const deleteItem = mainTopo.graph.findById(model.id);
                  if (deleteItem) {
                    mainTopo.graph.removeItem(item);
                  }
                }
              })
              mainTopo.getLeftTree().getCategoryTree(() => {
                const nodes = mainTopo.graph.getNodes().map(item => item.getModel());
                mainTopo.getLeftTree().renderDevice({
                  nodes: nodes,
                  treeId: mainTopo.currentTopoId
                });
              });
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
