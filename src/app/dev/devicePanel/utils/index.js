import {
  PORT_TYPE_OPTICAL,
  PORT_TYPE_ELECTRIC,
  PORT_TYPE_HYBRID,
} from "./constant";

export const isTargetPortType = (portType) => {
  return [PORT_TYPE_OPTICAL, PORT_TYPE_ELECTRIC, PORT_TYPE_HYBRID].includes(
    portType
  );
};
