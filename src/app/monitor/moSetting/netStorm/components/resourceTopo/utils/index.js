import { TOPO_NODE } from "@/app/components/topoBox/utils/constant";

export const edgesToG6 = ({ edges }) => {
  return edges.map((edge) => {
    edge.source = edge.fromIp == null ? `${edge.fromId}` : edge.fromIp; // 优先使用fromIp，fromId兜底
    edge.target = edge.toIp == null ? `${edge.toId}` : edge.toIp; // 优先使用toIp，toId兜底
    edge.label = "";

    return edge;
  });
};

export const getNodeId = ({ node }) => {
  return node.resourceIp == null ? `${node.resourceId}` : node.resourceIp;
};

export const nodesToG6 = ({ nodes, vm }) => {
  return nodes.map((node) => {
    node.type = TOPO_NODE;
    node.metaClass = node.resourceClass;
    node.img = vm.__getResourceIcon(node);
    node.id = getNodeId({ node });
    node.label = node.resourceIp || node.resourceLabel; // 使用ip作为label

    return node;
  });
};
