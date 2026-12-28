// FlClash 覆盖脚本（精简版）
// 由本机 Clash Verge 全局扩展脚本移植，面向手机端 FlClash。
//
// 作用：每次订阅拉取/更新后，统一重建规则、规则集、DNS 和代理组。
// 不写入任何节点名或凭据，节点始终来自当前订阅。
//
// 与桌面版的区别：
//   1. 只保留一个「节点选择」单选组：AI 优选、AI 自动测速、延迟选优、
//      故障转移、全局直连、全局拦截、漏网之鱼等分组全部移除。
//   2. 规则目标直接使用内置 DIRECT / REJECT 或「节点选择」。
//   3. 不写死节点顺序；FlClash 代理页把「排序」设为「延迟」并测速后，
//      连接时间短（延迟低）的节点会自动排在最前。
//   4. DNS 沿用桌面端方案，但去掉 listen（监听地址由 FlClash 自己管理）。

// ─── 本地自定义名单（与桌面端保持一致）─────────────────────────────────────

// DIRECT - 工作
const DirectWork = [
  "ipinyou.com",
  "llshre.com",
  "lingyue-digital.com",
  "bba-app.com",
  "bba-app.biz",
  "bmw-brilliance.cn",
  "pg.com",
  "cn-pgcloud.com",
  "jinhuijiu.com",
  "segway-ninebot.com",
  "crv.com",
];

// DIRECT - AI 中转
const DirectAI = [
  "deepkey.top",
  "codexapis.com",
];

const DirectArr = [
  ...DirectWork,
  ...DirectAI,
  "alibabacloud.com",
  "apple.com.cn",
  "dmdm2020.com",
  "omofun.com",
  "iui.su",
  "yinghezhinan.com",
  "xiguadev.com",
  "linuxdo.org",
  "39.99.149.109",
  "ldcstore.com",
  "quanpan.xyz",
];

// 走代理的自定义域名（沿用桌面端；手机端不再为 AI 单独分组）
const GlobalAI = [
  "liangrekui.com",
  "allincoding.cc",
  "inroi.shop",
  "aircode.xin",
  "ticketpro.cc",
  "aircode.work",
  "aiwanwu.cc",
  "dearglory.cn",
  "ymocode.com",
  "camel-hub.com",
  "camel-hub.cn",
  "mdkj.lol",
  "for-opus.site",
  "codekey.ai",
  "hanabiai.cn",
];

const GlobalArr = [
  ...GlobalAI,
  "hanime1.me",
  "hanime1.com",
  "av01.tv",
  "aiacg.vip",
  "theporndude.com",
  "thepornbest.com",
  "fanqiangdang.com",
  "live.com",
  "teamviewer.com",
  "shikey.com",
  "ukoou.com",
  "macapp.org.cn",
  "dev.to",
  "cloudinary.com",
  "github1s.com",
  "imgur.com",
  "augmentcode.com",
  "fuliba2025.net",
  "16k.club",
];

// 拦截名单（当前为空，保留位置方便以后添加）
const RejectArr = [];

// ─── 名单 → 规则 ─────────────────────────────────────────────────────────────

const IPV4_RE = /^(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?$/;
const IPV6_RE = /^[0-9a-fA-F:]+(?:\/\d{1,3})?$/;

const toRule = (entry, target) => {
  const value = String(entry).trim().toLowerCase();

  if (value.indexOf(":") !== -1 && IPV6_RE.test(value)) {
    return `IP-CIDR6,${value.indexOf("/") === -1 ? value + "/128" : value},${target},no-resolve`;
  }
  if (IPV4_RE.test(value)) {
    return `IP-CIDR,${value.indexOf("/") === -1 ? value + "/32" : value},${target},no-resolve`;
  }

  // 允许名单项写成 +.example.com
  return `DOMAIN-SUFFIX,${value.replace(/^\+\./, "")},${target}`;
};

const DirectList = DirectArr.map((v) => toRule(v, "DIRECT"));
const GlobalList = GlobalArr.map((v) => toRule(v, "节点选择"));
const RejectList = RejectArr.map((v) => toRule(v, "REJECT"));

// ─── DNS（沿用桌面端，去掉 listen）──────────────────────────────────────────

const domesticNameservers = [
  "https://dns.alidns.com/dns-query",
  "https://doh.pub/dns-query",
  "https://doh.360.cn/dns-query",
];

// 国外 DoH 显式经「节点选择」查询，避免在国内网络查询超时和 DNS 泄漏
const foreignNameservers = [
  "https://1.1.1.1/dns-query#节点选择",
  "https://1.0.0.1/dns-query#节点选择",
  "https://8.8.8.8/dns-query#节点选择",
  "https://8.8.4.4/dns-query#节点选择",
];

const dnsConfig = {
  enable: true,
  ipv6: true,
  "use-hosts": true,
  "use-system-hosts": true,
  "cache-algorithm": "arc",
  "prefer-h3": false,
  "enhanced-mode": "fake-ip",
  "fake-ip-range": "198.18.0.1/16",
  "fake-ip-filter-mode": "blacklist",
  "fake-ip-filter": [
    // 本地主机 / 局域网
    "+.lan",
    "+.local",
    "+.localdomain",
    "+.arpa",
    "localhost",
    "localhost.localdomain",
    // Windows 联网检测
    "+.msftconnecttest.com",
    "+.msftncsi.com",
    // QQ / 微信快速登录检测
    "localhost.ptlogin2.qq.com",
    "localhost.sec.qq.com",
    "localhost.work.weixin.qq.com",
    // macOS 联网检测 / 推送
    "captive.apple.com",
    "+.push.apple.com",
    // Android / 国产系统的联网检测
    "connectivitycheck.gstatic.com",
    "connectivitycheck.android.com",
    "clients3.google.com",
    "clients4.google.com",
    "connectivitycheck.platform.hicloud.com",
    "+.wifi.huawei.com",
    "connectivitycheck.platform.xiaomi.com",
    "+.market.xiaomi.com",
    // 校时
    "time.*",
    "ntp.*",
    // 国内域名直连时直接用真实 IP，便于 GEOIP,CN 命中
    "+.cn",
  ],
  "default-nameserver": ["223.5.5.5", "119.29.29.29"],
  nameserver: [...domesticNameservers],
  "proxy-server-nameserver": [...domesticNameservers],
  "nameserver-policy": {
    "geosite:private,cn,geolocation-cn": domesticNameservers,
    "geosite:google,youtube,telegram,gfw,geolocation-!cn,category-ai-!cn": foreignNameservers,
  },
};

// ─── 规则集（与桌面端一致）──────────────────────────────────────────────────

const ruleProviderCommon = {
  type: "http",
  format: "yaml",
  interval: 86400,
};

const ruleProviders = {
  icloud: {
    ...ruleProviderCommon,
    behavior: "domain",
    url: "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/icloud.txt",
    path: "./ruleset/loyalsoldier/icloud.yaml",
  },
  apple: {
    ...ruleProviderCommon,
    behavior: "domain",
    url: "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/apple.txt",
    path: "./ruleset/loyalsoldier/apple.yaml",
  },
  google: {
    ...ruleProviderCommon,
    behavior: "domain",
    url: "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/google.txt",
    path: "./ruleset/loyalsoldier/google.yaml",
  },
  proxy: {
    ...ruleProviderCommon,
    behavior: "domain",
    url: "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/proxy.txt",
    path: "./ruleset/loyalsoldier/proxy.yaml",
  },
  gfw: {
    ...ruleProviderCommon,
    behavior: "domain",
    url: "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/gfw.txt",
    path: "./ruleset/loyalsoldier/gfw.yaml",
  },
  private: {
    ...ruleProviderCommon,
    behavior: "domain",
    url: "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/private.txt",
    path: "./ruleset/loyalsoldier/private.yaml",
  },
  direct: {
    ...ruleProviderCommon,
    behavior: "domain",
    url: "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/direct.txt",
    path: "./ruleset/loyalsoldier/direct.yaml",
  },
  lancidr: {
    ...ruleProviderCommon,
    behavior: "ipcidr",
    url: "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/lancidr.txt",
    path: "./ruleset/loyalsoldier/lancidr.yaml",
  },
  cncidr: {
    ...ruleProviderCommon,
    behavior: "ipcidr",
    url: "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/cncidr.txt",
    path: "./ruleset/loyalsoldier/cncidr.yaml",
  },
  telegramcidr: {
    ...ruleProviderCommon,
    behavior: "ipcidr",
    url: "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/telegramcidr.txt",
    path: "./ruleset/loyalsoldier/telegramcidr.yaml",
  },
  openai: {
    ...ruleProviderCommon,
    behavior: "classical",
    url: "https://fastly.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/OpenAI/OpenAI.yaml",
    path: "./ruleset/blackmatrix7/openai.yaml",
  },
};

// 桌面端的自定义 Google / GitHub Pages 规则
const extraCustomRules = [
  "DOMAIN-SUFFIX,googleapis.cn,节点选择",
  "DOMAIN-SUFFIX,gstatic.com,节点选择",
  "DOMAIN-SUFFIX,xn--ngstr-lra8j.com,节点选择",
  "DOMAIN-SUFFIX,github.io,节点选择",
  "DOMAIN,v2rayse.com,节点选择",
];

// 规则（从上到下匹配；所有代理流量统一交给「节点选择」）
const rules = [
  // 本地 / 局域网优先直连
  "RULE-SET,private,DIRECT",
  "RULE-SET,lancidr,DIRECT,no-resolve",
  "GEOIP,LAN,DIRECT,no-resolve",

  // 自定义直连 / 代理 / 拦截
  ...DirectList,
  ...GlobalList,
  ...RejectList,

  // 官方 AI 服务：不再单独分组，直接走选中的节点
  "RULE-SET,openai,节点选择",
  "GEOSITE,category-ai-!cn,节点选择",

  // 自定义 Google / GitHub Pages 等
  ...extraCustomRules,

  // 苹果：普通 Apple 服务和 iCloud 直连
  "RULE-SET,icloud,DIRECT",
  "RULE-SET,apple,DIRECT",

  // 通用代理规则集
  "RULE-SET,google,节点选择",
  "RULE-SET,proxy,节点选择",
  "RULE-SET,gfw,节点选择",

  // 国内直连规则集
  "RULE-SET,direct,DIRECT",
  "RULE-SET,cncidr,DIRECT,no-resolve",

  // Telegram 纯 IP 连接
  "RULE-SET,telegramcidr,节点选择,no-resolve",

  // 其他
  "GEOIP,CN,DIRECT,no-resolve",
  "MATCH,节点选择",
];

// ─── 程序入口 ────────────────────────────────────────────────────────────────

function main(config) {
  if (!config || typeof config !== "object") {
    return config;
  }

  const proxies = Array.isArray(config.proxies) ? config.proxies : [];
  const providers =
    config["proxy-providers"] && typeof config["proxy-providers"] === "object"
      ? Object.keys(config["proxy-providers"])
      : [];

  // 没有节点的占位配置（如分割线）保持原样，避免生成空分组
  if (proxies.length === 0 && providers.length === 0) {
    return config;
  }

  const nodeNames = proxies
    .map((p) => (p && typeof p.name === "string" ? p.name : ""))
    .filter((name) => name.length > 0);

  // 唯一的代理组：手动选择节点，规则命中代理后全部走这里选中的节点
  const group = {
    name: "节点选择",
    type: "select",
    url: "https://www.google.com/generate_204",
    interval: 300,
    timeout: 5000,
    lazy: true,
  };
  if (nodeNames.length > 0) {
    group.proxies = nodeNames;
  }
  if (providers.length > 0) {
    group.use = providers;
  }

  config["proxy-groups"] = [group];
  config["rule-providers"] = ruleProviders;
  config["rules"] = rules;
  config["dns"] = dnsConfig;

  return config;
}
