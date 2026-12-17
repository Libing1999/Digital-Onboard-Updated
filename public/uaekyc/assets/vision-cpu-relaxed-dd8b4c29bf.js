let uaekyc_vision = (function(exports) {
    let script_src;
    if (typeof document !== 'undefined' && document.currentScript !== null) {
        script_src = new URL(document.currentScript.src, location.href).toString();
    }

    /**
     * One vision worker instance.
     */
    class VisionWorker {
        __destroy_into_raw() {
            const ptr = this.__wbg_ptr;
            this.__wbg_ptr = 0;
            VisionWorkerFinalization.unregister(this);
            return ptr;
        }
        free() {
            const ptr = this.__destroy_into_raw();
            wasm.__wbg_visionworker_free(ptr, 0);
        }
        /**
         * One model archive (`<stem>.ukma`, still encrypted).
         * @param {string} stem
         * @param {Uint8Array | number[]} bytes
         */
        add_model(stem, bytes) {
            let ptr0, len0, ptr1, len1;
            try {
                ptr0 = passStringToWasm0(stem, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
                len0 = WASM_VECTOR_LEN;
                ptr1 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
                len1 = WASM_VECTOR_LEN;
            } catch (e) {
                if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
                if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
                throw e;
            }
            wasm.visionworker_add_model(this.__wbg_ptr, ptr0, len0, ptr1, len1);
        }
        /**
         * Answers one message; resolves to the answer's bytes.
         * @param {Uint8Array | number[]} message
         * @returns {Promise<any>}
         */
        handle(message) {
            const ptr0 = passArray8ToWasm0(message, wasm.__wbindgen_malloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.visionworker_handle(this.__wbg_ptr, ptr0, len0);
            return ret;
        }
        /**
         * A worker logging at `filter` (`error`, `warn`, `info`, `debug`; `warn` when
         * empty or unknown). Within the build's compile-time ceiling.
         * @param {string} filter
         */
        constructor(filter) {
            const ptr0 = passStringToWasm0(filter, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.visionworker_new(ptr0, len0);
            this.__wbg_ptr = ret;
            VisionWorkerFinalization.register(this, this.__wbg_ptr, this);
            return this;
        }
        /**
         * Opens the engine (xnn-rs). Resolves to a line for the page's log.
         * @returns {Promise<any>}
         */
        start() {
            const ret = wasm.visionworker_start(this.__wbg_ptr);
            return ret;
        }
        /**
         * The engine's warm-up (nothing on xnn-rs today).
         * @returns {Promise<any>}
         */
        warm_up() {
            const ret = wasm.visionworker_warm_up(this.__wbg_ptr);
            return ret;
        }
    }
    if (Symbol.dispose) VisionWorker.prototype[Symbol.dispose] = VisionWorker.prototype.free;
    exports.VisionWorker = VisionWorker;

    /**
     * Runs the module's static constructors once, before any export (with any
     * constructor linked and nothing calling it, wasm-ld re-runs them at the top of every
     * export; see vision/SYNC.md, "`__wasm_call_ctors`"), and sets the panic hook.
     */
    function start() {
        wasm.start();
    }
    exports.start = start;
    function __wbg_get_imports() {
        const import0 = {
            __proto__: null,
            __wbg_Error_208446807d0d1e30: function(arg0, arg1) {
                const ret = Error(getStringFromWasm0(arg0, arg1));
                return ret;
            },
            __wbg___wbindgen_is_function_741ff2bb612836f5: function(arg0) {
                const ret = typeof(arg0) === 'function';
                return ret;
            },
            __wbg___wbindgen_is_undefined_be5b34249ff1fc15: function(arg0) {
                const ret = arg0 === undefined;
                return ret;
            },
            __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
                throw new Error(getStringFromWasm0(arg0, arg1));
            },
            __wbg__wbg_cb_unref_09736879a3f67559: function(arg0) {
                arg0._wbg_cb_unref();
            },
            __wbg_call_a410eb4b59ed5965: function() { return handleError(function (arg0, arg1, arg2) {
                const ret = arg0.call(arg1, arg2);
                return ret;
            }, arguments); },
            __wbg_error_757e9472f8410341: function(arg0, arg1) {
                let deferred0_0;
                let deferred0_1;
                try {
                    deferred0_0 = arg0;
                    deferred0_1 = arg1;
                    console.error(getStringFromWasm0(arg0, arg1));
                } finally {
                    wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
                }
            },
            __wbg_log_1f8cbb01c83d06c2: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7) {
                let deferred0_0;
                let deferred0_1;
                try {
                    deferred0_0 = arg0;
                    deferred0_1 = arg1;
                    console.log(getStringFromWasm0(arg0, arg1), getStringFromWasm0(arg2, arg3), getStringFromWasm0(arg4, arg5), getStringFromWasm0(arg6, arg7));
                } finally {
                    wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
                }
            },
            __wbg_log_a54ca6b45e09078a: function(arg0, arg1) {
                let deferred0_0;
                let deferred0_1;
                try {
                    deferred0_0 = arg0;
                    deferred0_1 = arg1;
                    console.log(getStringFromWasm0(arg0, arg1));
                } finally {
                    wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
                }
            },
            __wbg_mark_6b7f03786f5e4d61: function(arg0, arg1) {
                performance.mark(getStringFromWasm0(arg0, arg1));
            },
            __wbg_measure_f2e851014f4e33a5: function() { return handleError(function (arg0, arg1, arg2, arg3) {
                let deferred0_0;
                let deferred0_1;
                let deferred1_0;
                let deferred1_1;
                try {
                    deferred0_0 = arg0;
                    deferred0_1 = arg1;
                    deferred1_0 = arg2;
                    deferred1_1 = arg3;
                    performance.measure(getStringFromWasm0(arg0, arg1), getStringFromWasm0(arg2, arg3));
                } finally {
                    wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
                    wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
                }
            }, arguments); },
            __wbg_new_bb74001155cb8ca8: function() {
                const ret = new Error();
                return ret;
            },
            __wbg_new_from_slice_b8daf545a41c6aa0: function(arg0, arg1) {
                const ret = new Uint8Array(getArrayU8FromWasm0(arg0, arg1));
                return ret;
            },
            __wbg_new_typed_e09da9dae6ee5935: function(arg0, arg1) {
                try {
                    var state0 = {a: arg0, b: arg1};
                    var cb0 = (arg0, arg1) => {
                        const a = state0.a;
                        state0.a = 0;
                        try {
                            return wasm_bindgen_daf66973911546___convert__closures_____invoke___js_sys_e6f305dc69dc2c0b___Function_fn_wasm_bindgen_daf66973911546___JsValue_____wasm_bindgen_daf66973911546___sys__Undefined___js_sys_e6f305dc69dc2c0b___Function_fn_wasm_bindgen_daf66973911546___JsValue_____wasm_bindgen_daf66973911546___sys__Undefined_______true_(a, state0.b, arg0, arg1);
                        } finally {
                            state0.a = a;
                        }
                    };
                    const ret = new Promise(cb0);
                    return ret;
                } finally {
                    state0.a = 0;
                }
            },
            __wbg_now_e7c6795a7f81e10f: function(arg0) {
                const ret = arg0.now();
                return ret;
            },
            __wbg_performance_7e4e4494fdc9d07a: function(arg0) {
                const ret = arg0.performance;
                return ret;
            },
            __wbg_queueMicrotask_1e8503a8a690f0a3: function(arg0) {
                const ret = arg0.queueMicrotask;
                return ret;
            },
            __wbg_queueMicrotask_4a1a4d8dd332373b: function(arg0) {
                queueMicrotask(arg0);
            },
            __wbg_resolve_dbf78ab4942478b0: function(arg0) {
                const ret = Promise.resolve(arg0);
                return ret;
            },
            __wbg_stack_575c4e0918581b9c: function(arg0, arg1) {
                const ret = arg1.stack;
                const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
                const len1 = WASM_VECTOR_LEN;
                getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
                getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
            },
            __wbg_static_accessor_GLOBAL_THIS_003ee833af9699fc: function() {
                const ret = typeof globalThis === 'undefined' ? undefined : globalThis;
                return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
            },
            __wbg_static_accessor_GLOBAL_e4293fb22cbe77da: function() {
                const ret = typeof global === 'undefined' ? undefined : global;
                return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
            },
            __wbg_static_accessor_SELF_53bb20457401453d: function() {
                const ret = typeof self === 'undefined' ? undefined : self;
                return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
            },
            __wbg_static_accessor_WINDOW_b5e0810bfecb7feb: function() {
                const ret = typeof window === 'undefined' ? undefined : window;
                return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
            },
            __wbg_then_e3f7f2d365708be8: function(arg0, arg1) {
                const ret = arg0.then(arg1);
                return ret;
            },
            __wbg_uaekycVisionPanicked_89bc419c861f1871: function() { return handleError(function (arg0, arg1) {
                uaekycVisionPanicked(getStringFromWasm0(arg0, arg1));
            }, arguments); },
            __wbindgen_generic_0000000000000001: function(arg0, arg1) {
                // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [Externref], shim_idx: 298, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
                const ret = makeMutClosure(arg0, arg1, wasm_bindgen_daf66973911546___convert__closures_____invoke___wasm_bindgen_daf66973911546___JsValue__core_d941ad8722425d2e___result__Result_____wasm_bindgen_daf66973911546___JsError___true_);
                return ret;
            },
            __wbindgen_generic_0000000000000002: function(arg0, arg1) {
                // Cast intrinsic for `Ref(String) -> Externref`.
                const ret = getStringFromWasm0(arg0, arg1);
                return ret;
            },
            __wbindgen_init_externref_table: function() {
                const table = wasm.__wbindgen_externrefs;
                table.set(0, undefined);
                table.set(1024, undefined);
                table.set(1025, null);
                table.set(1026, true);
                table.set(1027, false);
            },
        };
        return {
            __proto__: null,
            "./vision_bg.js": import0,
        };
    }

    function wasm_bindgen_daf66973911546___convert__closures_____invoke___wasm_bindgen_daf66973911546___JsValue__core_d941ad8722425d2e___result__Result_____wasm_bindgen_daf66973911546___JsError___true_(arg0, arg1, arg2) {
        const ret = wasm.wasm_bindgen_daf66973911546___convert__closures_____invoke___wasm_bindgen_daf66973911546___JsValue__core_d941ad8722425d2e___result__Result_____wasm_bindgen_daf66973911546___JsError___true_(arg0, arg1, arg2);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }

    function wasm_bindgen_daf66973911546___convert__closures_____invoke___js_sys_e6f305dc69dc2c0b___Function_fn_wasm_bindgen_daf66973911546___JsValue_____wasm_bindgen_daf66973911546___sys__Undefined___js_sys_e6f305dc69dc2c0b___Function_fn_wasm_bindgen_daf66973911546___JsValue_____wasm_bindgen_daf66973911546___sys__Undefined_______true_(arg0, arg1, arg2, arg3) {
        wasm.wasm_bindgen_daf66973911546___convert__closures_____invoke___js_sys_e6f305dc69dc2c0b___Function_fn_wasm_bindgen_daf66973911546___JsValue_____wasm_bindgen_daf66973911546___sys__Undefined___js_sys_e6f305dc69dc2c0b___Function_fn_wasm_bindgen_daf66973911546___JsValue_____wasm_bindgen_daf66973911546___sys__Undefined_______true_(arg0, arg1, arg2, arg3);
    }

    const VisionWorkerFinalization = (typeof FinalizationRegistry === 'undefined')
        ? { register: () => {}, unregister: () => {} }
        : new FinalizationRegistry(ptr => wasm.__wbg_visionworker_free(ptr, 1));

    function addToExternrefTable0(obj) {
        const idx = wasm.__externref_table_alloc();
        wasm.__wbindgen_externrefs.set(idx, obj);
        return idx;
    }

    const CLOSURE_DTORS = (typeof FinalizationRegistry === 'undefined')
        ? { register: () => {}, unregister: () => {} }
        : new FinalizationRegistry(state => wasm.__wbindgen_destroy_closure(state.a, state.b));

    function getArrayU8FromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
    }

    let cachedDataViewMemory0 = null;
    function getDataViewMemory0() {
        if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
            cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
        }
        return cachedDataViewMemory0;
    }

    function getStringFromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
    }

    let cachedUint8ArrayMemory0 = null;
    function getUint8ArrayMemory0() {
        if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
            cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
        }
        return cachedUint8ArrayMemory0;
    }

    function handleError(f, args) {
        try {
            return f.apply(this, args);
        } catch (e) {
            const idx = addToExternrefTable0(e);
            wasm.__wbindgen_exn_store(idx);
        }
    }

    function isLikeNone(x) {
        return x === undefined || x === null;
    }

    function makeMutClosure(arg0, arg1, f) {
        const state = { a: arg0, b: arg1, cnt: 1 };
        const real = (...args) => {

            // First up with a closure we increment the internal reference
            // count. This ensures that the Rust closure environment won't
            // be deallocated while we're invoking it.
            state.cnt++;
            const a = state.a;
            state.a = 0;
            try {
                return f(a, state.b, ...args);
            } finally {
                state.a = a;
                real._wbg_cb_unref();
            }
        };
        real._wbg_cb_unref = () => {
            if (--state.cnt === 0) {
                wasm.__wbindgen_destroy_closure(state.a, state.b);
                state.a = 0;
                CLOSURE_DTORS.unregister(state);
            }
        };
        CLOSURE_DTORS.register(real, state, state);
        return real;
    }

    function passArray8ToWasm0(arg, malloc) {
        const ptr = malloc(arg.length * 1, 1) >>> 0;
        getUint8ArrayMemory0().set(arg, ptr / 1);
        WASM_VECTOR_LEN = arg.length;
        return ptr;
    }

    function passStringToWasm0(arg, malloc, realloc) {
        if (realloc === undefined) {
            const buf = cachedTextEncoder.encode(arg);
            const ptr = malloc(buf.length, 1) >>> 0;
            getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
            WASM_VECTOR_LEN = buf.length;
            return ptr;
        }

        let len = arg.length;
        let ptr = malloc(len, 1) >>> 0;

        const mem = getUint8ArrayMemory0();

        let offset = 0;

        for (; offset < len; offset++) {
            const code = arg.charCodeAt(offset);
            if (code > 0x7F) break;
            mem[ptr + offset] = code;
        }
        if (offset !== len) {
            if (offset !== 0) {
                arg = arg.slice(offset);
            }
            ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
            const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
            const ret = cachedTextEncoder.encodeInto(arg, view);

            offset += ret.written;
            ptr = realloc(ptr, len, offset, 1) >>> 0;
        }

        WASM_VECTOR_LEN = offset;
        return ptr;
    }

    function takeFromExternrefTable0(idx) {
        const value = wasm.__wbindgen_externrefs.get(idx);
        wasm.__externref_table_dealloc(idx);
        return value;
    }

    let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
    cachedTextDecoder.decode();
    function decodeText(bytes) {
        return cachedTextDecoder.decode(bytes);
    }

    const cachedTextEncoder = new TextEncoder();

    if (!('encodeInto' in cachedTextEncoder)) {
        cachedTextEncoder.encodeInto = function (arg, view) {
            const buf = cachedTextEncoder.encode(arg);
            view.set(buf);
            return {
                read: arg.length,
                written: buf.length
            };
        };
    }

    let WASM_VECTOR_LEN = 0;

    let wasmModule, wasmInstance, wasm;
    function __wbg_finalize_init(instance, module) {
        wasmInstance = instance;
        wasm = instance.exports;
        wasmModule = module;
        cachedDataViewMemory0 = null;
        cachedUint8ArrayMemory0 = null;
        wasm.__wbindgen_start();
        return wasm;
    }

    async function __wbg_load(module, imports) {
        if (typeof Response === 'function' && module instanceof Response) {
            if (!module.ok) {
                throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
            }

            if (typeof WebAssembly.instantiateStreaming === 'function') {
                try {
                    return await WebAssembly.instantiateStreaming(module, imports);
                } catch (e) {
                    const validResponse = expectedResponseType(module.type);

                    if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                        console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                    } else { throw e; }
                }
            }

            const bytes = await module.arrayBuffer();
            return await WebAssembly.instantiate(bytes, imports);
        } else {
            const instance = await WebAssembly.instantiate(module, imports);

            if (instance instanceof WebAssembly.Instance) {
                return { instance, module };
            } else {
                return instance;
            }
        }

        function expectedResponseType(type) {
            switch (type) {
                case 'basic': case 'cors': case 'default': return true;
            }
            return false;
        }
    }

    function initSync(module) {
        if (wasm !== undefined) return wasm;


        if (module !== undefined) {
            if (Object.getPrototypeOf(module) === Object.prototype) {
                ({module} = module)
            } else {
                console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
            }
        }

        const imports = __wbg_get_imports();
        if (!(module instanceof WebAssembly.Module)) {
            module = new WebAssembly.Module(module);
        }
        const instance = new WebAssembly.Instance(module, imports);
        return __wbg_finalize_init(instance, module);
    }

    let __wbg_init_promise;
    async function __wbg_init(module_or_path) {
        if (wasm !== undefined) return wasm;
        if (__wbg_init_promise === undefined) {
            __wbg_init_promise = __wbg_init_once(module_or_path);
            __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
        }
        return __wbg_init_promise;
    }

    async function __wbg_init_once(module_or_path) {

        if (module_or_path !== undefined) {
            if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
                ({module_or_path} = module_or_path)
            } else {
                console.warn('using deprecated parameters for the initialization function; pass a single object instead')
            }
        }

        if (module_or_path === undefined && script_src !== undefined) {
            module_or_path = script_src.replace(/\.js$/, "_bg.wasm");
        }
        const imports = __wbg_get_imports();

        if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
            module_or_path = fetch(module_or_path);
        }

        const { instance, module } = await __wbg_load(await module_or_path, imports);

        return __wbg_finalize_init(instance, module);
    }

    return Object.assign(__wbg_init, { initSync }, exports);
})({ __proto__: null });

// The vision worker's loop (uaekyc-sdk platform/web/js/vision-worker.js). xtask
// appends this to the vision wasm's wasm-bindgen `--target no-modules` glue, which
// declares `uaekyc_vision`: one classic script, so `new Worker(url)` starts it on
// every engine (no module workers, no importScripts). The main wasm starts it from a
// `blob:` URL of the bytes it verified (services/vision_bridge.rs). The same
// script, inserted with `<script integrity>`, is the page-thread fallback where no
// Worker can start: there it only hands the glue to the main wasm
// (`self.uaekycVisionGlue`), which instantiates and drives it itself.
//
// From the page:
//   {t: "init", module, models, filter, panicOnOpen, slowReadMs}
//        module: a compiled WebAssembly.Module (the page verified its bytes);
//        models: [[stem, ArrayBuffer]] copies of the archives so far
//   {t: "models", models}           more archives, before their pipeline's load
//   {t: "msg", data: ArrayBuffer}   one request (the main wasm's client)
// To the page:
//   {t: "up"}                       the wasm instantiated
//   {t: "ready", line}              the engine is open and warmed up
//   {t: "answer", data}             one per "msg"
//   {t: "failed", error}            it can't run (before "up")
//   {t: "trap", cause, panic}       the instance died; nothing more comes from it.
//                                   `panic`: the wasm's panic text, when it panicked
//
// Everything runs in arrival order, one message at a time.

"use strict";

let uaekycVisionPanic = null;
let uaekycVisionDie = null;

// The wasm's panic hook calls this (a global of the scope) just before the
// instance aborts: the text rides on the "trap" message (the trap itself says only
// "unreachable"). A trap inside one of the wasm's futures leaves its promise
// unsettled; in a worker the error event follows, so the death is also scheduled
// from here. On the page the main wasm's sink hears it instead.
// eslint-disable-next-line no-unused-vars
function uaekycVisionPanicked(text) {
  if (uaekycVisionPanic === null) uaekycVisionPanic = String(text).slice(0, 2000);
  if (typeof self.uaekycVisionOnPanic === "function") self.uaekycVisionOnPanic(uaekycVisionPanic);
  const die = uaekycVisionDie;
  if (die) setTimeout(() => die(new Error("the vision wasm panicked")), 0);
}

// One vision instance answering `receive`d messages through `post(message, transfer)`.
function uaekycVisionHost(post) {
  let worker = null;
  let up = false;
  let dead = false;
  let busy = false;
  const queue = [];

  const cause = (error) => {
    const name = (error && error.name) || "Error";
    const message = String((error && error.message) || error).slice(0, 200);
    return `${name}: ${message}`;
  };
  const die = (error) => {
    if (dead) return;
    dead = true;
    worker = null;
    post({t: "trap", cause: cause(error), panic: uaekycVisionPanic});
  };
  uaekycVisionDie = die;

  const add = (models) => {
    for (const [stem, bytes] of models || []) worker.add_model(stem, new Uint8Array(bytes));
  };

  async function run(m) {
    if (m.t === "init") {
      try {
        // eslint-disable-next-line no-undef
        const glue = uaekyc_vision;
        await glue({module_or_path: m.module});
        worker = new glue.VisionWorker(m.filter || "");
        // Dev builds' trap tests: a real panic inside `start`.
        if (m.panicOnOpen && worker.panic_on_open) worker.panic_on_open();
        // Dev builds: reads with text take this much longer (the OCR budget).
        if (m.slowReadMs > 0 && worker.slow_reads) worker.slow_reads(m.slowReadMs);
        up = true;
        post({t: "up"});
        add(m.models);
        const line = await worker.start();
        await worker.warm_up();
        post({t: "ready", line});
      } catch (error) {
        // After "up" the page counts on us: a failure now is a death.
        if (up) return die(error);
        dead = true;
        post({t: "failed", error: cause(error)});
      }
    } else if (m.t === "models") {
      if (worker) add(m.models);
    } else if (m.t === "msg") {
      if (!worker) throw new Error("a message before the engine");
      const answer = await worker.handle(new Uint8Array(m.data));
      post({t: "answer", data: answer.buffer}, [answer.buffer]);
    }
  }

  function pump() {
    if (busy || dead || queue.length === 0) return;
    busy = true;
    // A trap (wasm abort) or any other failure leaves the instance unusable.
    run(queue.shift()).then(
      () => {
        busy = false;
        pump();
      },
      (error) => die(error),
    );
  }

  return {
    receive(m) {
      if (dead || !m) return;
      queue.push(m);
      pump();
    },
  };
}

if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope) {
  const host = uaekycVisionHost((m, transfer) => self.postMessage(m, transfer || []));
  self.addEventListener("message", (e) => host.receive(e.data));
  // A trap inside one of the wasm's futures is thrown from the microtask that polled
  // it. Handled: the page hears it once, as "trap" with the panic's text.
  self.addEventListener("error", (e) => {
    e.preventDefault();
    if (uaekycVisionDie) uaekycVisionDie(e.error || e.message);
  });
  self.addEventListener("unhandledrejection", (e) => {
    e.preventDefault();
    if (uaekycVisionDie) uaekycVisionDie(e.reason);
  });
} else {
  // eslint-disable-next-line no-undef
  self.uaekycVisionGlue = uaekyc_vision;
}
