import { IP_SCAN_PORT } from "./config";
export const getName = ({ subnet }) => {
  return encodeURIComponent(
    encodeURIComponent(`${IP_SCAN_PORT}${subnet}`)
  );
};

export const reduceScanPorts = (ports) => {
  const map = ports.reduce((map, row) => {
    map.set(row.value, true);
    return map;
  }, new Map());

  ports = Array.from(map.keys());

  return ports;
};
