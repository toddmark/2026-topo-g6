import appAccoutService from "@/api/systemSetting/account/appAccount.js";
import message from "@/app/home/message";
import { getObject, getArray, getNumber } from "@/utils/index";

const queryTrapConfig = async (args = {}) => {
  const { appId } = args;
  const result = { success: false, data: null, res: null, message: "" };

  try {
    const res = await appAccoutService.getTrapInfo(appId);

    if (res.status === 200) {
      result.data = res.data;
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

const querySyslogConfig = async (args = {}) => {
  const { appId } = args;
  const result = { success: false, data: null, res: null, message: "" };

  try {
    const res = await appAccoutService.getSyslogInfo(appId);

    if (res.status === 200) {
      result.data = res.data;
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

const queryTrapAndSyslogConfig = async (args = {}) => {
  const trapPromise = queryTrapConfig(args);
  const syslogPromise = querySyslogConfig(args);
  const promiseList = [trapPromise, syslogPromise];

  return Promise.all(promiseList);
};

const polyfillMemberData = async (args = {}) => {
  const { rows = [] } = args;

  const promiseList = rows.reduce((promiseList, row) => {
    const { appId } = row;
    const memberList = getArray(row.memberList);

    promiseList = memberList.reduce((promiseList, member) => {
      if (member.type === "trap") {
        const queryTrapSyslogPromise = queryTrapAndSyslogConfig({ appId }).then(
          (resultList) => {
            const [trapResult, syslogResult] = resultList;

            if (trapResult.success) {
              member._trapInfo = trapResult.data;
            }

            if (syslogResult.success) {
              member._syslogInfo = syslogResult.data;
            }
          }
        );

        promiseList.push(queryTrapSyslogPromise);
      }

      return promiseList;
    }, promiseList);

    return promiseList;
  }, []);

  await Promise.all(promiseList);

  return rows;
};

export const querySamplingPage = async (args = {}) => {
  const { config } = args;
  const result = { success: false, rows: [], total: 0, res: null, message: "" };

  try {
    const res = await appAccoutService.page(config);

    if (res.status === 200) {
      const resData = getObject(res.data);
      const rows = getArray(resData.rows);

      result.success = true;
      result.total = getNumber(resData.total);
      result.rows = await polyfillMemberData({ rows });
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

export const updateSampling = async ({ data }) => {
  const { id, label, status, ip, installMode, description } = data;
  const reqData = { id, label, status, ip, installMode, description };
  const result = { success: false, res: null, message: "" };

  try {
    const res = await appAccoutService.update(reqData);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};

export const restartMember = async (args = {}) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await appAccoutService.restartMember(args);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};

export const updateMember = async (args = {}) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await appAccoutService.updateMember(args);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
