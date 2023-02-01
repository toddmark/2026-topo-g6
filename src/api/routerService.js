import {opsRequest} from '@/api/restful-api'

const queryMenu = () => {
  return opsRequest({
    url: '/api/v1/system/menu',
    method: 'get',
    params: {}
  })
}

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
    url: '/api/v1/system/getChildren',
    method: 'get',
    params: {
      name
    }
  })
}

export default {
  queryMenu,
  hasChildren,
  getChildren
};
