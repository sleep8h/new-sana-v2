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
      <div class="rule-btn" @click="onRule">rule</div>

      <!-- 双倒计时（周/月） -->
      <div class="count-wrap">
        <div class="count-item">{{ t("cp.weekCountdown") }}: {{ weekCountdownText }}</div>
        <div class="count-item">{{ t("cp.monthCountdown") }}: {{ monthCountdownText }}</div>
      </div>

      <!-- 摩天轮区域：5 对 CP 卡片绕摩天轮旋转，但卡片本身保持正立 -->
      <div class="ferris-wrap">
        <!-- 旋转容器：摩天轮图 + 5 张卡片一起在这个容器里，整体做 spin 动画（调试时暂停） -->
        <div class="ferris-rotate">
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
            <!-- 卡片内层：反向旋转抵消掉容器 + 外层的角度，保证卡片内容（数字/头像/爱心数）永远正立 -->
            <div class="card-inner">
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
              <div class="love-num">{{ item.loveNum || 0 }} <span class="love-icon"></span></div>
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
      <RollerCoaster v-if="curTab === 1" @open-choose="showChoose = true" @open-reward="showRollerReward = true" />
      <Week v-else-if="curTab === 2" @open-honor="showHonor = true" @open-week-reward="showWeekReward = true" />
      <Month v-else-if="curTab === 3" @open-honor="showHonor = true" @open-month-reward="showMonthReward = true" />
    </div>

    <!-- 弹窗 -->
    <ChooseCpModal v-if="showChoose" @close="showChoose = false" />
    <HonorHall v-if="showHonor" :type="curTab === 2 ? 'week' : 'month'" @close="showHonor = false" />
    <WeekRewardModal v-if="showWeekReward" @close="showWeekReward = false" />
    <MonthRewardModal v-if="showMonthReward" @close="showMonthReward = false" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { get } from "@/utils/http.js";
import { useMainStore } from "@/pinia/index.js";

import RollerCoaster from "./rollerCoaster.vue";
import Week from "./week.vue";
import Month from "./month.vue";
import ChooseCpModal from "./components/ChooseCpModal.vue";
import HonorHall from "./components/HonorHall.vue";
import WeekRewardModal from "./components/WeekRewardModal.vue";
import MonthRewardModal from "./components/MonthRewardModal.vue";

const store = useMainStore();
const router = useRouter();
const { t } = useI18n();

const curTab = ref(1);
// mock：周 6D 15:00:00 = 579600s；月 25D 15:00:00 = 2221200s（各减 2 小时）
const weekTime = ref(579600);
const monthTime = ref(2221200);
// 椭圆上 5 个点的坐标（中心点为原点，按椭圆 border 计算，逆时针排列，第1名从原第2位开始顺延）
// ferris-wheel: 宽 295（水平半径 147.5）、高 325（垂直半径 162.5）
const ellipsePoints = [
  { x: -140, y: -50 }, // 第1名：左上
  { x: -87, y: 132 }, // 第2名：左下
  { x: 87, y: 132 }, // 第3名：右下
  { x: 140, y: -50 }, // 第4名：右上
  { x: 0, y: -163 }, // 第5名：正上
];
// mock 5 对 CP（接口返回后自动覆盖）
const cpList = ref([
  { avatar: "https://i.pravatar.cc/100?img=47", reAvatar: "https://i.pravatar.cc/100?img=12", loveNum: "999M" },
  { avatar: "https://i.pravatar.cc/100?img=32", reAvatar: "https://i.pravatar.cc/100?img=5", loveNum: "99M" },
  { avatar: "https://i.pravatar.cc/100?img=22", reAvatar: "https://i.pravatar.cc/100?img=15", loveNum: "99M" },
  { avatar: "https://i.pravatar.cc/100?img=56", reAvatar: "https://i.pravatar.cc/100?img=8", loveNum: "99M" },
  { avatar: "https://i.pravatar.cc/100?img=60", reAvatar: "https://i.pravatar.cc/100?img=20", loveNum: "99M" },
]);
const showChoose = ref(false);
const showHonor = ref(false);
const showWeekReward = ref(false);
const showMonthReward = ref(false);
const showRollerReward = ref(false);

// 倒计时格式化：秒 → "XD HH:MM:SS"（设计稿 Weekly: "6D 17:00.00" 暂按 "XD HH:MM:SS" 处理）
const formatTime = (sec) => {
  sec = Math.max(0, Math.floor(sec));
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

const tabList = [
  { text: t("cp.rollerCoaster"), value: 1 },
  { text: t("cp.weekRank"), value: 2 },
  { text: t("cp.monthRank"), value: 3 },
];

const tabChange = (item) => {
  curTab.value = item.value;
};

const onRule = () => {
  // TODO: 打开规则弹窗（如果有）
};

const back = () => {
  if (store.os === "android") {
    WebViewJavascriptBridge.backToFront(null, null);
  } else if (store.os === "ios") {
    window.webkit.messageHandlers.backToFront.postMessage(null);
  }
};

// TODO: 替换为真实接口
const fetchHeaderData = async () => {
  try {
    const res = await get("/h5doings/activity/newCp/header", {
      uid: store.uid,
      ticket: store.ticket,
      language: store.language,
    });
    if (res?.code === 200) {
      weekTime.value = res.data.weekTimeOut || 0;
      monthTime.value = res.data.monthTimeOut || 0;
      cpList.value = res.data.cpList || [];
    }
  } catch (e) {
    console.error("newCp header error", e);
  }
};

onMounted(() => {
  fetchHeaderData();
  // 先暂停倒计时，等接口接入后再启用
  // timer = setInterval(() => {
  //   if (weekTime.value > 0) weekTime.value--;
  //   if (monthTime.value > 0) monthTime.value--;
  // }, 1000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>

<style lang="scss" scoped>
.page {
  width: 100vw;
  height: 1647px;
  font-family: Inter;
  overflow-x: hidden;
  background: url("@/assets/activity/newCp/bg-en.png") no-repeat top center;
  background-size: 100% auto;
  background-color: #1a0b3d;
  font-family: LogoSCUnboundedSans, system-ui, Avenir, Helvetica, Arial, sans-serif;

  &.page-ar {
    background-image: url("@/assets/activity/newCp/bg-ar.png");
  }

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
    height: 748px;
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
    // 倒计时
    .count-wrap {
      position: absolute;
      top: 220px; // 567.21 ÷ 2，向上取整
      left: 70px; // 145 ÷ 2，向上取整
      width: 100%; // 506 ÷ 2
      height: 34px; // 68 ÷ 2
      display: flex;
      flex-direction: column;
      gap: 3px;
      .count-item {
        font-family: Inter, sans-serif;
        font-weight: bold;
        font-size: 15px;
        line-height: 15px;
        letter-spacing: 0;
        color: #c70060; // 深玫红
        text-shadow: 0px 6px 4px rgba(68, 0, 0, 0.25);
      }
    }

    .ferris-wrap {
      position: absolute;
      top: 285px;
      left: 0;
      right: 0;
      height: 300px;
      margin-inline-start: -5px;
      display: flex;
      justify-content: center;
      align-items: center;

      .ferris-rotate {
        position: relative;
        width: 300px;
        height: 300px;
        animation: ferrisSpin 30s linear infinite;

        .ferris-wheel {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 295px;
          height: 325px; // 椭圆：宽 300、高 200
          // TODO: 换成摩天轮中心图
          border: 1px solid red;
          border-radius: 50%;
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
          }

          // 卡片内层：反向旋转抵消容器旋转，保持正立
          .card-inner {
            animation: counterSpin 30s linear infinite;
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

      @keyframes ferrisSpin {
        from {
          transform: rotate(0deg);
        }
        to {
          transform: rotate(-360deg);
        }
      }
      @keyframes counterSpin {
        from {
          transform: rotate(0deg);
        }
        to {
          transform: rotate(360deg);
        }
      }
    }

    .tab-list {
      width: 100%;
      height: 73px;
      position: absolute;
      top: 692px;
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
}
</style>
