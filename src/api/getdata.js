
// cwt12.16修改
import accountService from "@/api/accountService.js";
import roleService from "@/api/roleService.js";
import accountGroupService from "./accountGroupService";
import orgService from "./orgService";
import personService from "./personService";
import sessionService from "./sessionService";
import store from '@/store/index.js'

export default {
    //cwt12.16添加，获取.json数据并传到全局变量vuex里面
    async init() {
        let res6 = await sessionService.querySession();
        let res5 = await personService.queryPerson();
        // let res4 = await orgService.queryOrg();
        let res3 = await accountGroupService.queryAccountGroup();
        let res2 = await roleService.queryRole();
        let res = await accountService.queryAccount();
        store.commit('modifyTableDataSession', res6.data)
        store.commit('modifyTableDataSessionOrginalLength', res6.data.length)
        store.commit('modifyTableDataPerson', res5.data)
        store.commit('modifyTableDataPersonOrginalLength', res5.data.length)
        // store.commit('modifyTableDataOrg', res4.data)
        // store.commit('modifyTableDataOrgOrginalLength', res4.data.length)
        store.commit('modifyTableDataAccountGroup', res3.data)
        store.commit('modifyTableDataAccountGroupOrginalLength', res3.data.length)
        store.commit('modifyTableDataRole', res2.data)
        store.commit('modifyTableDataRoleOrginalLength', res2.data.length)
        store.commit('modifyTableData', res.data)
        store.commit('modifyTableDataOrginalLength', res.data.length)

    }

};
