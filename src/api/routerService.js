import {opsRequest} from '@/api/restful-api'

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
    // return [];
  // }

  return opsRequest({
    url: 'api/getChildren',
    method: 'get',
    params: {
      name
    }
  })
}

export default {
  hasChildren,
  getChildren
};
