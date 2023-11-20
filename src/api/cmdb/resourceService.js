import { cmdbRequest } from '@/api/restful-api'

const tree = (root) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/tree',
    method: 'get',
    params: {
      roots: root,
      count: true
    }
  })
}

const page = (config) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/page',
    method: 'post',
    data: config
  })
}

const update = (data) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/' + data.id,
    method: 'put',
    data: data
  })
}

const updateTemplate = (template, instances) => {
  let data = [];
  if(Array.isArray(instances)){
    for(let instance of instances){
      data.push({id: instance.id, column: "monitorTemplate", value: template});
    }
  }else{
    data.push({id: instances.id, column: "monitorTemplate", value: template});
  }
  return cmdbRequest({
    url: '/api/v1/resource/object/updateColumn',
    method: 'put',
    data: data
  });
}

const updateStatus = (status, instances) => {
  let data = [];
  if(Array.isArray(instances)){
    for(let instance of instances){
      data.push({id: instance.id, column: "monitorState", value: status});
    }
  }else{
    data.push({id: instances.id, column: "monitorState", value: status});
  }
  return cmdbRequest({
    url: '/api/v1/resource/object/updateColumn',
    method: 'put',
    data: data
  });
}

export default {
  tree,
  page,
  update,
  updateTemplate,
  updateStatus
}
