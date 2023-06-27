import { opsRequest } from '@/api/restful-api'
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
  })
}


const addDictionary = (enumData) => {
  return opsRequest({
    url: 'api/v1/system/enum',
    method: 'post',
    data: enumData
  })
}

const editDictionary = (params) => {
  return opsRequest({
    url: 'api/v1/system/enum/' + params.name,
    method: 'put',
    data: params
  })
}

export default {
  page,
  deleteDictionarys,
  getDictionaryInfo,
  addDictionary,
  editDictionary,
}
