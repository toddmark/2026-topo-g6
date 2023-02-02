import {opsRequest} from '@/api/restful-api'

//传到后端的参数
//单个查询
const getDictionaryInfo = (name) => {
  return opsRequest({
    url: 'api/v1/system/enum/'+name,
    method: 'get',
    name
  })
}
//分页
const queryDictionaryList = (parameters) => {
  return opsRequest({
    url: 'api/v1/system/enum/page',
    method: 'post',
    data: parameters
  })
}

const deleteDictionarys = (names) => {
  return opsRequest({
    url: 'api/v1/system/enum/'+names,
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
    url: 'api/v1/system/enum/'+params.name,
    method: 'put',
    data: params
  })
}

const cacheDictionary = async () => {
  //console.log("执行一次常熟字典缓存,看dicObj是啥")
  const res = await queryDictionaryList({pageNum: 1,pageSize: 10000})
  const dicObj = {}
  ////console.log(res.data.list)
  res.data.list.forEach(dic => {
    // if(dic.options != null){
    //   //传过来的options里的value都是string
    //   //根据datatype，如果是number，就把value的值变为number属性
    //   if(dic.dataType=="number"){
    //     for(let i=0;i<dic.options.length;i++){
    //       dic.options[i].value = Number(dic.options[i].value)
    //       //console.log(typeof(dic.options[i].value))
    //     }
    //   }else if(dic.dataType=="boolean"){
    //     for(let i=0;i<dic.options.length;i++){
    //       dic.options[i].value = JSON.parse(dic.options[i].value)
    //       //console.log(typeof(dic.options[i].value))
    //     }
    //   }
    // }
    dicObj[dic.name] = dic;
  })
  //console.log(dicObj)
  localStorage.setItem('dictionary', JSON.stringify(dicObj))
}

export default {
  queryDictionaryList,
  deleteDictionarys,
  getDictionaryInfo,
  cacheDictionary,
  addDictionary,
  editDictionary
}
