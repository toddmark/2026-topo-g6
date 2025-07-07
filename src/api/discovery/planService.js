import {monitorRequest} from '@/api/restful-api'

const page = (params) => {
  return monitorRequest({
    url: '/api/v1/discovery/plan/page',
    method: 'post',
    data: params
  })
}

const get = (id) => {
  return monitorRequest({
    url: 'api/v1/discovery/plan/'+ id,
    method: 'get',
  })
}

const deletes = (ids) => {
  return monitorRequest({
    url: 'api/v1/discovery/plan/' + ids,
    method: 'delete',
  })
}

const save = (plan) => {
  if(plan.id == null){
    return create(plan);
  }else{
    return update(plan);
  }
}

const create = (plan) => {
  return monitorRequest({
    url: 'api/v1/discovery/plan',
    method: 'post',
    data: plan
  })
}

const update = (plan) => {
  return monitorRequest({
    url: 'api/v1/discovery/plan/' + plan.id,
    method: 'put',
    data: plan
  })
}
const hasIpLicense = () => {
  return monitorRequest({
    url: 'api/v1/discovery/plan/hasIpLicense',
    method: 'get',
  })
}

export default {
  page,
  get,
  deletes,
  save,
  hasIpLicense,
}
