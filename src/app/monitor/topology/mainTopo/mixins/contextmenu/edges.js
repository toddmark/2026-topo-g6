export const getNodes = (mainTopo) => {
  return [{
    label: "links",
    onClick: () => {
      console.log(mainTopo);
    },
  }]
}

export default getNodes;
