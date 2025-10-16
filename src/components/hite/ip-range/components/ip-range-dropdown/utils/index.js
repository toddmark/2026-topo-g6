import { getString } from "@/utils/index";
import { extractIPv4Addresses } from "@/components/hite/ip-address/utils/index";

// 验证IP字符串
export const validateIpString = (args = {}) => {
  const ipString = getString(args.ipString);
  // 提取IP地址
  let ipv4Addresses = extractIPv4Addresses(ipString);

  // 去重
  ipv4Addresses = Array.from(new Set(ipv4Addresses));
  const valid = ipv4Addresses.length > 0;

  return { valid, ipv4Addresses };
};
