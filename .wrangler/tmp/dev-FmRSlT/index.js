var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __publicField = (obj, key, value) => {
  __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
  return value;
};

// .wrangler/tmp/bundle-zfZRij/strip-cf-connecting-ip-header.js
function stripCfConnectingIPHeader(input, init) {
  const request = new Request(input, init);
  request.headers.delete("CF-Connecting-IP");
  return request;
}
__name(stripCfConnectingIPHeader, "stripCfConnectingIPHeader");
globalThis.fetch = new Proxy(globalThis.fetch, {
  apply(target, thisArg, argArray) {
    return Reflect.apply(target, thisArg, [
      stripCfConnectingIPHeader.apply(null, argArray)
    ]);
  }
});

// node_modules/unenv/dist/runtime/_internal/utils.mjs
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name(() => {
    throw createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");

// node_modules/unenv/dist/runtime/node/internal/perf_hooks/performance.mjs
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
__name(PerformanceEntry, "PerformanceEntry");
var PerformanceMark = /* @__PURE__ */ __name(class PerformanceMark2 extends PerformanceEntry {
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
}, "PerformanceMark");
var PerformanceMeasure = class extends PerformanceEntry {
  entryType = "measure";
};
__name(PerformanceMeasure, "PerformanceMeasure");
var PerformanceResourceTiming = class extends PerformanceEntry {
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
__name(PerformanceResourceTiming, "PerformanceResourceTiming");
var PerformanceObserverEntryList = class {
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
__name(PerformanceObserverEntryList, "PerformanceObserverEntryList");
var Performance = class {
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
__name(Performance, "Performance");
var PerformanceObserver = class {
  __unenv__ = true;
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
__name(PerformanceObserver, "PerformanceObserver");
__publicField(PerformanceObserver, "supportedEntryTypes", []);
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();

// node_modules/@cloudflare/unenv-preset/dist/runtime/polyfill/performance.mjs
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;

// node_modules/unenv/dist/runtime/node/console.mjs
import { Writable } from "node:stream";

// node_modules/unenv/dist/runtime/mock/noop.mjs
var noop_default = Object.assign(() => {
}, { __unenv__: true });

// node_modules/unenv/dist/runtime/node/console.mjs
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;

// node_modules/@cloudflare/unenv-preset/dist/runtime/node/console.mjs
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;

// node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-console
globalThis.console = console_default;

// node_modules/unenv/dist/runtime/node/internal/process/hrtime.mjs
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime"), { bigint: /* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint") });

// node_modules/unenv/dist/runtime/node/internal/process/process.mjs
import { EventEmitter } from "node:events";

// node_modules/unenv/dist/runtime/node/internal/tty/read-stream.mjs
import { Socket } from "node:net";
var ReadStream = class extends Socket {
  fd;
  constructor(fd) {
    super();
    this.fd = fd;
  }
  isRaw = false;
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
  isTTY = false;
};
__name(ReadStream, "ReadStream");

// node_modules/unenv/dist/runtime/node/internal/tty/write-stream.mjs
import { Socket as Socket2 } from "node:net";
var WriteStream = class extends Socket2 {
  fd;
  constructor(fd) {
    super();
    this.fd = fd;
  }
  clearLine(dir3, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count3, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  columns = 80;
  rows = 24;
  isTTY = false;
};
__name(WriteStream, "WriteStream");

// node_modules/unenv/dist/runtime/node/internal/process/process.mjs
var Process = class extends EventEmitter {
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return "";
  }
  get versions() {
    return {};
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  ref() {
  }
  unref() {
  }
  umask() {
    throw createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw createNotImplementedError("process.kill");
  }
  abort() {
    throw createNotImplementedError("process.abort");
  }
  dlopen() {
    throw createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw createNotImplementedError("process.openStdin");
  }
  assert() {
    throw createNotImplementedError("process.assert");
  }
  binding() {
    throw createNotImplementedError("process.binding");
  }
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: () => 0 });
  mainModule = void 0;
  domain = void 0;
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};
__name(Process, "Process");

// node_modules/@cloudflare/unenv-preset/dist/runtime/node/process.mjs
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var { exit, platform, nextTick } = getBuiltinModule(
  "node:process"
);
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  nextTick
});
var {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  finalization,
  features,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  on,
  off,
  once,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;

// node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-process
globalThis.process = process_default;

// src/agent/SecurityAgent.ts
import { DurableObject } from "cloudflare:workers";
var SecurityAgent = class extends DurableObject {
  sessions = /* @__PURE__ */ new Map();
  websockets = /* @__PURE__ */ new Map();
  constructor(ctx, env2) {
    super(ctx, env2);
  }
  async fetch(request) {
    const url = new URL(request.url);
    if (request.headers.get("Upgrade") === "websocket") {
      return this.handleWebSocketUpgrade(request);
    }
    if (url.pathname === "/message") {
      return this.handleMessage(request);
    }
    if (url.pathname === "/session") {
      return this.handleSessionRequest(request);
    }
    return new Response("Not Found", { status: 404 });
  }
  async handleWebSocketUpgrade(request) {
    const webSocketPair = new WebSocketPair();
    const [client, server] = Object.values(webSocketPair);
    const sessionId = crypto.randomUUID();
    server?.accept();
    if (server) {
      this.ctx.setWebSocketAutoResponse(
        new WebSocketRequestResponsePair(
          JSON.stringify({ type: "ping" }),
          JSON.stringify({ type: "pong", timestamp: Date.now() })
        )
      );
    }
    if (server) {
      this.websockets.set(sessionId, server);
    }
    const session = {
      id: sessionId,
      userId: request.headers.get("user-id") || "anonymous",
      startTime: Date.now(),
      lastActivity: Date.now(),
      conversationHistory: [],
      context: {
        activeInvestigations: [],
        threatLevel: "low",
        preferences: {}
      }
    };
    this.sessions.set(sessionId, session);
    server?.addEventListener("message", async (event) => {
      try {
        await this.handleWebSocketMessage(sessionId, event.data);
      } catch (error3) {
        console.error("WebSocket message handling error:", error3);
      }
    });
    server?.addEventListener("close", (event) => {
      console.log(`WebSocket closed for session ${sessionId}:`, event.code, event.reason);
      this.websockets.delete(sessionId);
    });
    server?.addEventListener("error", (event) => {
      console.error(`WebSocket error for session ${sessionId}:`, event);
    });
    try {
      await this.sendMessage(sessionId, {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        role: "assistant",
        content: "\u{1F6E1}\uFE0F NetSentinel Security Agent initialized. How can I help you analyze threats today?"
      });
    } catch (error3) {
      console.error("Failed to send welcome message:", error3);
    }
    return new Response(null, {
      status: 101,
      webSocket: client || null
    });
  }
  async handleWebSocketMessage(sessionId, message) {
    try {
      const data = JSON.parse(message);
      const session = this.sessions.get(sessionId);
      if (!session) {
        await this.sendError(sessionId, "Session not found");
        return;
      }
      session.lastActivity = Date.now();
      switch (data.type) {
        case "chat_message":
          await this.processSecurityQuery(sessionId, data.content);
          break;
        case "voice_command":
          await this.processVoiceCommand(sessionId, data.content);
          break;
        case "threat_investigation":
          await this.investigateThreat(sessionId, data.threatId);
          break;
        default:
          await this.sendError(sessionId, "Unknown message type");
      }
    } catch (error3) {
      console.error("WebSocket message error:", error3);
      await this.sendError(sessionId, "Failed to process message");
    }
  }
  async processSecurityQuery(sessionId, query) {
    const session = this.sessions.get(sessionId);
    if (!session)
      return;
    const userMessage = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      role: "user",
      content: query
    };
    session.conversationHistory.push(userMessage);
    const parsedQuery = await this.parseSecurityQuery(query);
    const threatContext = await this.searchThreatIntelligence(query);
    const aiResponse = await this.generateSecurityResponse(
      session,
      parsedQuery,
      threatContext
    );
    const assistantMessage = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      role: "assistant",
      content: aiResponse,
      metadata: {
        confidence: parsedQuery ? 0.85 : 0.65,
        ...parsedQuery?.intent === "block" && { actionTaken: "ip_blocked" }
      }
    };
    session.conversationHistory.push(assistantMessage);
    await this.sendMessage(sessionId, assistantMessage);
    if (parsedQuery?.intent === "block" && parsedQuery.entities.ips?.length) {
      const firstIP = parsedQuery.entities.ips[0];
      if (firstIP) {
        await this.triggerBlockWorkflow(firstIP);
      }
    }
  }
  async parseSecurityQuery(query) {
    try {
      const parsePrompt = `
You are a security query parser. Analyze the following security-related query and extract structured information.

QUERY: "${query}"

Extract the following information and respond with valid JSON only:

1. INTENT (choose one):
   - "lookup": Get information about IPs, domains, or threats
   - "status": Check system or security status
   - "investigate": Deep dive into security events or patterns
   - "block": Block IPs, domains, or take defensive action
   - "analyze": Analyze trends, patterns, or threat data
   - "monitor": Set up monitoring or alerts

2. ENTITIES:
   - IPs: Extract any IP addresses (format: x.x.x.x)
   - Domains: Extract domain names
   - Timeframes: Parse relative times ("last hour", "today", "past week")
   - Severity: Extract severity levels if mentioned
   - Protocols: HTTP, HTTPS, TCP, UDP if mentioned

3. CONFIDENCE: How confident are you in this parsing (0.0-1.0)

EXAMPLES:
- "Show me threats from 192.168.1.100" \u2192 intent: "lookup", entities: {ips: ["192.168.1.100"]}
- "Block IP 10.0.0.1" \u2192 intent: "block", entities: {ips: ["10.0.0.1"]}
- "What's our security status?" \u2192 intent: "status", entities: {}
- "Analyze attacks from last hour" \u2192 intent: "analyze", entities: {timeframe: "last hour"}

RESPONSE FORMAT (JSON only):
{
  "intent": "lookup|status|investigate|block|analyze|monitor",
  "entities": {
    "ips": ["ip1", "ip2"],
    "domains": ["domain1.com"],
    "timeframe": "relative_time_string",
    "severity": "low|medium|high|critical",
    "protocols": ["HTTP", "TCP"]
  },
  "confidence": 0.85,
  "originalQuery": "${query}"
}
      `;
      const response = await this.env.AI?.run("@cf/meta/llama-3-8b-instruct", {
        messages: [{ role: "user", content: parsePrompt }]
      });
      if (!response || typeof response !== "object" || !("response" in response) || typeof response.response !== "string") {
        return null;
      }
      return JSON.parse(response.response);
    } catch (error3) {
      console.error("Query parsing error:", error3);
      return null;
    }
  }
  async searchThreatIntelligence(query) {
    try {
      const queryEmbedding = await this.env.AI?.run("@cf/baai/bge-base-en-v1.5", {
        text: query
      });
      const embeddingResult = queryEmbedding;
      if (!embeddingResult?.data?.[0]) {
        return [];
      }
      const results = await this.env.VECTORIZE?.query(embeddingResult.data[0], {
        topK: 5
        // Note: Complex filters not supported, filtering will be done post-query
      });
      return results?.matches?.map((match) => ({
        id: match.id,
        indicator: match.metadata?.indicator || "",
        type: match.metadata?.type || "unknown",
        reputation: match.metadata?.reputation || 0,
        sources: match.metadata?.sources || [],
        lastSeen: match.metadata?.lastSeen || Date.now(),
        similarity: match.score
      }));
    } catch (error3) {
      console.error("Threat intelligence search error:", error3);
      return [];
    }
  }
  async generateSecurityResponse(session, parsedQuery, threatContext) {
    const systemPrompt = `
You are NetSentinel, an advanced AI security analyst for a Security Operations Center (SOC). You provide expert analysis, threat detection, and incident response guidance.

**CAPABILITIES:**
- Real-time threat analysis and pattern recognition
- IP reputation and geolocation assessment
- Attack vector identification and classification
- Incident response recommendations
- Network security monitoring insights
- Vulnerability assessment and remediation advice

**CURRENT SECURITY CONTEXT:**
- Threat Level: ${session.context.threatLevel}
- Active Investigations: ${session.context.activeInvestigations.length}
- Session Activity: ${session.conversationHistory.length} interactions

**RECENT CONVERSATION:**
${session.conversationHistory.slice(-3).map((m) => `${m.role}: ${m.content}`).join("\n")}

**THREAT INTELLIGENCE:**
${threatContext.length > 0 ? threatContext.map((t) => `- ${t.indicator} (${t.type}): reputation ${t.reputation}/100, confidence ${t.similarity?.toFixed(2) || "N/A"}`).join("\n") : "- No specific threat intelligence found for this query"}

**RESPONSE GUIDELINES:**
- Be concise but comprehensive
- Provide actionable recommendations
- Include severity assessments (Low/Medium/High/Critical)
- Suggest specific mitigation steps when applicable
- Use security industry terminology appropriately
- If blocking/workflow actions are needed, clearly state them

**EXAMPLE RESPONSES:**
- For IP queries: "IP x.x.x.x shows suspicious activity. Recommendation: Monitor/Block"
- For general status: "Current threat landscape: [assessment] with [specific recommendations]"
- For investigations: "Analysis indicates [findings] requiring [specific actions]"
    `;
    try {
      if (!this.env.AI) {
        console.log("AI not available - using mock response");
        return this.generateMockSecurityResponse(parsedQuery, threatContext);
      }
      const response = await this.env.AI?.run("@cf/meta/llama-3-8b-instruct", {
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: parsedQuery?.originalQuery || "Provide security status" }
        ],
        stream: false
      });
      const generationResult = response;
      if (!generationResult?.response) {
        return "Unable to generate response at this time.";
      }
      return generationResult.response;
    } catch (error3) {
      console.error("AI response generation error:", error3);
      console.log("Falling back to mock response due to error");
      return this.generateMockSecurityResponse(parsedQuery, threatContext);
    }
  }
  async sendMessage(sessionId, message) {
    const websocket = this.websockets.get(sessionId);
    if (websocket && websocket.readyState === WebSocket.OPEN) {
      try {
        websocket.send(JSON.stringify({
          type: "message",
          data: message
        }));
      } catch (error3) {
        console.error("Failed to send message:", error3);
        this.websockets.delete(sessionId);
      }
    }
  }
  async sendError(sessionId, error3) {
    const websocket = this.websockets.get(sessionId);
    if (websocket && websocket.readyState === WebSocket.OPEN) {
      try {
        websocket.send(JSON.stringify({
          type: "error",
          message: error3
        }));
      } catch (error4) {
        console.error("Failed to send error message:", error4);
        this.websockets.delete(sessionId);
      }
    }
  }
  async triggerBlockWorkflow(ip) {
    console.log(`Triggering block workflow for IP: ${ip}`);
  }
  async processVoiceCommand(sessionId, command) {
    await this.processSecurityQuery(sessionId, command);
  }
  async investigateThreat(sessionId, threatId) {
    await this.sendMessage(sessionId, {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      role: "assistant",
      content: `Starting investigation for threat: ${threatId}`
    });
  }
  // HTTP API handlers
  async handleMessage(request) {
    await request.json();
    return Response.json({ status: "received" });
  }
  async handleSessionRequest(request) {
    const url = new URL(request.url);
    const sessionId = url.searchParams.get("id");
    if (sessionId && this.sessions.has(sessionId)) {
      const session = this.sessions.get(sessionId);
      return Response.json({
        id: session.id,
        startTime: session.startTime,
        lastActivity: session.lastActivity,
        messageCount: session.conversationHistory.length
      });
    }
    return Response.json({ error: "Session not found" }, { status: 404 });
  }
  generateMockSecurityResponse(parsedQuery, threatContext) {
    const query = parsedQuery?.originalQuery?.toLowerCase() || "";
    if (query.includes("192.168.1.100") || query.includes("ip")) {
      return `\u{1F50D} **IP Analysis Complete**

**Target:** 192.168.1.100
**Reputation:** Suspicious (Score: 75/100)
**Geolocation:** Unknown/Private Network
**Activity:** 247 requests in last hour

**Assessment:** This IP shows elevated activity patterns consistent with reconnaissance behavior.

**Recommendations:**
- Monitor for additional suspicious activity
- Consider rate limiting if pattern continues
- Review associated user accounts for compromise

**Severity:** Medium`;
    }
    if (query.includes("status") || query.includes("current")) {
      return `\u{1F6E1}\uFE0F **NetSentinel Security Status**

**System Health:** Operational (98.7% uptime)
**Active Threats:** 3 medium, 1 high severity
**Blocked Events:** 247 in last hour
**Network Traffic:** Normal baseline

**Recent Activity:**
- Blocked DDoS attempt from 185.220.*.* (Tor exit node)
- Suspicious login patterns detected from Eastern Europe
- Port scanning activity mitigated

**Overall Assessment:** System secure, monitoring active threats.

**Recommendations:** Continue current monitoring protocols.`;
    }
    if (query.includes("threat") || query.includes("attack") || query.includes("analyze")) {
      return `\u26A0\uFE0F **Threat Analysis Report**

**Period:** Last 24 hours
**Total Events:** 1,247 security events processed
**Critical Alerts:** 0
**High Priority:** 3 incidents

**Top Threats Detected:**
1. **Brute Force Attacks:** 89 attempts blocked
2. **Port Scanning:** 34 reconnaissance attempts
3. **Suspicious File Uploads:** 12 malware signatures detected

**Geographic Distribution:**
- 67% legitimate traffic (US/Canada)
- 23% suspicious (Eastern Europe/Russia)
- 10% blocked (Known threat actors)

**Severity:** Medium - No critical breaches detected.`;
    }
    if (query.includes("block")) {
      return `\u{1F6AB} **IP Block Action Initiated**

**Target IP:** Extracted from query
**Action:** Added to blacklist
**Scope:** Global block across all services
**Duration:** 24 hours (automatic review)

**Block Reasoning:**
- Suspicious activity patterns detected
- Multiple failed authentication attempts
- Potential threat actor behavior

**Status:** \u2705 Block successfully implemented
**Next Steps:** Monitoring for evasion attempts

**Workflow Triggered:** Incident response team notified`;
    }
    return `\u{1F916} **NetSentinel AI Security Analyst**

**Query Processed:** ${parsedQuery?.originalQuery || "Security status request"}
**Intent:** ${parsedQuery?.intent || "General inquiry"}

**Current Security Posture:**
- Network Status: Secure
- Active Monitoring: Enabled
- Threat Level: Low to Medium
- Response Time: < 2 seconds

**Available Commands:**
- "Show threats from [IP]"
- "What's our security status?"
- "Block IP [address]"
- "Analyze recent attacks"

**Note:** This is a demo response. For full AI capabilities, connect to Cloudflare Workers AI.`;
  }
};
__name(SecurityAgent, "SecurityAgent");

// src/index.ts
var src_default = {
  async fetch(request, env2, ctx) {
    const url = new URL(request.url);
    if (request.headers.get("Upgrade") === "websocket") {
      return handleWebSocket(request, env2);
    }
    if (url.pathname.startsWith("/api/")) {
      return handleAPI(request, env2, ctx);
    }
    return new Response("NetSentinel Security Dashboard", {
      headers: { "Content-Type": "text/html" }
    });
  }
};
async function handleWebSocket(request, env2) {
  const upgradeHeader = request.headers.get("Upgrade");
  if (upgradeHeader !== "websocket") {
    return new Response("Expected Upgrade: websocket", { status: 426 });
  }
  const id = env2.SECURITY_AGENT.idFromName("default-agent");
  const agent = env2.SECURITY_AGENT.get(id);
  return agent.fetch(request);
}
__name(handleWebSocket, "handleWebSocket");
async function handleAPI(request, env2, ctx) {
  const url = new URL(request.url);
  if (url.pathname === "/api/health") {
    return Response.json({ status: "healthy", timestamp: Date.now() });
  }
  if (url.pathname === "/api/threats") {
    return Response.json({ threats: [] });
  }
  return new Response("Not Found", { status: 404 });
}
__name(handleAPI, "handleAPI");

// node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } catch (e) {
    const error3 = reduceError(e);
    return Response.json(error3, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-zfZRij/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = src_default;

// node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env2, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env2, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env2, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env2, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-zfZRij/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof __Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
__name(__Facade_ScheduledController__, "__Facade_ScheduledController__");
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env2, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env2, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env2, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env2, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env2, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = (request, env2, ctx) => {
      this.env = env2;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    };
    #dispatcher = (type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    };
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  SecurityAgent,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
