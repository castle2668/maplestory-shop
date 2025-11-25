(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/components/ThemeRegistry.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ThemeRegistry
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$mui$2f$material$2f$esm$2f$CssBaseline$2f$CssBaseline$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@mui/material/esm/CssBaseline/CssBaseline.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$mui$2f$material$2f$esm$2f$styles$2f$ThemeProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ThemeProvider$3e$__ = __turbopack_context__.i("[project]/node_modules/@mui/material/esm/styles/ThemeProvider.js [app-client] (ecmascript) <export default as ThemeProvider>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$mui$2f$material$2f$esm$2f$styles$2f$createTheme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__createTheme$3e$__ = __turbopack_context__.i("[project]/node_modules/@mui/material/esm/styles/createTheme.js [app-client] (ecmascript) <export default as createTheme>");
'use client';
;
;
;
;
const theme = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$mui$2f$material$2f$esm$2f$styles$2f$createTheme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__createTheme$3e$__["createTheme"])({
    palette: {
        primary: {
            main: '#c1170c'
        },
        secondary: {
            main: '#6c757d'
        }
    },
    typography: {
        fontFamily: 'inherit'
    }
});
function ThemeRegistry({ children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$mui$2f$material$2f$esm$2f$styles$2f$ThemeProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ThemeProvider$3e$__["ThemeProvider"], {
        theme: theme,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$mui$2f$material$2f$esm$2f$CssBaseline$2f$CssBaseline$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/src/components/ThemeRegistry.tsx",
                lineNumber: 29,
                columnNumber: 7
            }, this),
            children
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/ThemeRegistry.tsx",
        lineNumber: 28,
        columnNumber: 5
    }, this);
}
_c = ThemeRegistry;
var _c;
__turbopack_context__.k.register(_c, "ThemeRegistry");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/api.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "apiAddCart",
    ()=>apiAddCart,
    "apiAddCoupon",
    ()=>apiAddCoupon,
    "apiAdminAddCoupon",
    ()=>apiAdminAddCoupon,
    "apiAdminAddProduct",
    ()=>apiAdminAddProduct,
    "apiAdminDeleteCoupon",
    ()=>apiAdminDeleteCoupon,
    "apiAdminDeleteProduct",
    ()=>apiAdminDeleteProduct,
    "apiAdminGetCoupon",
    ()=>apiAdminGetCoupon,
    "apiAdminGetOrder",
    ()=>apiAdminGetOrder,
    "apiAdminGetProducts",
    ()=>apiAdminGetProducts,
    "apiAdminUpdateCoupon",
    ()=>apiAdminUpdateCoupon,
    "apiAdminUpdateProduct",
    ()=>apiAdminUpdateProduct,
    "apiAdminUploadFile",
    ()=>apiAdminUploadFile,
    "apiCreateOrder",
    ()=>apiCreateOrder,
    "apiGetAllProducts",
    ()=>apiGetAllProducts,
    "apiGetCart",
    ()=>apiGetCart,
    "apiGetOrder",
    ()=>apiGetOrder,
    "apiGetPageProducts",
    ()=>apiGetPageProducts,
    "apiGetProductDetail",
    ()=>apiGetProductDetail,
    "apiLogout",
    ()=>apiLogout,
    "apiPayOrder",
    ()=>apiPayOrder,
    "apiRemoveCart",
    ()=>apiRemoveCart,
    "apiSignin",
    ()=>apiSignin,
    "apiUserCheck",
    ()=>apiUserCheck
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/axios/lib/axios.js [app-client] (ecmascript)");
;
const { NEXT_PUBLIC_APIPATH, NEXT_PUBLIC_CUSTOMPATH } = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env;
// 從 cookie 讀取 token
const getCookie = (name)=>{
    if (typeof document === 'undefined') return '';
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || '';
    return '';
};
const myCookie = getCookie('hexToken');
__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].defaults.headers.common.Authorization = myCookie;
const shopRequest = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].create({
    baseURL: `${NEXT_PUBLIC_APIPATH}/api/${NEXT_PUBLIC_CUSTOMPATH}`,
    headers: {
        'Content-Type': 'application/json'
    },
    withCredentials: true
});
const userRequest = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].create({
    baseURL: `${NEXT_PUBLIC_APIPATH}`,
    headers: {
        'Content-Type': 'application/json'
    },
    withCredentials: true
});
const uploadFileRequest = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].create({
    baseURL: `${NEXT_PUBLIC_APIPATH}/api/${NEXT_PUBLIC_CUSTOMPATH}`,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    withCredentials: true
});
const apiSignin = (json)=>userRequest.post('/admin/signin', json);
const apiLogout = ()=>userRequest.post('/logout');
const apiUserCheck = ()=>userRequest.post('/api/user/check');
const apiGetCart = ()=>shopRequest.get('/cart');
const apiRemoveCart = (id)=>shopRequest.delete(`/cart/${id}`);
const apiAddCart = (json)=>shopRequest.post('/cart', json);
const apiAddCoupon = (json)=>shopRequest.post('/coupon', json);
const apiGetAllProducts = ()=>shopRequest.get('/products/all');
const apiGetPageProducts = (page)=>shopRequest.get(`/products?page=${page}`);
const apiGetProductDetail = (id)=>shopRequest.get(`/product/${id}`);
const apiCreateOrder = (json)=>shopRequest.post('/order', json);
const apiGetOrder = (id)=>shopRequest.get(`/order/${id}`);
const apiPayOrder = (id)=>shopRequest.post(`/pay/${id}`);
const apiAdminGetProducts = (page)=>shopRequest.get(`/admin/products?page=${page}`);
const apiAdminAddProduct = (json)=>shopRequest.post('/admin/product', json);
const apiAdminUpdateProduct = (id, json)=>shopRequest.put(`/admin/product/${id}`, json);
const apiAdminDeleteProduct = (id)=>shopRequest.delete(`/admin/product/${id}`);
const apiAdminGetCoupon = (page)=>shopRequest.get(`/admin/coupons?page=${page}`);
const apiAdminAddCoupon = (json)=>shopRequest.post('/admin/coupon', json);
const apiAdminUpdateCoupon = (id, json)=>shopRequest.put(`/admin/coupon/${id}`, json);
const apiAdminDeleteCoupon = (id)=>shopRequest.delete(`/admin/coupon/${id}`);
const apiAdminGetOrder = (page)=>shopRequest.get(`/admin/orders?page=${page}`);
const apiAdminUploadFile = (formData)=>uploadFileRequest.post('/admin/upload', formData);
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/contexts/GlobalContext.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GlobalProvider",
    ()=>GlobalProvider,
    "useGlobal",
    ()=>useGlobal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/api.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
const initialState = {
    isLoading: false,
    cart: {
        carts: [],
        total: 0,
        final_total: 0
    },
    messages: []
};
function globalReducer(state, action) {
    switch(action.type){
        case 'SET_LOADING':
            return {
                ...state,
                isLoading: action.payload
            };
        case 'SET_CART':
            return {
                ...state,
                cart: action.payload
            };
        case 'ADD_MESSAGE':
            return {
                ...state,
                messages: [
                    ...state.messages,
                    action.payload
                ]
            };
        case 'REMOVE_MESSAGE':
            return {
                ...state,
                messages: state.messages.filter((msg)=>msg.timestamp !== action.payload)
            };
        case 'REMOVE_MESSAGE_WITH_TIMING':
            return {
                ...state,
                messages: state.messages.filter((msg)=>msg.timestamp !== action.payload)
            };
        default:
            return state;
    }
}
const GlobalContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(undefined);
function GlobalProvider({ children }) {
    _s();
    const [state, dispatch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducer"])(globalReducer, initialState);
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const updateLoading = (status)=>{
        dispatch({
            type: 'SET_LOADING',
            payload: status
        });
    };
    const getCart = async ()=>{
        try {
            updateLoading(true);
            const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiGetCart"])();
            dispatch({
                type: 'SET_CART',
                payload: response.data.data
            });
        } catch (error) {
            console.error('Failed to get cart:', error);
        } finally{
            updateLoading(false);
        }
    };
    const removeCart = async (id)=>{
        try {
            updateLoading(true);
            const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiRemoveCart"])(id);
            if (response.data.success) {
                updateMessage('產品刪除成功', 'success');
                await getCart();
            } else {
                updateMessage('Oops！出現錯誤了！', 'danger');
            }
        } catch (error) {
            updateMessage('Oops！出現錯誤了！', 'danger');
        } finally{
            updateLoading(false);
        }
    };
    const addToCart = async (id, qty)=>{
        try {
            updateLoading(true);
            const cart = {
                data: {
                    product_id: id,
                    qty
                }
            };
            const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiAddCart"])(cart);
            if (response.data.message === '已加入購物車') {
                updateMessage('產品加入購物車成功', 'success');
                await getCart();
            } else {
                updateMessage('Oops！出現錯誤了！', 'danger');
            }
        } catch (error) {
            updateMessage('Oops！出現錯誤了！', 'danger');
        } finally{
            updateLoading(false);
        }
    };
    const buyNow = async (id, qty)=>{
        try {
            updateLoading(true);
            const cart = {
                data: {
                    product_id: id,
                    qty
                }
            };
            const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiAddCart"])(cart);
            if (response.data.message === '已加入購物車') {
                updateMessage('產品加入購物車成功', 'success');
                await getCart();
                router.push('/customerOrder');
            } else {
                updateMessage('Oops！出現錯誤了！', 'danger');
            }
        } catch (error) {
            updateMessage('Oops！出現錯誤了！', 'danger');
        } finally{
            updateLoading(false);
        }
    };
    const updateQty = async (cid, pid, newQty)=>{
        if (newQty <= 0 || newQty > 10) {
            return;
        }
        try {
            updateLoading(true);
            const cart = {
                data: {
                    product_id: pid,
                    qty: newQty
                }
            };
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiAddCart"])(cart);
            const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiRemoveCart"])(cid);
            if (response.data.success) {
                updateMessage('產品數量已更新', 'success');
                await getCart();
            } else {
                updateMessage('Oops！出現錯誤了！', 'danger');
            }
        } catch (error) {
            updateMessage('Oops！出現錯誤了！', 'danger');
        } finally{
            updateLoading(false);
        }
    };
    const updateQtyBySelect = async (cid, pid, newQty)=>{
        if (newQty <= 0 || newQty > 10) {
            return;
        }
        try {
            updateLoading(true);
            const cart = {
                data: {
                    product_id: pid,
                    qty: newQty
                }
            };
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiAddCart"])(cart);
            const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiRemoveCart"])(cid);
            if (response.data.success) {
                updateMessage('產品數量已更新', 'success');
                await getCart();
            } else {
                updateMessage('Oops！出現錯誤了！', 'danger');
            }
        } catch (error) {
            updateMessage('Oops！出現錯誤了！', 'danger');
        } finally{
            updateLoading(false);
        }
    };
    const addCouponCode = async (couponCode)=>{
        try {
            updateLoading(true);
            const coupon = {
                data: {
                    code: couponCode
                }
            };
            const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiAddCoupon"])(coupon);
            if (response.data.success) {
                updateMessage('優惠碼套用成功', 'success');
                await getCart();
            } else if (response.data.message === '找不到優惠券!') {
                updateMessage('沒有這張優惠卷', 'danger');
            } else if (response.data.message === '優惠券無法無法使用或已過期') {
                updateMessage('優惠券無法無法使用或已過期', 'danger');
            }
        } catch (error) {
            updateMessage('Oops！出現錯誤了！', 'danger');
        } finally{
            updateLoading(false);
        }
    };
    const updateMessage = (message, status)=>{
        const timestamp = Math.floor(new Date().getTime() / 1000);
        dispatch({
            type: 'ADD_MESSAGE',
            payload: {
                message,
                status,
                timestamp
            }
        });
        setTimeout(()=>{
            dispatch({
                type: 'REMOVE_MESSAGE_WITH_TIMING',
                payload: timestamp
            });
        }, 5000);
    };
    const removeMessage = (timestamp)=>{
        dispatch({
            type: 'REMOVE_MESSAGE',
            payload: timestamp
        });
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "GlobalProvider.useEffect": ()=>{
            getCart();
        }
    }["GlobalProvider.useEffect"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(GlobalContext.Provider, {
        value: {
            state,
            updateLoading,
            getCart,
            removeCart,
            addToCart,
            buyNow,
            updateQty,
            updateQtyBySelect,
            addCouponCode,
            updateMessage,
            removeMessage
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/src/contexts/GlobalContext.tsx",
        lineNumber: 295,
        columnNumber: 5
    }, this);
}
_s(GlobalProvider, "qy4nfze8xCSGEzS5yR6wNe7BdLk=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = GlobalProvider;
function useGlobal() {
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(GlobalContext);
    if (context === undefined) {
        throw new Error('useGlobal must be used within a GlobalProvider');
    }
    return context;
}
_s1(useGlobal, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "GlobalProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/contexts/ProductsContext.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ProductsProvider",
    ()=>ProductsProvider,
    "useProducts",
    ()=>useProducts
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$GlobalContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/contexts/GlobalContext.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
const initialState = {
    products: [],
    pagination: null,
    allProducts: []
};
function productsReducer(state, action) {
    switch(action.type){
        case 'SET_PRODUCTS':
            return {
                ...state,
                products: action.payload
            };
        case 'SET_ALL_PRODUCTS':
            return {
                ...state,
                allProducts: action.payload.products,
                pagination: action.payload.pagination
            };
        default:
            return state;
    }
}
const ProductsContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(undefined);
function ProductsProvider({ children }) {
    _s();
    const [state, dispatch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducer"])(productsReducer, initialState);
    const { updateLoading } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$GlobalContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useGlobal"])();
    const getProducts = async ()=>{
        try {
            updateLoading(true);
            const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiGetAllProducts"])();
            dispatch({
                type: 'SET_PRODUCTS',
                payload: response.data.products
            });
        } catch (error) {
            console.error('Failed to get products:', error);
        } finally{
            updateLoading(false);
        }
    };
    const getAllProducts = async (page = 1)=>{
        try {
            updateLoading(true);
            const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiGetPageProducts"])(page);
            dispatch({
                type: 'SET_ALL_PRODUCTS',
                payload: {
                    products: response.data.products,
                    pagination: response.data.pagination
                }
            });
        } catch (error) {
            console.error('Failed to get all products:', error);
        } finally{
            updateLoading(false);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ProductsContext.Provider, {
        value: {
            state,
            getProducts,
            getAllProducts
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/src/contexts/ProductsContext.tsx",
        lineNumber: 111,
        columnNumber: 5
    }, this);
}
_s(ProductsProvider, "LMkGEUGsuh2UZcE0pPY5V3aXl1E=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$GlobalContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useGlobal"]
    ];
});
_c = ProductsProvider;
function useProducts() {
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(ProductsContext);
    if (context === undefined) {
        throw new Error('useProducts must be used within a ProductsProvider');
    }
    return context;
}
_s1(useProducts, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "ProductsProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_128c0217._.js.map