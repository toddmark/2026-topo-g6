function hasChildren(name) {
  // if(staticRoutes[name] != null && staticRoutes[name].length > 0){
    // return true;
  // }else{
    return false;
  // }
}

function getChildren(name) {
  // if(hasChildren(name)){
  //   return staticRoutes[name];
  // }else{
    return [];
  // }
}

export default {
  hasChildren,
  getChildren
};
