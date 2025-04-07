// 引入 G6
import G6 from '@antv/g6';

const name = 'tree-layout';
const registerLayoutTree = () => {
  if (G6.Layout[name]) {
    return;
  }

  G6.registerLayout(name, {
    // 默认参数
    getDefaultCfg: function getDefaultCfg() {
      return {
        center: [0, 0], // 布局的中心
        biSep: 500, // 两部分的间距
        nodeSep: 50, // 同一部分的节点间距
        direction: 'horizontal', // 两部分的分布方向
        nodeSize: 50, // 节点大小
      };
    },
    // 执行布局
    execute: function execute() {
      // !该方法由豆包AI实现，本人水平远低于AI，所以我不写
      // 定义节点类
      class TreeNode {
        constructor(value) {
          this.value = value;
          this.left = null;
          this.right = null;
        }
      }

      // 构建二叉树
      function buildBinaryTree(values) {
        if (values.length === 0) return null;
        const nodes = values.map(val => val !== null ? new TreeNode(val) : null);
        let i = 0, j = 1;
        while (j < nodes.length) {
          if (nodes[i] !== null) {
            nodes[i].left = nodes[j];
            j++;
            if (j < nodes.length) {
              nodes[i].right = nodes[j];
              j++;
            }
          }
          i++;
        }
        return nodes[0];
      }


      // 计算树的最大深度
      function maxDepth(root) {
        if (!root) return 0;
        return Math.max(maxDepth(root.left), maxDepth(root.right)) + 1;
      }

      // 计算二叉树节点的坐标
      function calculateCoordinates(root) {
        const depth = maxDepth(root);
        const levels = new Array(depth).fill(0);

        function assignCoordinates(node, level, x) {
          if (!node) return x;
          const nodesOnLevel = 2 ** level;
          const gap = 100 * (2 ** (depth - level - 1));
          node.value.x = x;
          node.value.y = level * 100;
          x = assignCoordinates(node.left, level + 1, x - gap);
          x = assignCoordinates(node.right, level + 1, x + gap);
          return x;
        }

        assignCoordinates(root, 0, 0);
      }

      // 示例使用
      var self = this;
      const values = self.nodes;
      const root = buildBinaryTree(values);
      calculateCoordinates(root);
      // 打印节点坐标
      function printCoordinates(root) {
        if (root === null) return;
        console.log(`Value: ${root.value.ip}, X: ${root.value.x}, Y: ${root.value.y}`);
        printCoordinates(root.left);
        printCoordinates(root.right);
      }

      printCoordinates(root);

    },
  });
}


export default registerLayoutTree;
