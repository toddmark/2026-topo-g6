import { opsRequest } from '@/api/restful-api'
import store from "@/store/index.js";

//传到后端的参数
//单个查询
const getDictionaryInfo = (name) => {
  return opsRequest({
    url: 'api/v1/system/enum/' + name,
    method: 'get',
    name
  })
}
//分页
const page = (parameters) => {
  return opsRequest({
    url: 'api/v1/system/enum/page',
    method: 'post',
    data: parameters
  })
}

const deleteDictionarys = (names) => {
  return opsRequest({
    url: 'api/v1/system/enum/' + names,
    method: 'delete',
    data: names
  }).then(res => {
    if (res.status === 200) {
      store.dispatch('dictionary/deleteCache', names);
    }
    return res;
  });
}


const addDictionary = (enumData) => {
  return opsRequest({
    url: 'api/v1/system/enum',
    method: 'post',
    data: enumData
  }).then(res => {
    if (res.status === 200) {
      store.dispatch('dictionary/updateCache', res.data);
    }
    return res;
  });
}

const editDictionary = (params) => {
  return opsRequest({
    url: 'api/v1/system/enum/' + params.name,
    method: 'put',
    data: params
  }).then(res => {
    if (res.status === 200) {
      store.dispatch('dictionary/updateCache', res.data);
    }
    return res;
  });
}

export default {
  page,
  deleteDictionarys,
  getDictionaryInfo,
  addDictionary,
  editDictionary,
}
