/**
 * CP2026（新版 CP 活动）接口封装
 * 活动 key: cp2026
 * 鉴权: uid + ticket，不需要 language / os / appVersion / 签名
 * POST 接口使用表单参数（application/x-www-form-urlencoded）
 */
import { get, postForm } from "@/utils/http.js";

/** 公共参数：注入 uid + ticket */
const withAuth = (store, params = {}) => ({
  uid: store.uid,
  ticket: store.ticket,
  ...params,
});

/**
 * 本活动专用请求配置
 * 全局默认 timeout 5s，测试服并发请求时容易超时被 abort（ECONNABORTED / Request aborted）
 */
const CFG = { timeout: 15000 };

/**
 * 4.1 活动首页（POST）
 * @param {object} store pinia store
 * @param {object} opts { cpUid?: number } 指定 CP，传入后保存为当前选择
 * @returns {Promise} WebServiceMessage<ActivityCp2026ActivityVO>
 */
export const page = (store, opts = {}) =>
  postForm("/h5doings/activity/cp2026/page", withAuth(store, opts), CFG);

/**
 * 4.2 选择 CP（POST）
 * @param {number} uid 发起方（cpList 中本行的 uid）
 * @param {number} cpUid 要选择的 CP uid（cpList 中本行的 cpUid）
 * @returns {Promise} WebServiceMessage<ActivityCp2026CpVO>
 */
export const select = (store, uid, cpUid) =>
  postForm(
    "/h5doings/activity/cp2026/select",
    withAuth(store, { uid, cpUid }),
    CFG,
  );

/**
 * 4.3 情侣签到（POST）
 * @param {number} uid 签到发起方（cpList 中本行的 uid）
 * @param {number} cpUid 当前 CP 的 uid（cpList 中本行的 cpUid）
 * @returns {Promise} WebServiceMessage<ActivityCp2026SignVO>
 */
export const sign = (store, uid, cpUid) =>
  postForm("/h5doings/activity/cp2026/sign", withAuth(store, { uid, cpUid }), CFG);

/**
 * 4.4 领取爱心值礼包（POST）
 * @param {number} lv 礼包档位阈值（服务端自行使用当前选择的 CP，不传 cpUid）
 * @returns {Promise} WebServiceMessage<List<PrizeVO>>
 */
export const claim = (store, lv) =>
  postForm("/h5doings/activity/cp2026/claim", withAuth(store, { lv }), CFG);

/**
 * 4.5 前三周期 Top3（GET）
 * @param {number} type 1 周榜，2 月榜
 * @returns {Promise} WebServiceMessage<List<ActivityCp2026HistoryVO>>
 */
export const history = (store, type) =>
  get("/h5doings/activity/cp2026/history", withAuth(store, { type }), CFG);

/**
 * 4.6 当前周期完整榜单（GET）
 * @param {number} type 1 周榜，2 月榜
 * @param {object} opts { size?: number, sub?: boolean, str?: string }
 * @returns {Promise} WebServiceMessage<CpLeaderboard>
 */
export const rank = (store, type, opts = {}) =>
  get(
    "/h5doings/activity/cp2026/rank",
    withAuth(store, {
      type,
      size: opts.size ?? 29,
      sub: opts.sub ?? false,
      ...(opts.str ? { str: opts.str } : {}),
    }),
    CFG,
  );

/**
 * 4.7 查询奖励配置（GET，V2 接口 /rankRewardsV2）
 * @param {number} groupType 1 爱心值礼包，2 情侣签到奖励，3 周榜奖励，4 月榜奖励
 * @returns {Promise} WebServiceMessage<Map<Integer, List<RankReward>>>
 */
export const rankRewardsV2 = (store, groupType) =>
  get("/h5doings/activity/cp2026/rankRewardsV2", withAuth(store, { groupType }), CFG);

/**
 * 4.8 兼容列表接口（POST，等价于 /page 不传 cpUid）
 * @deprecated 新前端建议直接使用 page
 */
export const list = (store) =>
  postForm("/h5doings/activity/cp2026/list", withAuth(store), CFG);

/**
 * 4.9 本周各礼包档位最先达成的 CP（GET）
 * 按礼包档位分组，每组 30 对 CP，按 finishTime 升序，index 从 1 开始
 * @returns {Promise} WebServiceMessage<List<ActivityCp2026GiftFirstVO>>
 */
export const giftFirst = (store) =>
  get("/h5doings/activity/cp2026/giftFirst", withAuth(store), CFG);
