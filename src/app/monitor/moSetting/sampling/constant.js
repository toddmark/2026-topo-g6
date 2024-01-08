const syslogLevel = [
  "emergency",
  "alert",
  "critical",
  "error",
  "warning",
  "notice",
  "informational",
  "debug",
];

const syslogType = [
  "kernel",
  "user",
  "mail",
  "daemon",
  "auth",
  "syslog",
  "line printer",
  "network news",
  "UUCP",
  "cron1",
  "authpriv",
  "FTP daemon",
  "NTP",
  "log audit",
  "log alert",
  "cron2",
  "local use 0",
  "local use 1",
  "local use 2",
  "local use 3",
  "local use 4",
  "local use 5",
  "local use 6",
  "local use 7",
];

export {
  syslogLevel,
  syslogType
}
