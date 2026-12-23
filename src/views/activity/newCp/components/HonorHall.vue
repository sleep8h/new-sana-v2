<!-- 荣耀殿堂弹窗（按设计稿：标题牌匾 + 周/月切换 + 周期 Top3 卡片列表） -->
<template>
  <div class="honor-mask" @click.self="$emit('close')">
    <div class="honor-panel">
      <!-- 标题牌匾：honorHallTitle 切图 -->
      <div class="panel-title">{{ t("cp.honorHall") }}</div>

      <!-- 周/月切换：honorHallTabShow / honorHallTabHide 切图 -->
      <div class="tab-switch">
        <div
          :class="['tab-item', { 'is-active': curType === 'week' }]"
          @click="curType = 'week'"
        >
          {{ t("cp.weekRank") }}
        </div>
        <div
          :class="['tab-item', { 'is-active': curType === 'month' }]"
          @click="curType = 'month'"
        >
          {{ t("cp.monthRank") }}
        </div>
      </div>

      <!-- 周期列表：每个周期一张 Top3 卡片 -->
      <div class="period-list">
        <!-- 骨架屏：数据未返回前按卡片布局占位 -->
        <template v-if="loading">
          <div class="period-skeleton" v-for="n in 2" :key="'sk' + n">
            <div class="sk-block sk-date"></div>
            <div class="sk-card">
              <div class="sk-block sk-top-avatars"></div>
              <div class="sk-block sk-top-name"></div>
              <div class="sk-block sk-top-love"></div>
              <div class="sk-block sk-sub-avatars sk-left"></div>
              <div class="sk-block sk-sub-name sk-left"></div>
              <div class="sk-block sk-sub-avatars sk-right"></div>
              <div class="sk-block sk-sub-name sk-right"></div>
            </div>
          </div>
        </template>

        <template v-else>
          <div
            class="period-item"
            v-for="(period, index) in periodList"
            :key="index"
          >
            <!-- 周期日期：honorHallItemTitle 切图 -->
            <div class="period-date">{{ period.date }}</div>

            <div class="period-card">
              <!-- TOP1：大号双头像 + 心形光晕 -->
              <div class="rank rank-1" v-if="period.top1">
                <div class="rank-label"></div>
                <div class="rank-body">
                  <div class="avatar">
                    <img :src="period.top1.avatar" alt="" />
                    <div class="name">{{ period.top1.nick }}</div>
                  </div>
                  <div class="re-avatar">
                    <img :src="period.top1.reAvatar" alt="" />
                    <div class="name">{{ period.top1.reNick }}</div>
                  </div>
                </div>
                <div class="love">
                  <i class="love-icon"></i>
                  <span>{{ formatNum(period.top1.loveNum) }}</span>
                </div>
              </div>

              <!-- TOP2：左下 -->
              <div class="rank-2" v-if="period.top2">
                <div class="rank-label"></div>
                <div class="rank-body">
                  <div class="avatar">
                    <img :src="period.top2.avatar" alt="" />
                    <div class="name">{{ period.top2.nick }}</div>
                  </div>
                  <div class="avatar">
                    <img :src="period.top2.reAvatar" alt="" />
                    <div class="name">{{ period.top2.reNick }}</div>
                  </div>
                </div>
                <div class="love">
                  <i class="love-icon"></i>
                  <span>{{ formatNum(period.top2.loveNum) }}</span>
                </div>
              </div>

              <!-- TOP3：右下 -->
              <div class="rank-3" v-if="period.top3">
                <div class="rank-label"></div>
                <div class="rank-body">
                  <div class="avatar">
                    <img :src="period.top3.avatar" alt="" />
                    <div class="name">{{ period.top3.nick }}</div>
                  </div>
                  <div class="avatar">
                    <img :src="period.top3.reAvatar" alt="" />
                    <div class="name">{{ period.top3.reNick }}</div>
                  </div>
                </div>
                <div class="love">
                  <i class="love-icon"></i>
                  <span>{{ formatNum(period.top3.loveNum) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="list-empty" v-if="!periodList.length">
            {{ t("common.noData") }}
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import * as api from "../api.js";
import { formatNum } from "../utils.js";

const props = defineProps({
  type: { type: String, default: "week" }, // week | month
});
defineEmits(["close"]);

const { t } = useI18n();
const store = useMainStore();

const curType = ref(props.type);
const periodList = ref([]);
// 首屏加载状态（用于骨架屏）
const loading = ref(true);

// 把单个 top3 条目（ActivityCpLeaderboardVO）映射为模板字段
const mapTop = (item) => ({
  ...item,
  loveNum: item.integral ?? 0,
});

// 假数据开关：true 时用本地 mock 预览 UI，联调时改为 false
const USE_MOCK = false;

// 生成假头像（本地 SVG：渐变色块 + 首字母，避免依赖外网图片）
const mockAvatar = (from, to, letter) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><text x="60" y="62" font-family="Arial" font-size="52" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="middle">${letter}</text></svg>`,
  )}`;

const MOCK_PALETTE = [
  ["#ff9ecd", "#ff4f9a"],
  ["#b993ff", "#6a4ce0"],
  ["#ffd36e", "#ff9a3d"],
  ["#7fd8ff", "#2f8ee6"],
  ["#8ff0c4", "#1fae7a"],
  ["#ffb3a7", "#ef5b6b"],
];

// 假数据：按 ActivityCp2026HistoryVO 结构造 3 个周期，每周期 Top3
const mockHistory = (type) => {
  const periods =
    type === 2
      ? [
          [
            "2026.11",
            [
              ["Aurora", "Kai", 386000],
              ["Luna", "Leo", 268000],
              ["Mia", "Noah", 195000],
            ],
          ],
          [
            "2026.10",
            [
              ["Ivy", "Ezra", 352000],
              ["Zoe", "Liam", 240000],
              ["Ava", "Owen", 176000],
            ],
          ],
          [
            "2026.09",
            [
              ["Nora", "Finn", 318000],
              ["Emma", "Jack", 214000],
              ["Sara", "Milo", 158000],
            ],
          ],
        ]
      : [
          [
            "2026.11.23-11.29",
            [
              ["Aurora", "Kai", 128000],
              ["Luna", "Leo", 96500],
              ["Mia", "Noah", 84200],
            ],
          ],
          [
            "2026.11.16-11.22",
            [
              ["Ivy", "Ezra", 121500],
              ["Zoe", "Liam", 90800],
              ["Ava", "Owen", 79500],
            ],
          ],
          [
            "2026.11.09-11.15",
            [
              ["Nora", "Finn", 113200],
              ["Emma", "Jack", 87900],
              ["Sara", "Milo", 76100],
            ],
          ],
        ];

  return periods.map(([period, rows], pIndex) => ({
    type,
    period,
    top3: rows.map(([nick, reNick, integral], i) => {
      const c1 = MOCK_PALETTE[(pIndex * 3 + i) % MOCK_PALETTE.length];
      const c2 = MOCK_PALETTE[(pIndex * 3 + i + 3) % MOCK_PALETTE.length];
      const uid = pIndex * 10 + i + 1;
      return {
        uid,
        nick,
        avatar: mockAvatar(c1[0], c1[1], nick.slice(0, 1)),
        reUid: -uid,
        reNick,
        reAvatar: mockAvatar(c2[0], c2[1], reNick.slice(0, 1)),
        integral,
        index: i + 1,
      };
    }),
  }));
};

// 周榜 period 只返回起始日（如 2026-12-14），展示成「起始 ~ 起始+6天」
const formatPeriod = (period, type) => {
  if (type !== 1) return period;
  const sep = (String(period || "").match(/[-/.]/) || [])[0];
  const parts = String(period || "").split(/[-/.]/);
  if (!sep || parts.length !== 3) return period;
  const [y, m, d] = parts.map(Number);
  const end = new Date(y, m - 1, d + 6);
  const pad = (n) => String(n).padStart(2, "0");
  return `${period} ~ ${end.getFullYear()}${sep}${pad(
    end.getMonth() + 1,
  )}${sep}${pad(end.getDate())}`;
};

// 拍平成模板需要的 { date, top1, top2, top3 }
const applyList = (list, type) => {
  periodList.value = (list || []).map((period) => {
    const top3 = (period.top3 || []).map(mapTop);
    return {
      date: formatPeriod(period.period, type),
      top1: top3[0],
      top2: top3[1],
      top3: top3[2],
    };
  });
};

// GET /history：type=1 周榜 / type=2 月榜，返回前 3 个周期的 Top3
const fetchData = async () => {
  const type = curType.value === "month" ? 2 : 1;
  loading.value = true;

  if (USE_MOCK) {
    applyList(mockHistory(type), type);
    loading.value = false;
    return;
  }

  try {
    const res = await api.history(store, type);
    if (res?.code === 200) {
      // res.data: ActivityCp2026HistoryVO[] { type, period, top3[] }
      applyList(res.data || [], type);
    } else {
      console.error("history error:", res?.message);
    }
  } catch (e) {
    console.error("honor error", e);
  } finally {
    loading.value = false;
  }
};

watch(curType, fetchData);
onMounted(fetchData);
</script>

<style lang="scss" scoped>
.honor-mask {
  position: fixed;
  z-index: 1000;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;

  .honor-panel {
    position: relative;
    width: 356px;
    height: 665px;
    display: flex;
    flex-direction: column;
    background: url("@/assets/activity/newCp/honorHallBg.png") center center
      no-repeat;
    background-size: 100% 100%;

    /* 标题牌匾：honorHallTitle 切图 */
    .panel-title {
      flex: none;
      width: 162px;
      height: 55px;
      line-height: 20px;
      margin: 50px auto 0;
      background: url("@/assets/activity/newCp/honorHallTitle.png") center
        center no-repeat;
      background-size: 100% 100%;
      font-family: Inter, sans-serif;
      font-size: 18px;
      font-weight: bold;
      text-align: center;
      color: #cd0053;
      display: flex;
      justify-content: center;
      align-items: center;
      padding-top: 5px;
      box-sizing: border-box;
      padding-inline-end: 8px;
    }

    /* 周/月切换 */
    .tab-switch {
      width: 242px;
      height: 33px;
      display: flex;
      justify-content: center;
      align-items: center;
      margin: 9px auto 0;

      .tab-item {
        width: 122px;
        height: 30px;
        line-height: 30px;
        text-align: center;
        background: url("@/assets/activity/newCp/honorHallTabHide.png") center
          center no-repeat;
        background-size: 100% 100%;
        font-family: Inter, sans-serif;
        font-size: 12px;
        font-weight: bold;
        color: #ba004b;
        cursor: pointer;
        > span {
          background: linear-gradient(90deg, #540022 0%, #ba004b 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        &.is-active {
          background-image: url("@/assets/activity/newCp/honorHallTabShow.png");
        }
      }
    }

    /* 周期列表 */
    .period-list {
      width: 267px;
      height: 400px;
      margin: 16px auto 0;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;

      .period-item {
        margin-bottom: 25px;
        width: 267px;
        height: 289px;
        position: relative;
        &:last-child {
          margin-bottom: 0;
        }
        /* 周期日期：honorHallItemTitle 切图 */
        .period-date {
          width: 192px;
          height: 27px;
          line-height: 27px;
          position: absolute;
          z-index: 2;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          text-align: center;
          background: url("@/assets/activity/newCp/honorHallItemTitle.png")
            center center no-repeat;
          background-size: 100% 100%;
          font-family: Inter, sans-serif;
          font-size: 12px;
          font-weight: bold;
          color: #93003b;
        }

        /* 卡片：honorHallItemBg 切图 */
        .period-card {
          position: absolute;
          top: 13px;
          left: 0;
          right: 0;
          width: 267px;
          height: 276px;
          background: url("@/assets/activity/newCp/honorHallItemBg.png") center
            center no-repeat;
          background-size: 100% 100%;
        }
      }

      /* 骨架屏：与周期卡片布局一致（日期条 + TOP1 + TOP2/TOP3） */
      .period-skeleton {
        width: 267px;
        height: 289px;
        margin-bottom: 25px;
        position: relative;

        .sk-block {
          position: absolute;
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0.4) 25%,
            rgba(255, 255, 255, 0.8) 37%,
            rgba(255, 255, 255, 0.4) 63%
          );
          background-size: 400% 100%;
          animation: skShimmer 1.4s ease infinite;
        }

        .sk-date {
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 192px;
          height: 27px;
          border-radius: 14px;
          background: linear-gradient(90deg, #f6dfe9 25%, #fdf1f6 37%, #f6dfe9 63%);
          background-size: 400% 100%;
          animation: skShimmer 1.4s ease infinite;
        }

        .sk-card {
          position: absolute;
          top: 13px;
          left: 0;
          width: 267px;
          height: 276px;
          background: url("@/assets/activity/newCp/honorHallItemBg.png") center
            center no-repeat;
          background-size: 100% 100%;
        }

        .sk-top-avatars {
          top: 34px;
          left: 50%;
          transform: translateX(-50%);
          width: 104px;
          height: 56px;
          border-radius: 28px;
        }

        .sk-top-name {
          top: 96px;
          left: 50%;
          transform: translateX(-50%);
          width: 84px;
          height: 12px;
          border-radius: 6px;
        }

        .sk-top-love {
          top: 116px;
          left: 50%;
          transform: translateX(-50%);
          width: 50px;
          height: 14px;
          border-radius: 7px;
        }

        .sk-sub-avatars {
          top: 170px;
          width: 96px;
          height: 60px;
          border-radius: 30px;
        }

        .sk-sub-name {
          top: 238px;
          width: 70px;
          height: 10px;
          border-radius: 5px;
        }

        .sk-left {
          left: 8px;
        }

        .sk-right {
          right: 8px;
        }
      }

      .list-empty {
        padding: 60px 0;
        text-align: center;
        font-size: 13px;
        color: #b2688d;
      }
    }

    /* TOP1：大号 */
    .rank-1 {
      position: absolute;
      width: 191px;
      height: 167px;
      top: 11px;
      left: 50%;
      transform: translateX(-50%);
      background: url("@/assets/activity/newCp/honorTopBg.png") center center
        no-repeat;
      background-size: 100% 100%;
      .rank-label {
        position: absolute;
        top: 12px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 2;
        width: 68px;
        height: 22px;
        background: url("@/assets/activity/newCp/honoTop1.png") center center
          no-repeat;
        background-size: 100% 100%;
      }

      .rank-body {
        position: absolute;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 104px;
        height: 56px;
        top: 34px;
        left: 50%;
        transform: translateX(-50%);

        .avatar,
        .re-avatar {
          position: relative;
          z-index: 1;
          width: 56px;
          height: 56px;
          box-sizing: border-box;
          border-radius: 50%;
          background: url("@/assets/activity/newCp/honorTopUserBg.png") center
            center no-repeat;
          background-size: 100% 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          img {
            width: 52px;
            height: 52px;
            object-fit: cover;
            display: block;
            border-radius: 50%;
          }
          > .name {
            position: absolute;
            width: 39px;
            height: 12px;
            top: 56px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 3;
            font-size: 10px;
            font-weight: bold;
            line-height: 12px;
            text-align: center;
            color: #93003b;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
        .re-avatar {
          position: relative;
          z-index: 2;
          margin-inline-start: -8px;
        }
      }

      /* 爱心值胶囊 */
      .love {
        position: absolute;
        top: 105px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 1px;
        height: 14px;
        line-height: 14px;
        width: 50px;
        color: #ee2ecb;
        font-family: Inter, sans-serif;
        font-size: 10px;
        font-weight: bold;
        background: url("@/assets/activity/newCp/honorTopNumber.png") center
          center no-repeat;
        background-size: 100% 100%;
        .love-icon {
          width: 12px;
          height: 11px;
          background: url("@/assets/activity/newCp/honorLoveIcon.png") center
            center no-repeat;
          background-size: 100% 100%;
        }
        > span {
          background: linear-gradient(
            180deg,
            #ff007b 0%,
            #e3006d 27.94%,
            #e3006d 27.94%,
            #99004a 100%
          );
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }
    }

    /* TOP2：左下 */
    .rank-2 {
      position: absolute;
      width: 180px;
      height: 157px;
      top: 130px;
      left: -30px;
      background: url("@/assets/activity/newCp/honorTopBg.png") center center
        no-repeat;
      background-size: 100% 100%;

      .rank-label {
        position: absolute;
        top: 10px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 2;
        width: 65px;
        height: 21px;
        background: url("@/assets/activity/newCp/honoTop2.png") center center
          no-repeat;
        background-size: 100% 100%;
      }

      .rank-body {
        position: absolute;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 104px;
        height: 56px;
        top: 34px;
        left: 50%;
        transform: translateX(-50%);

        .avatar,
        .re-avatar {
          position: relative;
          z-index: 1;
          width: 56px;
          height: 56px;
          box-sizing: border-box;
          border-radius: 50%;
          background: url("@/assets/activity/newCp/honorTopUserBg.png") center
            center no-repeat;
          background-size: 100% 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          img {
            width: 52px;
            height: 52px;
            object-fit: cover;
            display: block;
            border-radius: 50%;
          }
          > .name {
            position: absolute;
            width: 39px;
            height: 12px;
            top: 56px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 3;
            font-size: 10px;
            font-weight: bold;
            line-height: 12px;
            text-align: center;
            color: #93003b;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
        .re-avatar {
          position: relative;
          z-index: 2;
          margin-inline-start: -8px;
        }
      }

      /* 爱心值胶囊 */
      .love {
        position: absolute;
        top: 105px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 1px;
        height: 14px;
        line-height: 14px;
        width: 50px;
        color: #ee2ecb;
        font-family: Inter, sans-serif;
        font-size: 10px;
        font-weight: bold;
        background: url("@/assets/activity/newCp/honorTopNumber.png") center
          center no-repeat;
        background-size: 100% 100%;
        .love-icon {
          width: 12px;
          height: 11px;
          background: url("@/assets/activity/newCp/honorLoveIcon.png") center
            center no-repeat;
          background-size: 100% 100%;
        }
        > span {
          background: linear-gradient(
            180deg,
            #ff007b 0%,
            #e3006d 27.94%,
            #e3006d 27.94%,
            #99004a 100%
          );
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }
    }

    /* TOP3：右下 */
    .rank-3 {
      position: absolute;
      width: 180px;
      height: 157px;
      top: 130px;
      right: -30px;
      background: url("@/assets/activity/newCp/honorTopBg.png") center center
        no-repeat;
      background-size: 100% 100%;

      .rank-label {
        position: absolute;
        top: 10px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 2;
        width: 65px;
        height: 21px;
        background: url("@/assets/activity/newCp/honoTop3.png") center center
          no-repeat;
        background-size: 100% 100%;
      }

      .rank-body {
        position: absolute;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 104px;
        height: 56px;
        top: 34px;
        left: 50%;
        transform: translateX(-50%);

        .avatar,
        .re-avatar {
          position: relative;
          z-index: 1;
          width: 56px;
          height: 56px;
          box-sizing: border-box;
          border-radius: 50%;
          background: url("@/assets/activity/newCp/honorTopUserBg.png") center
            center no-repeat;
          background-size: 100% 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          img {
            width: 52px;
            height: 52px;
            object-fit: cover;
            display: block;
            border-radius: 50%;
          }
          > .name {
            position: absolute;
            width: 39px;
            height: 12px;
            top: 56px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 3;
            font-size: 10px;
            font-weight: bold;
            line-height: 12px;
            text-align: center;
            color: #93003b;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
        .re-avatar {
          position: relative;
          z-index: 2;
          margin-inline-start: -8px;
        }
      }

      /* 爱心值胶囊 */
      .love {
        position: absolute;
        top: 105px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 1px;
        height: 14px;
        line-height: 14px;
        width: 50px;
        color: #ee2ecb;
        font-family: Inter, sans-serif;
        font-size: 10px;
        font-weight: bold;
        background: url("@/assets/activity/newCp/honorTopNumber.png") center
          center no-repeat;
        background-size: 100% 100%;
        .love-icon {
          width: 12px;
          height: 11px;
          background: url("@/assets/activity/newCp/honorLoveIcon.png") center
            center no-repeat;
          background-size: 100% 100%;
        }
        > span {
          background: linear-gradient(
            180deg,
            #ff007b 0%,
            #e3006d 27.94%,
            #e3006d 27.94%,
            #99004a 100%
          );
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }
    }
  }
}
@keyframes skShimmer {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}
</style>
