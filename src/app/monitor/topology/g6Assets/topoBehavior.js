/**
 * 拓扑图拖拽行为实现
 * 该文件参考 @antv/g6 4.8.21 版本实现，主要整合了 drag-node 和 drag-combo 的功能
 * 实现了节点和组合的拖拽、拖放、多选拖拽等功能
 *
 * 主要功能：
 * 1. 支持节点和组合的拖拽
 * 2. 支持多选拖拽
 * 3. 支持节点拖入/拖出组合
 * 4. 支持组合嵌套
 * 5. 支持拖拽代理
 *
 * 核心类/函数：
 * - traverseCombo: 递归遍历组合下的所有子组合
 * - registerBehavior: 注册拖拽行为的主要函数
 *
 * 主要事件处理：
 * - 节点拖拽: onDragStart, onDrag, onDragEnd
 * - 组合拖拽: onDragStartCombo, onDragCombo, onDragEndCombo
 * - 拖放事件: onDropCombo, onDropNode, onDropCanvas
 *
 * 辅助功能：
 * - 拖拽代理: updateNodeDelegate, updateComboDelegate
 * - 位置计算: calculationGroupPosition
 * - 组合更新: updateParentCombos
 */

import G6 from "@antv/g6";
import { debounce, forEach } from "lodash";
import { getArray } from "@/utils/index";

/**
 * 递归遍历组合下的所有子组合
 * @param {G6.Combo} data - 当前遍历的组合实例
 * @param {Function} fn - 处理每个组合的回调函数，返回 false 可终止遍历
 * @returns {boolean} 是否继续遍历
 * @example
 * traverseCombo(combo, (childCombo) => {
 *   console.log(childCombo.getModel().id);
 *   return true; // 返回 false 可提前终止遍历
 * });
 */
const traverseCombo = (data, fn) => {
  if (fn(data) === false) {
    return;
  }

  if (data) {
    const combos = data.get("combos");
    if (combos.length === 0) {
      return false;
    }
    forEach(combos, (child) => {
      traverseCombo(child, fn);
    });
  }
};

// 防止重复注册
let registed = false;

/**
 * 注册拖拽行为
 * @param {Object} [args={}] - 配置参数
 * @property {boolean} [args.updateEdge=true] - 是否在拖拽时更新边
 * @property {Object} [args.delegateStyle={}] - 拖拽代理元素的样式
 * @property {boolean} [args.enableDelegate=false] - 是否启用拖拽代理
 * @property {boolean} [args.onlyChangeComboSize=false] - 是否只改变组合大小不改变结构
 * @property {string} [args.comboActiveState=''] - 组合激活状态名称
 * @property {string} [args.selectedState='selected'] - 选中状态名称
 * @property {boolean} [args.enableOptimize=false] - 是否启用优化
 * @property {boolean} [args.enableDebounce=false] - 是否启用防抖
 * @property {boolean} [args.enableStack=true] - 是否启用堆栈记录
 *
 * @example
 * // 在 G6 图中使用
 * const graph = new G6.Graph({
 *   modes: {
 *     default: [{
 *       type: 'drag-selected-items',
 *       updateEdge: true,
 *       enableDelegate: true
 *     }]
 *   }
 * });
 */
export const registerBehavior = (args = {}) => {
  // 防止重复注册行为
  if (registed) return;
  registed = true;

  // 合并默认配置和传入的配置
  const config = {
    updateEdge: true,
    delegateStyle: {},
    enableDelegate: false,
    onlyChangeComboSize: false,
    comboActiveState: '',
    selectedState: 'selected',
    enableOptimize: false,
    enableDebounce: false,
    enableStack: true,
    ...args
  };

  // 注册拖拽行为
  // 注册拖拽行为
  G6.registerBehavior("drag-selected-items", {
    /**
     * 获取默认配置
     * @returns {Object} 默认配置对象
     */
    /**
     * 获取默认配置
     * @returns {Object} 默认配置对象
     */
    getDefaultCfg() {
      return {
        updateEdge: config.updateEdge, // 是否在拖拽时更新边
        delegateStyle: config.delegateStyle, // 拖拽代理元素样式
        enableDelegate: config.enableDelegate, // 是否启用拖拽代理
        onlyChangeComboSize: config.onlyChangeComboSize, // 是否只改变组合大小不改变结构
        comboActiveState: config.comboActiveState, // 组合激活状态名称
        selectedState: config.selectedState, // 选中状态名称
        enableOptimize: config.enableOptimize, // 是否启用优化
        enableDebounce: config.enableDebounce, // 是否启用防抖
        enableStack: config.enableStack, // 是否启用堆栈记录
        // 其他内部状态
        point: {}, // 记录拖拽开始时的位置
        origin: null, // 记录拖拽起点
        originPoint: {}, // 记录原始位置
        targets: [], // 当前拖拽的目标元素
        targetCombo: null, // 目标组合
        currentShouldEnd: true, // 是否应该结束拖拽
        windowEventBinded: false, // 是否已绑定窗口事件
        cachedCaptureItems: null, // 缓存的捕获项
        delegateRect: null, // 拖拽代理矩形
        delegateShape: null, // 拖拽代理图形
        hidenEdge: {}, // 隐藏的边
        endComparison: false, // 是否结束比较
        currentItemChildCombos: [], // 当前项的子树组合
        targetCombos: [], // 目标组合列表
      };
    },

    /**
     * 获取事件监听器映射
     * @returns {Object} 事件名称和处理方法的映射
     */
    /**
     * 获取事件监听器映射
     * @returns {Object} 事件名称和处理方法的映射
     */
    getEvents() {
      return {
        // 节点鼠标按下事件 - 记录拖拽起点
        "node:mousedown": "onMouseDownNode",
        // 全局拖拽移动事件 - 处理拖拽中的逻辑
        drag: "onDragMove",
        // 拖拽结束事件 - 清理状态
        dragend: "onDragEnd",
        // 拖拽进入组合事件 - 高亮目标组合
        "combo:dragenter": "onDragEnterCombo",
        // 拖拽离开组合事件 - 取消高亮
        "combo:dragleave": "onDragLeaveCombo",
        // 拖放到组合上事件 - 处理节点放入组合
        "combo:drop": "onDropCombo",
        // 拖放到节点上事件 - 处理节点放入节点
        "node:drop": "onDropNode",
        // 拖放到画布上事件 - 处理节点放入画布
        "canvas:drop": "onDropCanvas",
        // 数据变化后事件 - 同步状态
        afterchangedata: "onDragEnd",

        // 组合鼠标按下事件 - 记录拖拽起点
        "combo:mousedown": "onMouseDownCombo",
        // 组合拖拽开始事件 - 初始化拖拽状态
        "combo:dragstart": "onDragStartCombo",
        // 组合拖拽中事件 - 更新位置
        "combo:drag": "onDragCombo",
        // 组合拖拽结束事件 - 清理状态
        "combo:dragend": "onDragEndCombo",
      };
    },

    /**
     * 验证组合是否有效
     * @param {G6.Combo} item - 要验证的组合
     * @returns {boolean} 是否有效
     */
    /**
     * 验证组合是否有效
     * @param {Object} evt - 事件对象
     * @param {G6.Node|G6.Combo} evt.item - 目标元素
     * @returns {boolean} 是否为有效的组合
     */
    validationCombo(evt) {
      const { item } = evt;

      // 检查是否有起点、元素是否存在且未销毁
      if (!this.origin || !item || item.destroyed) {
        return false;
      }

      // 检查是否应该更新
      if (!this.shouldUpdate(evt, item, this)) {
        return false;
      }

      // 检查元素类型是否为组合
      const type = item.getType();
      if (type !== "combo") {
        return false;
      }
      return true;
    },

    /**
     * cache the manipulated item and target, since drag and dragend are global events but not node:*
     * @param evt event param
     */
    /**
     * 节点鼠标按下事件处理
     * @param {Object} evt - 事件对象
     * @param {G6.Node} evt.item - 目标节点
     * @param {G6.Shape} evt.target - 事件目标图形
     * @param {number} evt.x - 鼠标x坐标
     * @param {number} evt.y - 鼠标y坐标
     */
    onMouseDownNode(evt) {
      // 记录鼠标按下的信息：目标元素、目标对象、原始坐标
      this.mousedown = {
        item: evt.item, // 拖拽的目标元素
        target: evt.target, // 事件目标
        origin: { x: evt.x, y: evt.y }, // 鼠标按下的原始坐标
      };

      // 绑定全局事件，确保在鼠标移出浏览器外时也能正确结束拖拽
      if (typeof window !== "undefined" && !this.windowEventBinded) {
        this.windowEventBinded = true;
        // 监听右键菜单事件，防止拖拽时弹出菜单
        document.body.addEventListener(
          "contextmenu",
          this.onDragEnd.bind(this)
        );
        // 监听鼠标抬起事件，用于结束拖拽
        document.body.addEventListener("mouseup", this.onDragEnd.bind(this));
      }
    },

    /**
     * 鼠标按下事件处理
     * @param {Object} evt - 事件对象
     */
    /**
     * 组合鼠标按下事件处理
     * @param {Object} evt - 事件对象
     * @param {G6.Combo} evt.item - 目标组合
     * @param {number} evt.x - 鼠标x坐标
     * @param {number} evt.y - 鼠标y坐标
     */
    onMouseDownCombo(evt) {
      // 记录拖拽起点
      this.origin = {
        x: evt.x,
        y: evt.y,
      };

      // 初始化拖拽状态
      this.dragging = true;
    },

    /**
     * 组合拖拽开始事件处理
     * @param {Object} evt - 事件对象
     * @param {G6.Combo} evt.item - 目标组合
     */
    onDragStartCombo(evt) {
      const graph = this.graph;
      const { item } = evt;

      // 默认允许结束拖拽
      this.currentShouldEnd = true;

      // 验证组合是否有效
      if (!this.validationCombo(evt)) return;

      // 初始化目标组合数组
      this.targetCombos = [];
      // 初始化目标节点数组
      this.targets = [];

      // 获取所有选中的组合
      const selectedCombos = graph.findAllByState("combo", this.selectedState);
      // 获取所有选中的节点
      const selectedNodes = graph.findAllByState("node", this.selectedState);
      const currentComboId = item.get("id");

      // 过滤出当前拖拽的组合
      const dragCombos = selectedCombos.filter((combo) => {
        const comboId = combo.get("id");
        return currentComboId === comboId;
      });

      // 如果当前组合不在选中组合中，则只拖拽当前组合
      // 否则拖拽所有选中的组合
      if (dragCombos.length === 0) {
        this.targetCombos.push(item);
      } else {
        // 如果多选，则拖拽所有选中的未锁定节点
        selectedNodes.forEach((node) => {
          const locked = node.hasLocked();
          if (!locked) {
            this.targets.push(node);
          }
        });

        this.targetCombos = selectedCombos;
      }

      // 记录拖拽前的位置，用于回滚
      const beforeDragItems = [];
      this.targetCombos.forEach((t) => {
        const { x, y, id } = t.getModel();
        beforeDragItems.push({ x, y, id });
      });
      this.set("beforeDragItems", beforeDragItems);

      // 如果设置了组合激活状态，则设置父组合的激活状态
      if (this.comboActiveState) {
        this.targetCombos.forEach((combo) => {
          const model = combo.getModel();
          if (model.parentId) {
            const parentCombo = graph.findById(model.parentId);
            if (parentCombo) {
              graph.setItemState(parentCombo, this.comboActiveState, true);
            }
          }
        });
      }

      // 初始化位置信息
      this.point = {};
      this.originPoint = {};
      this.currentItemChildCombos = [];

      // 遍历组合下的所有子组合，记录ID
      traverseCombo(item, (param) => {
        if (param.destroyed) {
          return false;
        }
        const model = param.getModel();
        this.currentItemChildCombos.push(model.id);
        return true;
      });
    },

    /**
     * 组合拖拽中事件处理
     * @param {Object} evt - 事件对象
     */
    onDragCombo(evt) {
      // 如果没有起点，直接返回
      if (!this.origin) {
        return;
      }

      // 验证组合是否有效
      if (!this.validationCombo(evt)) return;

      // 如果启用了拖拽代理，则更新代理位置
      if (this.enableDelegate) {
        this.updateComboDelegate(evt);
      } else {
        // 如果设置了组合激活状态，则处理组合之间的交互
        if (this.comboActiveState) {
          const graph = this.graph;
          const item = evt.item;
          const model = item.getModel();

          // 获取所有组合
          const combos = graph.getCombos();
          const sourceBBox = item.getBBox();
          const { centerX, centerY, width } = sourceBBox;

          // 过滤需要计算距离的组合，排除：
          // 1. 拖动的组合自身
          // 2. 拖动组合的父组合
          // 3. 拖动组合的子组合
          const calcCombos = combos.filter((combo) => {
            const cmodel = combo.getModel();
            // 如果被拖动的是最外层的组合（无父组合）
            if (!model.parentId) {
              return (
                cmodel.id !== model.id &&
                !this.currentItemChildCombos.includes(cmodel.id)
              );
            }
            return (
              cmodel.id !== model.id &&
              !this.currentItemChildCombos.includes(cmodel.id)
            );
          });

          // 计算与每个组合的距离，判断是否激活
          calcCombos.forEach((combo) => {
            const { centerX: cx, centerY: cy, width: w } = combo.getBBox();

            // 计算两个组合中心点之间的距离
            const disX = centerX - cx;
            const disY = centerY - cy;
            const distance = 2 * Math.sqrt(disX * disX + disY * disY);

            // 如果距离小于阈值，则激活组合
            if (width + w - distance > 0.8 * width) {
              graph.setItemState(combo, this.comboActiveState, true);
            } else {
              graph.setItemState(combo, this.comboActiveState, false);
            }
          });
        }

        // 更新所有目标组合的位置
        forEach(this.targetCombos, (item) => {
          this.updateCombo(item, evt);
        });

        // 直接更新节点位置
        const parentComboMap = {};
        this.targets.forEach((target) => {
          this.update(target, evt);
          // 记录父组合，用于后续更新
          const parentComboId = target.getModel().comboId;
          if (parentComboId) {
            parentComboMap[parentComboId] = this.graph.findById(parentComboId);
          }
        });

        // 如果只改变组合大小，则更新父组合
        if (this.onlyChangeComboSize) {
          this.updateParentCombos();
        }
      }
    },

    updateComboPositions(evt, restore) {
      // 当启用 delegate 时，拖动结束时需要更新 combo
      if (this.enableDelegate || restore) {
        forEach(this.targetCombos, (item) => {
          this.updateCombo(item, evt, restore);
        });
      }
    },

    /**
     * 组合拖拽结束事件处理
     * @param {Object} evt - 事件对象
     * @param {G6.Combo} evt.item - 目标组合
     */
    onDragEndCombo(evt) {
      // 如果没有目标组合，直接返回
      if (!this.targetCombos || this.targetCombos.length === 0) return;

      const item = evt.item;

      // 如果允许结束，则更新组合位置
      if (this.currentShouldEnd) {
        this.updateComboPositions(evt);
      }

      // 获取父组合并取消其激活状态
      const parentCombo = this.getParentCombo(item.getModel().parentId);
      const graph = this.graph;
      if (parentCombo && this.comboActiveState) {
        graph.setItemState(parentCombo, this.comboActiveState, false);
      }

      // 结束组合拖拽
      this.endCombo(undefined, evt);

      // 重置拖拽状态
      this.dragging = false;
    },

    /**
     * trigger dragstart/drag by mousedown and drag events
     * @param evt event param
     */
    /**
     * 拖拽移动事件处理
     * @param {Object} evt - 事件对象
     */
    /**
     * 全局拖拽移动事件处理
     * @param {Object} evt - 事件对象
     */
    onDragMove(evt) {
      // 只处理节点拖拽
      const itemType = evt.item?.getType?.();
      if (itemType !== "node") {
        // 如果不是组合，则结束拖拽
        if (itemType !== "combo") {
          this.onDragEnd();
        }
        return;
      }

      // 如果没有鼠标按下记录，直接返回
      if (!this.mousedown) return;

      // 判断是拖拽开始还是拖拽中
      if (!this.dragstart) {
        // 拖拽开始
        this.dragstart = true;
        this.onDragStart(evt);
      } else {
        // 拖拽中，合并事件对象和鼠标按下时的信息
        this.onDrag({
          ...evt,
          ...this.mousedown,
        });
      }
    },

    /**
     * 开始拖动节点
     * @param evt
     */
    /**
     * 开始拖拽处理
     * @param {Object} evt - 事件对象
     */
    /**
     * 开始拖拽处理
     * @param {Object} evt - 事件对象
     */
    onDragStart(evt) {
      // 默认允许拖拽结束
      this.currentShouldEnd = true;

      // 检查是否应该开始拖拽
      if (!this.shouldBegin({ ...evt, ...this.mousedown }, this)) {
        return;
      }

      // 获取目标元素和事件目标
      const { item, target } = this.mousedown;

      // 检查元素是否存在、未销毁且未锁定
      if (!item || item.destroyed || item.hasLocked()) {
        return;
      }

      // 设置拖动元素的capture为false，避免拖动时重复触发事件
      const group = item.getContainer();
      group.set("capture", false);

      // 缓存已捕获的元素，用于后续恢复
      if (!this.cachedCaptureItems) this.cachedCaptureItems = [];
      this.cachedCaptureItems.push(item);

      // 如果目标是锚点或连接点，则不允许拖动
      if (target) {
        const isAnchorPoint = target.get("isAnchorPoint");
        if (isAnchorPoint) {
          return;
        }
      }

      const { graph } = this;

      // 初始化目标元素数组
      this.targets = [];
      this.targetCombo = null; // 目标组合
      this.targetCombos = [];

      // 获取所有选中的节点
      const selectedNodes = graph.findAllByState("node", this.selectedState);
      // 获取所有选中的组合
      const selectedCombos = graph.findAllByState("combo", this.selectedState);
      const currentNodeId = item.get("id");
      const allSelected = [...selectedNodes, ...selectedCombos];

      // 检查当前拖动的节点是否在选中的节点中
      const dragNodes = selectedNodes.filter((node) => {
        const nodeId = node.get("id");
        return currentNodeId === nodeId;
      });

      // 根据选中状态决定拖拽目标
      if (dragNodes.length === 0) {
        // 如果当前节点未选中，则只拖拽当前节点
        this.targets.push(item);
      } else if (allSelected.length > 1) {
        // 如果多选，则拖拽所有选中的未锁定节点
        selectedNodes.forEach((node) => {
          const locked = node.hasLocked();
          if (!locked) {
            this.targets.push(node);
          }
        });

        selectedCombos.forEach((combo) => {
          this.targetCombos.push(combo);
        });
      } else {
        // 否则只拖拽当前节点
        this.targets.push(item);
      }

      // 如果启用了堆栈记录，保存拖拽前的位置信息
      if (this.graph.get("enabledStack") && this.enableStack) {
        const beforeDragNodes = [];
        this.targets.forEach((t) => {
          const { x, y, id } = t.getModel();
          beforeDragNodes.push({ x, y, id });
        });
        this.set("beforeDragNodes", beforeDragNodes);
      }

      // 处理边显示/隐藏优化
      this.hidenEdge = {};
      if (
        this.get("updateEdge") &&
        this.enableOptimize &&
        !this.enableDelegate
      ) {
        // 拖拽时隐藏与节点相连的边，提高性能
        this.targets.forEach((node) => {
          const edges = node.getEdges();
          edges.forEach((edge) => {
            if (!edge.isVisible()) return;
            this.hidenEdge[edge.getID()] = true;
            edge.hide();
          });
        });
      }

      // 保存初始位置和点信息
      this.origin = this.mousedown.origin;
      this.point = {};
      this.originPoint = {};

      // 设置拖拽状态
      this.dragging = true;
    },

    /**
     * 持续拖动节点
     * @param evt
     */
    /**
     * 持续拖动节点
     * @param {Object} evt - 事件对象
     */
    onDrag(evt) {
      // 如果没有鼠标按下记录或起点，直接返回
      if (!this.mousedown || !this.origin) return;

      // 检查是否应该更新
      if (!this.shouldUpdate(evt, evt.item, this)) return;

      // 如果启用了拖拽代理，则更新代理位置
      if (this.get("enableDelegate")) {
        this.updateNodeDelegate(evt);
      } else if (this.enableDebounce) {
        // 如果启用了防抖，则使用防抖更新
        this.debounceUpdate({
          targets: this.targets,
          graph: this.graph,
          point: this.point,
          origin: this.origin,
          evt,
          updateEdge: this.get("updateEdge"),
          onlyChangeComboSize: this.onlyChangeComboSize,
          updateParentCombos: this.updateParentCombos,
        });
      } else {
        // 否则直接更新节点位置
        const parentComboMap = {};
        this.targets.forEach((target) => {
          this.update(target, evt);
          // 记录父组合，用于后续更新
          const parentComboId = target.getModel().comboId;
          if (parentComboId) {
            parentComboMap[parentComboId] = this.graph.findById(parentComboId);
          }
        });

        // 更新所有目标组合的位置
        forEach(this.targetCombos, (item) => {
          this.updateCombo(item, evt);
        });

        // 如果只改变组合大小，则更新父组合
        if (this.onlyChangeComboSize) {
          this.updateParentCombos();
        }
      }
    },

    /**
     * 拖动结束，设置拖动元素capture为true，更新元素位置，如果是拖动涉及到 combo，则更新 combo 结构
     * @param evt
     */
    /**
     * 拖拽结束处理
     * @param {Object} [evt] - 事件对象
     */
    onDragEnd(evt) {
      // 重置拖拽状态
      this.mousedown = false;
      this.dragstart = false;
      this.dragging = false;

      // 移除浏览器监听
      if (typeof window !== "undefined" && this.windowEventBinded) {
        this.windowEventBinded = false;
        document.body.removeEventListener(
          "contextmenu",
          this.onDragEnd.bind(this)
        );
        document.body.removeEventListener("mouseup", this.onDragEnd.bind(this));
      }

      // 如果没有起点，直接返回
      if (!this.origin) {
        return;
      }

      // 恢复拖拽元素的捕获状态
      this.cachedCaptureItems?.forEach((item) => {
        const group = item.getContainer();
        group.set("capture", true);
      });
      this.cachedCaptureItems = [];

      // 移除拖拽代理
      if (this.delegateRect) {
        this.delegateRect.remove();
        this.delegateRect = null;
      }

      // 如果启用了边优化，则恢复隐藏的边
      if (
        this.get("updateEdge") &&
        this.enableOptimize &&
        !this.enableDelegate
      ) {
        this.targets.forEach((node) => {
          const edges = node.getEdges();
          edges.forEach((edge) => {
            if (this.hidenEdge[edge.getID()]) edge.show();
            edge.refresh();
          });
        });
      }
      this.hidenEdge = {};

      const graph = this.graph;

      // 如果启用了堆栈记录，则记录拖拽前和拖拽后的位置
      if (graph.get("enabledStack") && this.enableStack) {
        const stackData = {
          before: { nodes: [], edges: [], combos: [] },
          after: { nodes: [], edges: [], combos: [] },
        };

        // 记录拖拽前的位置
        this.get("beforeDragNodes")?.forEach((model) => {
          stackData.before.nodes.push(model);
        });

        // 记录拖拽后的位置
        this.targets.forEach((target) => {
          const { x, y, id } = target.getModel();
          stackData.after.nodes.push({ x, y, id });
        });

        // 入栈
        graph.pushStack("update", clone(stackData));
      }

      // 触发拖拽结束事件
      graph.emit("dragnodeend", {
        items: this.targets,
        targetItem: null,
      });

      // 重置状态
      this.point = {};
      this.origin = null;
      this.originPoint = {};
      this.targets = [];
      this.targetCombo = null;
    },

    /**
     * 拖动过程中将节点放置到 combo 上
     * @param evt
     */
    /**
     * 拖放到组合上事件处理
     * @param {Object} evt - 事件对象
     * @param {G6.Combo} evt.item - 目标组合
     */
    onDropCombo(evt) {
      const targetCombos = getArray(this.targetCombos);

      // 根据拖拽类型分发到不同的处理方法
      if (targetCombos.length > 0) {
        // 如果当前拖动的是组合
        this.onDropComboToCombo(evt);
      } else {
        // 如果拖动的是节点
        this.onDropNodeToCombo(evt);
      }
    },

    // 拖动节点到combo
    /**
     * 将节点拖放到组合上
     * @param {Object} evt - 事件对象
     * @param {G6.Combo} evt.item - 目标组合
     */
    onDropNodeToCombo(evt) {
      const item = evt.item;
      // 检查是否应该结束拖拽
      this.currentShouldEnd = this.shouldEnd(evt, item, this);

      // 若不允许结束，则将节点位置设置回初始位置
      this.updateNodePositions(evt, !this.currentShouldEnd);

      // 如果验证不通过，直接返回
      if (!this.currentShouldEnd || !this.validationCombo(evt)) return;

      const graph = this.graph;

      if (this.comboActiveState) {
        graph.setItemState(item, this.comboActiveState, false);
      }

      this.targetCombo = item;

      // 拖动结束后是动态改变 Combo 大小还是将节点从 Combo 中删除
      if (this.onlyChangeComboSize) {
        // 拖动节点结束后，动态改变 Combo 的大小
        graph.updateCombos();
      } else {
        const targetComboModel = item.getModel();
        this.targets.map((node) => {
          const nodeModel = node.getModel();
          if (nodeModel.comboId !== targetComboModel.id) {
            graph.updateComboTree(node, targetComboModel.id);
          }
        });
        graph.updateCombo(item);
      }

      // 将节点拖动到 combo 上面，emit事件抛出当前操作的节点及目标 combo
      graph.emit("dragnodeend", {
        items: this.targets,
        targetItem: this.targetCombo,
      });
    },

    // 拖动combo到combo
    /**
     * 将一个组合拖放到另一个组合上
     * @param {Object} evt - 事件对象
     * @param {G6.Combo} evt.item - 目标组合
     */
    onDropComboToCombo(evt) {
      // 被放下的目标组合
      const { item } = evt;

      // 检查是否应该结束拖拽
      this.currentShouldEnd = this.shouldEnd(evt, item, this);

      // 更新组合位置
      this.updateComboPositions(evt, !this.currentShouldEnd);

      // 验证条件
      if (
        !this.currentShouldEnd ||
        !item ||
        !this.targetCombos ||
        item.destroyed
      ) {
        return;
      }

      const graph = this.graph;
      const targetModel = item.getModel();

      // 处理所有拖拽的组合
      this.targetCombos.forEach((combo) => {
        const model = combo.getModel();

        // 如果目标不是自己的父组合
        if (model.parentId !== targetModel.id) {
          // 取消激活状态
          if (this.comboActiveState) {
            graph.setItemState(item, this.comboActiveState, false);
          }

          // 只有当 onlyChangeComboSize 为 false 时才更新组合结构
          if (!this.onlyChangeComboSize) {
            graph.updateComboTree(combo, targetModel.id, false);
          } else {
            graph.updateCombo(combo);
          }
        } else {
          // 如果目标是自己的父组合，则只更新组合
          graph.updateCombo(item);
        }
      });

      // 结束组合拖拽
      this.endCombo(item, evt);

      // 标记已经完成拖放，不需要再通过距离判断
      this.endComparison = true;
    },

    /**
     * 结束组合拖拽
     * @param {G6.Combo} [comboDropedOn] - 拖放到的目标组合
     * @param {Object} [evt] - 事件对象
     */
    endCombo(comboDropedOn, evt) {
      // 如果没有起点，直接返回
      if (!this.origin) return;

      const graph = this.graph;

      // 删除代理图形
      if (this.delegateShape) {
        const delegateGroup = graph.get("delegateGroup");
        delegateGroup.clear();
        this.delegateShape = null;
      }

      // 如果有拖放到的组合且设置了激活状态，则取消激活
      if (comboDropedOn && this.comboActiveState) {
        graph.setItemState(comboDropedOn, this.comboActiveState, false);
      }

      // 如果没有拖放到任何组合上，则是放置在画布上
      if (!comboDropedOn) {
        const stack = graph.get("enabledStack") && this.enableStack;

        // 准备堆栈数据
        const stackData = {
          before: {
            nodes: [],
            edges: [],
            combos: [].concat(this.get("beforeDragItems") || []),
          },
          after: { nodes: [], edges: [], combos: [] },
        };

        // 处理所有目标组合
        this.targetCombos.forEach((combo) => {
          // 只有当 onlyChangeComboSize 为 false 时才更新组合结构
          if (!this.onlyChangeComboSize) {
            graph.updateComboTree(combo, undefined, stack);
          } else {
            // 否则只更新组合位置
            graph.updateCombo(combo);
            const { x, y, id } = combo.getModel();
            stackData.after.combos.push({ x, y, id });

            // 如果启用了堆栈，则记录操作
            if (stack) {
              graph.pushStack("update", stackData);
            }
          }
        });
      }

      // 重置状态
      this.point = [];
      this.origin = null;
      this.originPoint = null;
      this.targetCombos = [];
    },

    /**
     * 遍历 comboTree，分别更新 node 和 combo
     * @param data
     * @param fn
     */
    /**
     * 递归遍历组合树，分别处理节点和组合
     * @param {G6.Combo} data - 当前遍历的组合
     * @param {Function} fn - 处理函数，返回 false 可终止遍历
     * @param {Object} [edgesToBeUpdate={}] - 需要更新的边
     */
    traverse(data, fn, edgesToBeUpdate = {}) {
      // 如果处理函数返回 false，则终止遍历
      if (fn(data, edgesToBeUpdate) === false) {
        return;
      }

      // 如果数据存在，则递归遍历子组合和节点
      if (data) {
        // 遍历子组合
        const combos = data.get("combos");
        forEach(combos, (child) => {
          this.traverse(child, fn, edgesToBeUpdate);
        });

        // 遍历子节点
        const nodes = data.get("nodes");
        forEach(nodes, (child) => {
          this.traverse(child, fn, edgesToBeUpdate);
        });
      }
    },

    /**
     * 更新组合及其子元素
     * @param {G6.Combo} item - 要更新的组合
     * @param {Object} evt - 事件对象
     * @param {boolean} [restore=false] - 是否恢复到原始位置
     */
    updateCombo(item, evt, restore = false) {
      // 更新单个组合项
      this.updateSingleItem(item, evt, restore);

      // 收集需要更新的边
      const edgesToBeUpdate = {};

      // 遍历组合树，收集所有需要更新的边
      this.traverse(
        item,
        (paramItem, paramEdgesMap) => {
          // 如果元素已销毁，则跳过
          if (paramItem.destroyed) {
            return false;
          }

          // 收集所有边
          paramItem
            .getEdges()
            .forEach((edge) => (paramEdgesMap[edge.getID()] = edge));

          return true;
        },
        edgesToBeUpdate
      );

      // 刷新所有需要更新的边
      Object.values(edgesToBeUpdate).forEach((edge) => edge.refresh());
    },

    /**
     * 更新单个项目的位置
     * @param {G6.Node|G6.Combo} item - 当前正在拖动的元素
     * @param {Object} evt - 事件对象
     * @param {boolean} [restore=false] - 是否恢复到原始位置
     */
    updateSingleItem(item, evt, restore = false) {
      const { origin } = this;
      const graph = this.graph;
      const model = item.getModel();
      const itemId = item.get("id");

      // 如果没有记录初始位置，则记录当前位置
      if (!this.point[itemId]) {
        this.point[itemId] = {
          x: model.x || 0,
          y: model.y || 0,
        };
      }

      // 计算新位置
      let x = evt.x - origin.x + this.point[itemId].x;
      let y = evt.y - origin.y + this.point[itemId].y;

      // 如果需要恢复位置，则调整坐标
      if (restore) {
        x += origin.x - evt.x;
        y += origin.y - evt.y;
      }

      // 更新项目位置，不触发重绘
      graph.updateItem(item, { x, y }, false);

      // 如果需要更新边，可以取消下面的注释
      // item.getEdges()?.forEach(edge => edge.refresh());
    },

    /**
     * 根据 ID 获取父 Combo
     * @param parentId 父 Combo ID
     */
    /**
     * 根据父组合ID获取父组合实例
     * @param {string} parentId - 父组合ID
     * @returns {G6.Combo|undefined} 父组合实例，如果不存在则返回undefined
     */
    getParentCombo(parentId) {
      // 如果没有父ID，返回undefined
      if (!parentId) {
        return undefined;
      }

      // 查找父组合
      const parentCombo = this.graph.findById(parentId);

      // 如果找不到父组合，返回undefined
      if (!parentCombo) {
        return undefined;
      }

      return parentCombo;
    },

    /**
     * 更新组合拖拽代理
     * @param {Object} evt - 事件对象
     */
    updateComboDelegate(evt) {
      const graph = this.graph;

      // 当没有代理图形时创建
      if (!this.delegateShape) {
        const delegateGroup = graph.get("delegateGroup");

        // 计算包围盒
        let bbox = null;
        if (this.targetCombos.length > 1) {
          // 如果拖拽多个组合，则计算合并后的包围盒
          bbox = calculationItemsBBox(this.targetCombos);
        } else {
          // 否则直接获取单个组合的包围盒
          bbox = this.targetCombos[0].getBBox();
        }

        const { x, y, width, height, minX, minY } = bbox;

        // 记录原始位置和大小
        this.originPoint = { x, y, width, height, minX, minY };

        // 合并代理样式
        const attrs = { ...Global.delegateStyle, ...this.delegateStyle };

        // 创建代理矩形
        this.delegateShape = delegateGroup.addShape("rect", {
          attrs: {
            width: bbox.width,
            height: bbox.height,
            x: bbox.x,
            y: bbox.y,
            ...attrs,
          },
          name: "combo-delegate-shape",
        });

        // 设置不捕获事件
        this.delegateShape.set("capture", false);
        this.delegate = this.delegateShape;
      } else {
        // 更新代理位置
        const clientX = evt.x - this.origin.x + this.originPoint.minX;
        const clientY = evt.y - this.origin.y + this.originPoint.minY;

        this.delegateShape.attr({
          x: clientX,
          y: clientY,
        });
      }
    },

    /**
     * 拖放到画布上事件处理
     * @param {Object} evt - 事件对象
     */
    onDropCanvas(evt) {
      const graph = this.graph;

      // 检查是否应该结束拖拽
      this.currentShouldEnd = this.shouldEnd(evt, undefined, this);

      // 若不允许结束，则将节点位置设置回初始位置
      this.updateNodePositions(evt, !this.currentShouldEnd);

      // 如果没有目标或不允许结束，则直接返回
      if (!this.targets || this.targets.length === 0 || !this.currentShouldEnd) {
        return;
      }

      // 如果只改变组合大小，则更新父组合
      if (this.onlyChangeComboSize) {
        this.updateParentCombos();
      } else {
        // 否则处理节点从组合中拖出的情况
        this.targets.forEach((node) => {
          const model = node.getModel();
          // 如果节点有 comboId，说明是从组合中拖出，需要更新组合树
          if (model.comboId) {
            graph.updateComboTree(node);
          }
        });
      }
    },

    /**
     * 拖动放置到某个 combo 中的子 node 上
     * @param evt
     */
    /**
     * 拖放到节点上事件处理
     * @param {Object} evt - 事件对象
     */
    onDropNode(evt) {
      const targetCombos = getArray(this.targetCombos);

      // 根据拖拽类型分发到不同的处理方法
      if (targetCombos.length > 0) {
        // 如果当前拖动的是组合
        this.onDropComboToNode(evt);
      } else {
        // 如果拖动的是节点
        this.onDropNodeToNode(evt);
      }
    },

    /**
     * 将组合拖放到节点上
     * @param {Object} evt - 事件对象
     * @param {G6.Node} evt.item - 目标节点
     */
    onDropComboToNode(evt) {
      // 如果没有目标组合，直接返回
      if (!this.targetCombos || this.targetCombos.length === 0) return;

      const graph = this.graph;
      const item = evt.item;
      const comboId = item.getModel().comboId;

      // 获取新的父组合
      const newParentCombo = comboId ? graph.findById(comboId) : undefined;

      // 检查是否应该结束拖拽
      this.currentShouldEnd = this.shouldEnd(evt, newParentCombo, this);

      // 更新组合位置
      this.updateComboPositions(evt, !this.currentShouldEnd);

      // 如果不允许结束，直接返回
      if (!this.currentShouldEnd) return;

      let droppedCombo;

      // 如果被放置的节点有父组合
      if (comboId) {
        // 取消激活状态
        if (this.activeState) {
          const combo = graph.findById(comboId);
          graph.setItemState(combo, this.activeState, false);
        }

        // 更新所有目标组合的父组合
        this.targetCombos.forEach((combo) => {
          if (!this.onlyChangeComboSize) {
            // 如果不是只改变大小，则更新组合树
            if (comboId !== combo.getID()) {
              droppedCombo = graph.findById(comboId);
              if (comboId !== combo.getModel().parentId) {
                graph.updateComboTree(combo, comboId, false);
              }
            }
          } else {
            // 否则只更新组合
            graph.updateCombo(combo);
          }
        });
      } else {
        // 如果被放置的节点没有父组合，则将组合从当前父组合中移除
        this.targetCombos.forEach((combo) => {
          if (!this.onlyChangeComboSize) {
            const model = combo.getModel();
            if (model.comboId) {
              graph.updateComboTree(combo, undefined, false);
            }
          } else {
            graph.updateCombo(combo);
          }
        });
      }

      // 标记已经完成拖放，不需要再通过距离判断
      this.endComparison = true;

      // 结束拖拽
      this.endCombo(droppedCombo, evt);
    },

    /**
     * 将节点拖放到另一个节点上
     * @param {Object} evt - 事件对象
     * @param {G6.Node} evt.item - 目标节点
     */
    onDropNodeToNode(evt) {
      // 如果没有目标节点，直接返回
      if (!this.targets || this.targets.length === 0) return;

      const self = this;
      const item = evt.item;
      const graph = self.graph;
      const comboId = item.getModel().comboId;

      // 获取新的父组合
      const newParentCombo = comboId ? graph.findById(comboId) : undefined;

      // 检查是否应该结束拖拽
      this.currentShouldEnd = this.shouldEnd(evt, newParentCombo, this);

      // 若不允许结束，则将节点位置设置回初始位置
      this.updateNodePositions(evt, !this.currentShouldEnd);

      // 如果不允许结束，直接返回
      if (!this.currentShouldEnd) return;

      // 如果只改变组合大小，则更新父组合
      if (this.onlyChangeComboSize) {
        this.updateParentCombos();
      }
      // 如果目标节点有父组合
      else if (comboId) {
        const combo = graph.findById(comboId);

        // 取消组合的激活状态
        if (self.comboActiveState) {
          graph.setItemState(combo, self.comboActiveState, false);
        }

        // 更新所有目标节点的父组合
        this.targets.forEach((node) => {
          const nodeModel = node.getModel();
          if (comboId !== nodeModel.comboId) {
            graph.updateComboTree(node, comboId);
          }
        });

        // 更新组合
        graph.updateCombo(combo);
      }
      // 如果目标节点没有父组合，则将节点从当前父组合中移除
      else {
        this.targets.forEach((node) => {
          const model = node.getModel();
          if (model.comboId) {
            graph.updateComboTree(node);
          }
        });
      }

      // 触发拖拽结束事件
      graph.emit("dragnodeend", {
        items: this.targets,
        targetItem: item,
      });
    },

    /**
     * 获取元素的类型
     * @param {Object} evt - 事件对象
     * @param {G6.Node|G6.Combo} [evt.item] - 目标元素
     * @returns {string} 元素类型，'node'、'combo' 或 ''
     */
    getType(evt) {
      const item = evt?.item;

      if (item) {
        return item.getType();
      } else {
        return "";
      }
    },

    /**
     * 判断目标是否为节点
     * @param {Object} evt - 事件对象
     * @returns {boolean} 是否为节点
     */
    isNode(evt) {
      return this.getType(evt) === "node";
    },

    /**
     * 判断目标是否为组合
     * @param {Object} evt - 事件对象
     * @returns {boolean} 是否为组合
     */
    isCombo(evt) {
      return this.getType(evt) === "combo";
    },

    /**
     * 将节点拖入到 Combo 中
     * @param evt
     */
    /**
     * 拖拽进入组合事件处理
     * @param {Object} evt - 事件对象
     * @param {G6.Combo} evt.item - 目标组合
     */
    onDragEnterCombo(evt) {
      // 如果没有起点，直接返回
      if (!this.origin) {
        return;
      }

      const item = evt.item;

      // 验证组合是否有效
      if (!this.validationCombo(evt)) return;

      const graph = this.graph;

      // 如果设置了组合激活状态，则设置组合的激活状态
      if (this.comboActiveState) {
        graph.setItemState(item, this.comboActiveState, true);
      }
    },

    /**
     * 将节点从 Combo 中拖出
     * @param evt
     */
    /**
     * 拖拽离开组合事件处理
     * @param {Object} evt - 事件对象
     * @param {G6.Combo} evt.item - 目标组合
     */
    onDragLeaveCombo(evt) {
      // 如果没有起点，直接返回
      if (!this.origin) {
        return;
      }

      const item = evt.item;

      // 验证组合是否有效
      if (!this.validationCombo(evt)) return;

      const graph = this.graph;

      // 如果设置了组合激活状态，则取消组合的激活状态
      if (this.comboActiveState) {
        graph.setItemState(item, this.comboActiveState, false);
      }
    },

    /**
     * 更新所有目标节点的位置
     * @param {Object} evt - 事件对象
     * @param {boolean} [restore=false] - 是否恢复到原始位置
     */
    updateNodePositions(evt, restore = false) {
      // 如果没有目标节点，直接返回
      if (!this.targets || this.targets.length === 0) return;

      // 如果启用了拖拽代理
      if (this.get("enableDelegate")) {
        // 如果启用了防抖，则使用防抖更新
        if (this.enableDebounce) {
          this.debounceUpdate({
            targets: this.targets,
            graph: this.graph,
            point: this.point,
            origin: this.origin,
            evt,
            updateEdge: this.get("updateEdge"),
            onlyChangeComboSize: this.onlyChangeComboSize,
            updateParentCombos: this.updateParentCombos,
          });
        }
        // 否则直接更新节点位置
        else if (!restore) {
          this.targets.forEach((node) => this.update(node, evt));
        }
      }
      // 如果没有启用拖拽代理，则直接更新节点位置
      else {
        this.targets.forEach((node) => this.update(node, evt, restore));
      }
    },

    /**
     * 更新节点
     * @param item 拖动的节点实例
     * @param evt
     */
    /**
     * 更新节点位置
     * @param {G6.Node} item - 要更新的节点
     * @param {Object} evt - 事件对象
     * @param {boolean} [restore=false] - 是否恢复到原始位置
     */
    update(item, evt, restore = false) {
      const { origin } = this;
      const model = item.get("model");
      const nodeId = item.get("id");

      // 如果没有记录初始位置，则记录当前位置
      if (!this.point[nodeId]) {
        this.point[nodeId] = {
          x: model.x || 0,
          y: model.y || 0,
        };
      }

      // 计算新位置
      let x = evt.x - origin.x + this.point[nodeId].x;
      let y = evt.y - origin.y + this.point[nodeId].y;

      // 如果需要恢复位置，则调整坐标
      if (restore) {
        x += origin.x - evt.x;
        y += origin.y - evt.y;
      }

      const pos = { x, y };

      // 根据配置决定是否更新边
      if (this.get("updateEdge")) {
        this.graph.updateItem(item, pos, false);
      } else {
        item.updatePosition(pos);
      }
    },

    /**
     * 限流更新节点
     * @param item 拖动的节点实例
     * @param evt
     */
    /**
     * 防抖更新节点位置
     * @type {Function}
     */
    debounceUpdate: debounce(
      /**
       * 防抖更新函数
       * @param {Object} event - 事件对象
       * @param {G6.Node[]} event.targets - 目标节点数组
       * @param {G6.Graph} event.graph - 图实例
       * @param {Object} event.point - 位置信息
       * @param {Object} event.origin - 原始位置
       * @param {Object} event.evt - 原始事件对象
       * @param {boolean} event.updateEdge - 是否更新边
       * @param {boolean} event.onlyChangeComboSize - 是否只改变组合大小
       * @param {Function} event.updateParentCombos - 更新父组合的函数
       */
      (event) => {
        const {
          targets,
          graph,
          point,
          origin,
          evt,
          updateEdge,
          onlyChangeComboSize,
          updateParentCombos,
        } = event;

        // 更新所有目标节点的位置
        targets.forEach((item) => {
          const model = item.get("model");
          const nodeId = item.get("id");

          // 如果没有记录初始位置，则记录当前位置
          if (!point[nodeId]) {
            point[nodeId] = {
              x: model.x || 0,
              y: model.y || 0,
            };
          }

          // 计算新位置
          const x = evt.x - origin.x + point[nodeId].x;
          const y = evt.y - origin.y + point[nodeId].y;
          const pos = { x, y };

          // 根据配置决定是否更新边
          if (updateEdge) {
            graph.updateItem(item, pos, false);
          } else {
            item.updatePosition(pos);
          }
        });

        // 如果只改变组合大小，则更新父组合
        if (onlyChangeComboSize) {
          updateParentCombos(graph, targets);
        }
      },
      50, // 防抖延迟时间
      true // 是否立即执行
    ),

    /**
     * 更新拖动元素时的delegate
     * @param {Event} evt 事件句柄
     * @param {number} x 拖动单个元素时候的x坐标
     * @param {number} y 拖动单个元素时候的y坐标
     */
    /**
     * 更新节点拖拽代理
     * @param {Object} evt - 事件对象
     */
    updateNodeDelegate(evt) {
      const { graph } = this;

      // 如果没有代理矩形，则创建
      if (!this.delegateRect) {
        const parent = graph.get("group");

        // 合并代理样式
        const attrs = deepMix({}, Global.delegateStyle, this.delegateStyle);

        // 计算代理矩形的位置和大小
        const {
          x: cx,
          y: cy,
          width,
          height,
          minX,
          minY,
        } = this.calculationGroupPosition(evt);

        // 记录原始位置和大小
        this.originPoint = { x: cx, y: cy, width, height, minX, minY };

        // 创建代理矩形
        // model上的x, y是相对于图形中心的，delegateShape是g实例，x,y是绝对坐标
        this.delegateRect = parent.addShape("rect", {
          attrs: {
            width,
            height,
            x: cx,
            y: cy,
            ...attrs,
          },
          name: "rect-delegate-shape",
        });

        // 设置代理属性
        this.delegate = this.delegateRect;
        this.delegateRect.set("capture", false);
      }
      // 如果已经有代理矩形，则更新位置
      else {
        const clientX = evt.x - this.origin.x + this.originPoint.minX;
        const clientY = evt.y - this.origin.y + this.originPoint.minY;

        // 更新代理矩形位置
        this.delegateRect.attr({
          x: clientX,
          y: clientY,
        });
      }
    },

    /**
     * 计算delegate位置，包括左上角左边及宽度和高度
     * @memberof ItemGroup
     * @return {object} 计算出来的delegate坐标信息及宽高
     */
    /**
     * 计算节点组的包围盒位置
     * @param {Object} evt - 事件对象
     * @returns {Object} 包含位置和尺寸信息的对象
     */
    calculationGroupPosition(evt) {
      // 获取目标节点，如果没有则使用当前拖拽的节点
      const nodes = this.targets;
      if (nodes.length === 0) {
        nodes.push(evt.item);
      }

      // 初始化最大最小值
      let minx = Infinity;
      let maxx = -Infinity;
      let miny = Infinity;
      let maxy = -Infinity;

      // 计算所有节点的最大最小x y值
      for (let i = 0; i < nodes.length; i++) {
        const element = nodes[i];
        const bbox = element.getBBox();
        const { minX, minY, maxX, maxY } = bbox;

        // 更新最小x
        if (minX < minx) {
          minx = minX;
        }

        // 更新最小y
        if (minY < miny) {
          miny = minY;
        }

        // 更新最大x
        if (maxX > maxx) {
          maxx = maxX;
        }

        // 更新最大y
        if (maxY > maxy) {
          maxy = maxY;
        }
      }

      // 计算位置和尺寸
      const x = Math.floor(minx);
      const y = Math.floor(miny);
      const width = Math.ceil(maxx) - Math.floor(minx);
      const height = Math.ceil(maxy) - Math.floor(miny);

      return {
        x,
        y,
        width,
        height,
        minX: minx,
        minY: miny,
      };
    },

    /**
     * updates the parent combos' size and position
     * @param paramGraph param for debounce function, where 'this' is not available
     * @param paramTargets param for debounce function, where 'this' is not available
     */
    /**
     * 更新父组合的大小和位置
     * @param {G6.Graph} [paramGraph] - 图实例，可选，默认为当前图实例
     * @param {G6.Node[]} [paramTargets] - 目标节点数组，可选，默认为当前目标节点
     */
    updateParentCombos(paramGraph, paramTargets) {
      // 获取图实例和目标节点
      const graph = paramGraph || this.graph;
      const targets = paramTargets || this.targets;

      // 收集所有需要更新的父组合
      const comboParentMap = {};

      // 遍历所有目标节点，获取其父组合
      targets?.forEach((target) => {
        const comboId = target.getModel().comboId;
        if (comboId) {
          comboParentMap[comboId] = graph.findById(comboId);
        }
      });

      // 更新所有父组合
      Object.values(comboParentMap).forEach((combo) => {
        if (combo) {
          graph.updateCombo(combo);
        }
      });
    },
  });
};
