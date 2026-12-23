<!-- newCP 活动主页 -->
<template>
  <div class="page" :class="{ 'page-ar': store.language === 'ar' }">
    <!-- 返回 -->
    <div
      class="nav-container"
      :class="store.language !== 'ar' ? 'nav-container-left' : 'nav-container-right'"
      @click="back"
    >
      <img v-if="store.language !== 'ar'" src="@/assets/common/left-black-icon@2x.png" alt="" />
      <img v-else src="@/assets/common/right-black-icon@2x.png" alt="" />
    </div>

    <!-- 头部 -->
    <div class="bg-top">
      <!-- 规则按钮 -->
      <div class="rule-btn" @click="onRule">{{ t("cp.rule") }}</div>
      <!-- 签到入口按钮（打开签到弹窗） -->
      <div class="sign-entry" @click="showSign = true"></div>
      <!-- 双倒计时（周/月） -->
      <div class="count-wrap">
        <div class="count-item">{{ t("cp.weekCountdown") }}: {{ weekCountdownText }}</div>
        <div class="count-item">{{ t("cp.monthCountdown") }}: {{ monthCountdownText }}</div>
      </div>

      <!-- 摩天轮区域：5 对 CP 卡片绕摩天轮旋转，但卡片本身保持正立 -->
      <div class="ferris-wrap">
        <!-- 旋转容器：摩天轮图 + 5 张卡片一起在这个容器里，整体旋转 -->
        <!-- 公转/自转都由 JS 的 angle 驱动：容器转 -angle，卡片内层转 +angle，二者恒等抵消，卡片始终正立 -->
        <div class="ferris-rotate" :style="{ transform: `rotate(${-angle}deg)` }">
          <!-- 摩天轮中心图（底座/背景），当前用半透明粉色圆占位 -->
          <div class="ferris-wheel"></div>
          <!-- 单张 CP 卡片：用椭圆坐标把中心点放到 ferris-wheel 的 border 上 -->
          <div
            class="cp-card"
            :class="{ 'cp-card-first': index === 0 }"
            v-for="(item, index) in cpList.slice(0, 5)"
            :key="index"
            :style="{
              '--x': `${ellipsePoints[index]?.x ?? 0}px`,
              '--y': `${ellipsePoints[index]?.y ?? 0}px`,
            }"
          >
            <!-- 卡片内层：反向旋转抵消掉容器角度，保证卡片内容（数字/头像/爱心数）永远正立 -->
            <div class="card-inner" :style="{ transform: `rotate(${angle}deg)` }">
              <!-- 顶部数字徽章（第 1/2/3/4/5 名，用 CSS 背景图，各自独立类名） -->
              <div class="card-no" :class="'card-no-' + (index + 1)" alt="" />
              <!-- 双圆头像（两人 CP，每人各带一个底图，重叠 8px） -->
              <div class="avatars">
                <div class="avatar-wrap">
                  <img class="avatar" :src="item.avatar" alt="" />
                </div>
                <div class="avatar-wrap">
                  <img class="avatar" :src="item.reAvatar" alt="" />
                </div>
              </div>
              <!-- 爱心数 + 小爱心图标 -->
              <div class="love-num">{{ formatNum(item.loveNum) }} <span class="love-icon"></span></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 三个 tab -->
      <div class="tab-list">
        <div
          :class="['tab-item', { 'tab-item-show': curTab === item.value }]"
          v-for="(item, index) in tabList"
          :key="index"
          @click="tabChange(item)"
        >
          <span>{{ item.text }}</span>
        </div>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content">
      <RollerCoaster
        v-if="curTab === 1"
        :pageData="pageData"
        :selfInfo="selfInfo"
        @open-choose="showChoose = true"
        @open-reward="showRollerReward = true"
        @refresh="fetchHeaderData"
      />
      <Week v-else-if="curTab === 2" @open-honor="showHonor = true" @open-week-reward="showWeekReward = true" />
      <Month v-else-if="curTab === 3" @open-honor="showHonor = true" @open-month-reward="showMonthReward = true" />
    </div>

    <!-- 弹窗 -->
    <ChooseCpModal
      v-if="showChoose"
      :cpList="pageData.cpList || []"
      :selfInfo="selfInfo"
      :loading="!Array.isArray(pageData.cpList)"
      @close="showChoose = false"
      @selected="onCpSelected"
    />
    <HonorHall v-if="showHonor" :type="curTab === 2 ? 'week' : 'month'" @close="showHonor = false" />
    <WeekRewardModal v-if="showWeekReward" @close="showWeekReward = false" />
    <MonthRewardModal v-if="showMonthReward" @close="showMonthReward = false" />
    <SignModal v-if="showSign" :pageData="pageData" @close="showSign = false" @refresh="fetchHeaderData" />
    <RuleModal v-if="showRule" @close="showRule = false" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import * as api from "./api.js";
import { formatNum } from "./utils.js";

import RollerCoaster from "./rollerCoaster.vue";
import Week from "./week.vue";
import Month from "./month.vue";
import ChooseCpModal from "./components/ChooseCpModal.vue";
import HonorHall from "./components/HonorHall.vue";
import WeekRewardModal from "./components/WeekRewardModal.vue";
import MonthRewardModal from "./components/MonthRewardModal.vue";
import SignModal from "./components/SignModal.vue";
import RuleModal from "./components/RuleModal.vue";

const store = useMainStore();
const router = useRouter();
const { t } = useI18n();

const curTab = ref(1);
// 倒计时（毫秒），由 /page 返回的 timeOutWeek（周）/ timeOutMonth（月）驱动
const weekTime = ref(0);
const monthTime = ref(0);
// 椭圆上 5 个点的坐标（中心点为原点，按椭圆 border 计算，逆时针排列，第1名从原第2位开始顺延）
// ferris-wheel: 宽 295（水平半径 147.5）、高 325（垂直半径 162.5）
const ellipsePoints = [
  { x: -140, y: -50 }, // 第1名：左上
  { x: -87, y: 132 }, // 第2名：左下
  { x: 87, y: 132 }, // 第3名：右下
  { x: 140, y: -50 }, // 第4名：右上
  { x: 0, y: -163 }, // 第5名：正上
];
// 摩天轮卡片数据（周榜前 5，字段 avatar/reAvatar/loveNum）
const cpList = ref([]);
// 当前用户自己的信息（取 /rank 的 cpSelf：nick/avatar）
const selfInfo = ref({});
// 整页数据（selectedCp / cpList / signInfo / giftPacks），透传给子组件避免重复请求
const pageData = ref({});
const showChoose = ref(false);
const showHonor = ref(false);
const showWeekReward = ref(false);
const showMonthReward = ref(false);
const showRollerReward = ref(false);
const showSign = ref(false);
const showRule = ref(false);

// 倒计时格式化：接口返回毫秒，转成 "XD HH:MM:SS"
const formatTime = (ms) => {
  const sec = Math.max(0, Math.floor((ms || 0) / 1000));
  const d = Math.floor(sec / 86400);
  const hh = Math.floor((sec % 86400) / 3600)
    .toString()
    .padStart(2, "0");
  const mm = Math.floor((sec % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const ss = (sec % 60).toString().padStart(2, "0");
  return `${d}D ${hh}:${mm}:${ss}`;
};
const weekCountdownText = computed(() => formatTime(weekTime.value));
const monthCountdownText = computed(() => formatTime(monthTime.value));

let timer = null;

// 摩天轮角度（度）：容器与卡片内层共用同一角度，保证反向抵消严格同步
const angle = ref(0);
let rafId = null;
let lastTs = 0;
const DEG_PER_MS = 360 / 30000; // 30s 转一圈
const spinTick = (ts) => {
  if (!lastTs) lastTs = ts;
  const dt = ts - lastTs;
  lastTs = ts;
  angle.value = (angle.value + dt * DEG_PER_MS) % 360;
  rafId = requestAnimationFrame(spinTick);
};

const tabList = [
  { text: t("cp.rollerCoaster"), value: 1 },
  { text: t("cp.weekRank"), value: 2 },
  { text: t("cp.monthRank"), value: 3 },
];

const tabChange = (item) => {
  curTab.value = item.value;
};

const onRule = () => {
  showRule.value = true;
};

// 选择 CP 后携带所选 uid 重新拉取整页数据
const onCpSelected = (item) => {
  showChoose.value = false;
  fetchHeaderData(item.uid);
};

const back = () => {
  if (store.os === "android") {
    WebViewJavascriptBridge.backToFront(null, null);
  } else if (store.os === "ios") {
    window.webkit.messageHandlers.backToFront.postMessage(null);
  }
};

// 拉取活动首页数据：初始加载不传 cpUid，切换 CP 后传入选中用户的 uid
const fetchHeaderData = async (cpUid) => {
  try {
    const res = await api.page(store, cpUid == null ? {} : { cpUid });
    if (res?.code === 200) {
      const data = res.data || {};
      pageData.value = data;
      // 倒计时：接口返回毫秒差值（周倒计时取 timeOutWeek，月倒计时取 timeOutMonth）
      weekTime.value = data.timeOutWeek ?? 0;
      monthTime.value = data.timeOutMonth ?? 0;
    } else {
      console.error("page error:", res?.message);
    }
  } catch (e) {
    console.error("page error", e);
  }
};

// 拉取周榜前 5（GET /rank?type=1&size=5），驱动摩天轮卡片
const fetchWeekTop5 = async () => {
  try {
    const res = await api.rank(store, 1, { size: 5 });
    if (res?.code === 200) {
      // cpSelf：当前用户自己的 nick/avatar（cpList 接口不返回，取榜单接口的）
      selfInfo.value = res.data?.cpSelf || {};
      cpList.value = (res.data?.cpList || []).slice(0, 5).map((item) => ({
        ...item,
        loveNum: item.integral ?? 0,
      }));
    } else {
      console.error("weekTop5 error:", res?.message);
    }
  } catch (e) {
    console.error("weekTop5 error", e);
  }
};

onMounted(() => {
  fetchHeaderData();
  fetchWeekTop5();
  // 倒计时每秒递减（接口返回的是绝对毫秒差值，前端按秒递减展示）
  timer = setInterval(() => {
    if (weekTime.value > 0) weekTime.value -= 1000;
    if (monthTime.value > 0) monthTime.value -= 1000;
  }, 1000);
  // 启动摩天轮旋转（JS 驱动，公转/自转共用 angle）
  rafId = requestAnimationFrame(spinTick);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
  if (rafId) cancelAnimationFrame(rafId);
});
</script>

<style lang="scss" scoped>
.page {
  // 用 100% 而非 100vw：100vw 含竖向滚动条宽度，RTL 下会造成左侧溢出一片空白
  width: 100%;
  height: 100vh;
  overflow-y: auto;
  // clip 不建立横向滚动容器，避免 RTL 下滚轮触发横向滚动把内容推偏、左侧露白
  overflow-x: clip;
  font-family: Inter, LogoSCUnboundedSans, system-ui, Avenir, Helvetica, Arial, sans-serif;

  // 阿语：滚动容器按 LTR 处理（滚动条在右、溢出裁右侧），内部各区块仍保持 RTL
  // &.page-ar {
  //   direction: ltr;
  //   > * {
  //     direction: rtl;
  //   }
  // }

  .nav-container {
    position: fixed;
    top: 52px;
    z-index: 999;
    width: 32px;
    height: 32px;

    &.nav-container-left {
      left: 16px;
    }
    &.nav-container-right {
      right: 16px;
    }

    > img {
      width: 32px;
      height: 32px;
    }
  }

  .bg-top {
    position: relative;
    width: 100%;
    height: 749px;
    background: url("@/assets/activity/newCp/bg-en.png") no-repeat top center;
    background-size: 100% 100%;
    z-index: 2;
    &.page-ar {
      background-image: url("@/assets/activity/newCp/bg-ar.png");
    }
    // 规则按钮
    .rule-btn {
      position: absolute;
      top: 93px;
      right: 0;
      width: 77px;
      height: 59px;
      line-height: 49px;
      background: url("@/assets/activity/newCp/ruleBtn.png") center center no-repeat;
      background-size: 100% 100%;
      color: #ffffff;
      font-weight: bold;
      font-size: 18px;
      box-sizing: border-box;
      padding-inline-end: 10px;
      padding-bottom: 10px;
      text-align: right;
      // font-family: Inter;
    }
    // 签到入口按钮（悬浮在右侧）
    .sign-entry {
      position: absolute;
      z-index: 100;
      right: 2px;
      top: 622px;
      width: 73px;
      height: 72px;
      background: url("@/assets/activity/newCp/signInBtn.png") center center no-repeat;
      background-size: 100% 100%;
      cursor: pointer;
    }
    // 倒计时
    .count-wrap {
      position: absolute;
      top: 220px; // 567.21 ÷ 2，向上取整
      left: 70px; // 145 ÷ 2，向上取整
      width: auto; // 506 ÷ 2
      height: 34px; // 68 ÷ 2
      display: flex;
      flex-direction: column;
      gap: 3px;
      .count-item {
        width: auto;
        font-family: Inter, sans-serif;
        font-weight: bold;
        font-size: 15px;
        line-height: 15px;
        color: #c70060; // 深玫红
        text-shadow: 0px 6px 4px rgba(68, 0, 0, 0.25);
      }
    }

    .ferris-wrap {
      position: absolute;
      // top: 246px;
      top: 276px;
      left: 3px;
      right: 0;
      width: 379px;
      height: 402px;
      display: flex;
      justify-content: center;
      align-items: center;

      .ferris-rotate {
        position: relative;
        width: 379px;
        height: 402px;
        will-change: transform;

        .ferris-wheel {
          position: absolute;
          width: 379px;
          height: 402px;
          background: url("@/assets/activity/newCp/giantWheel.png") center center no-repeat;
          background-size: 100% 100%;
        }

        .cp-card {
          position: absolute;
          top: 50%;
          left: 50%;
          opacity: 1;
          // 用椭圆坐标定位卡片中心，使其落在 ferris-wheel 的 border 上
          transform: translate(var(--x), var(--y)) translate(-50%, -50%);

          // 第一名特殊背景
          &.cp-card-first .card-inner {
            background: url("@/assets/activity/newCp/loveBg1.png") center center no-repeat;
            background-size: 100% 100%;
            // 第一名爱心数用深玫红，避免浅色底上看不清
            .love-num {
              color: #8a0053;
            }
          }

          // 卡片内层：反向旋转抵消容器旋转，保持正立（角度由 JS 内联样式驱动）
          .card-inner {
            will-change: transform;
            width: 137px;
            height: 144px;
            background: url("@/assets/activity/newCp/loveBg.png") center center no-repeat;
            background-size: 100% 100%;
            position: relative;
            .card-no {
              background-size: 100% 100%;
              background-repeat: no-repeat;
              background-position: center;
            }
            // 第 1-5 名各自独立类（CSS 背景图）
            .card-no-1 {
              position: absolute;
              top: 0;
              left: 50%;
              transform: translateX(-50%);
              width: 15px;
              height: 23px;
              background-image: url("@/assets/activity/newCp/number1.png");
            }
            .card-no-2 {
              position: absolute;
              top: 3px;
              left: 50%;
              transform: translateX(-50%);
              width: 19px;
              height: 24px;
              background-image: url("@/assets/activity/newCp/number2.png");
            }
            .card-no-3 {
              position: absolute;
              top: 3px;
              left: 50%;
              transform: translateX(-50%);
              width: 45px;
              height: 25px;
              background-image: url("@/assets/activity/newCp/number3.png");
            }
            .card-no-4 {
              position: absolute;
              top: 3px;
              left: 50%;
              transform: translateX(-50%);
              width: 17px;
              height: 21px;
              background-image: url("@/assets/activity/newCp/number4.png");
            }
            .card-no-5 {
              position: absolute;
              top: 3px;
              left: 50%;
              transform: translateX(-50%);
              width: 43px;
              height: 24px;
              background-image: url("@/assets/activity/newCp/number5.png");
            }
            .avatars {
              position: absolute;
              top: 26px;
              left: 0;
              right: 0;
              display: flex;
              align-items: center;
              justify-content: center;
              .avatar-wrap {
                position: relative;
                width: 55px;
                height: 55px;
                background: url("@/assets/activity/newCp/avatarBottom.png") center center no-repeat;
                background-size: 100% 100%;
                display: flex;
                justify-content: center;
                align-items: center;
                // 第二个白底叠在第一个上面，偏右 18px
                & + .avatar-wrap {
                  margin-left: -8px;
                  z-index: 2;
                }
                .avatar {
                  position: relative;
                  z-index: 1;
                  width: 51px;
                  height: 51px;
                  border-radius: 50%;
                  object-fit: cover;
                }
              }
            }
            .love-num {
              position: absolute;
              top: 89px;
              left: 0;
              right: 0;
              font-family: Inter, sans-serif;
              display: flex;
              justify-content: center;
              align-items: flex-end;
              font-size: 16px;
              line-height: 20px;
              font-weight: bold;
              color: #fff;
              gap: 3px;
              .love-icon {
                width: 20px;
                height: 17px;
                background: url("@/assets/activity/newCp/loveIcon.png") center center no-repeat;
                background-size: 100% 100%;
              }
            }
          }
        }
      }
    }

    .tab-list {
      width: 100%;
      height: 73px;
      position: absolute;
      // top: 692px;
      top: 682px;
      left: 0;
      right: 0;
      display: flex;
      justify-content: center;
      align-items: center;
      font-family: Inter, sans-serif;
      .tab-item {
        position: relative;
        width: 125px;
        height: 73px;
        display: flex;
        justify-content: center;
        align-items: center;
        color: #540022;
        font-weight: bold;
        font-size: 14px; // 28÷2
        line-height: 14px;
        text-align: center;
        > span {
          position: relative;
          z-index: 1;
        }

        &::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          width: 125px; // 未选中图 249÷2
          height: 73px; // 146÷2
          background: url("@/assets/activity/newCp/tabHide.png") center center no-repeat;
          background-size: 100% 100%;
        }

        &.tab-item-show {
          color: #cd0053;
          &::before {
            width: 125px; // 选中图 238÷2
            height: 73px; // 157÷2
            background-image: url("@/assets/activity/newCp/tabShow.png");
          }
        }
      }
    }
  }
  .content {
    position: relative;
    z-index: 3;
  }
}
</style>
