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
      <!-- 规则按钮：pt 文案较长，单独用 13px 单行显示 -->
      <div class="rule-btn" :class="'lang-' + store.language" @click="onRule">
        {{ t("cp.rule") }}
      </div>
      <!-- 签到入口按钮（打开签到弹窗） -->
      <div class="sign-entry" @click="showSign = true">
        <span class="sign-text"><span>{{ t("cp.checkIn") }}</span></span>
      </div>
      <!-- 双倒计时（周/月） -->
      <div class="count-wrap">
        <div class="count-item">{{ t("cp.weekCountdown") }}: {{ weekCountdownText }}</div>
        <div class="count-item">{{ t("cp.monthCountdown") }}: {{ monthCountdownText }}</div>
      </div>

      <!-- 摩天轮区域：5 对 CP 卡片绕摩天轮旋转，但卡片本身保持正立 -->
      <div class="ferris-wrap">
        <!-- 旋转容器：公转走 CSS 动画（合成层托管），滚动/切后台回来不会丢层 -->
        <div class="ferris-rotate">
          <!-- 摩天轮中心图（底座/背景），当前用半透明粉色圆占位 -->
          <div class="ferris-wheel"></div>
          <!-- 固定渲染 5 个卡片节点：保证与容器动画同时启动，自转相位严格抵消 -->
          <div
            class="cp-card"
            :class="{ 'cp-card-first': index === 1, 'is-empty': wheelCards[index - 1]?.empty }"
            v-for="index in 5"
            :key="index"
            :style="{
              left: `calc(50% + ${ellipsePoints[index - 1]?.x ?? 0}%)`,
              top: `calc(50% + ${ellipsePoints[index - 1]?.y ?? 0}%)`,
            }"
          >
            <!-- 卡片内层：反向旋转抵消掉容器角度，保证卡片内容（数字/头像/爱心数）永远正立 -->
            <div class="card-inner">
              <!-- 顶部数字徽章（第 1/2/3/4/5 名，用 CSS 背景图，各自独立类名） -->
              <div class="card-no" :class="'card-no-' + index" alt="" />
              <!-- 双圆头像（两人 CP，每人各带一个底图，重叠 8px）：左=自己，右=CP -->
              <div class="avatars">
                <div class="avatar-wrap">
                  <img class="avatar" :src="wheelCards[index - 1]?.avatar" alt="" />
                </div>
                <div class="avatar-wrap">
                  <img class="avatar" :src="wheelCards[index - 1]?.cpAvatar || wheelCards[index - 1]?.reAvatar" alt="" />
                </div>
              </div>
              <!-- 爱心数 + 小爱心图标 -->
              <div class="love-num">
                {{ formatNum(wheelCards[index - 1]?.loveNum || 0) }} <span class="love-icon"></span>
              </div>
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
          <span :style="tabTextStyle(item.text)">{{ item.text }}</span>
        </div>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content">
      <RollerCoaster
        v-if="curTab === 1"
        :pageData="pageData"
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
// 摩天轮空档位的占位头像
import noAvatar from "@/assets/activity/newCp/noAvatar.png";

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
// 数值为相对摩天轮容器（379×402）宽高的百分比，容器随 rem 等比缩放时距离同步缩放
const ellipsePoints = [
  { x: -36.94, y: -12.44 }, // 第1名：左上
  { x: -22.96, y: 32.84 }, // 第2名：左下
  { x: 22.96, y: 32.84 }, // 第3名：右下
  { x: 36.94, y: -12.44 }, // 第4名：右上
  { x: 0, y: -40.55 }, // 第5名：正上
];
// 摩天轮卡片数据（周榜前 5，字段 avatar=自己 / cpAvatar（兼容 reAvatar）=CP / loveNum）
const cpList = ref([]);
// 摩天轮固定 5 个卡片位：数据不足 5 对时用默认头像 + 爱心值 0 补齐
const wheelCards = computed(() =>
  Array.from({ length: 5 }, (_, i) =>
    cpList.value[i]
      ? { ...cpList.value[i], empty: false }
      : { avatar: noAvatar, cpAvatar: noAvatar, loveNum: 0, empty: true },
  ),
);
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

const tabList = [
  { text: t("cp.rollerCoaster"), value: 1 },
  { text: t("cp.weekRank"), value: 2 },
  { text: t("cp.monthRank"), value: 3 },
];

const tabChange = (item) => {
  curTab.value = item.value;
};

// 仅超长文案（如葡语 "Montanha-russa do Amor"）降字号；其余语言统一按设计稿 14px
const tabTextStyle = (text) => {
  const len = (text || "").length;
  if (len > 19) return { fontSize: "10px", lineHeight: "12px" };
  return {};
};

const onRule = () => {
  showRule.value = true;
};

// 选择 CP 后携带所选 CP 的 cpUid 重新拉取整页数据
const onCpSelected = (item) => {
  showChoose.value = false;
  fetchHeaderData(item.cpUid);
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
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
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

  // 阿语头图：page-ar 挂在根节点 .page 上，必须用祖先选择器才能命中（原写法 &.page-ar 永远不会匹配）
  &.page-ar .bg-top {
    background-image: url("@/assets/activity/newCp/bg-ar.png");
    // 阿语头图标题比英文更大更低，倒计时下移避免压在标题上
    .count-wrap {
      top: 255px;
    }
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
    height: 749px;
    background: url("@/assets/activity/newCp/bg-en.png") no-repeat top center;
    background-size: 100% 100%;
    z-index: 2;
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
      // 内边距固定物理方向：阿语下 inline-end 会镜像到左侧，导致文字贴边
      padding-right: 10px;
      padding-bottom: 10px;
      text-align: right;
      white-space: nowrap;
      // pt 文案（Regras）较长，固定 13px 单行显示，避免超出底板
      &.lang-pt {
        font-size: 11px;
      }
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

      // 按钮下方的签到文案（signText 金色胶囊底，多语言）
      .sign-text {
        position: absolute;
        top: 56px;
        left: 12px;
        width: 58px;
        height: 16px;
        line-height: 16px;
        background: url("@/assets/activity/newCp/signText.png") center center no-repeat;
        background-size: 100% 100%;
        font-family: Inter, sans-serif;
        font-size: 10px;
        font-weight: bold;
        text-align: center;
        white-space: nowrap;
        >span{
          background: linear-gradient(180deg, #FF007B 0%, #E3006D 27.94%, #E3006D 27.94%, #99004A 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
      }
    }
    // 倒计时
    .count-wrap {
      position: absolute;
      top: 220px; // 567.21 ÷ 2，向上取整
      // left: 70px; // 145 ÷ 2，向上取整
      left: 0; // 145 ÷ 2，向上取整
      right: 0;
      margin: 0 auto;
      width: 100%;
      height: 34px; // 68 ÷ 2
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      .count-item {
        width: 100%;
        font-family: Inter, sans-serif;
        font-weight: bold;
        font-size: 15px;
        line-height: 15px;
        color: #c70060; // 深玫红
        text-shadow: 0px 6px 4px rgba(68, 0, 0, 0.25);
        // 每行单行显示并居中
        text-align: center;
        white-space: nowrap;
      }
    }

    .ferris-wrap {
      position: absolute;
      // top: 246px;
      top: 246px;
      left: 3px;
      right: 0;
      width: 379px;
      height: 462px;
      display: flex;
      justify-content: center;
      align-items: center;
      overflow: hidden;
      .ferris-rotate {
        position: relative;
        width: 379px;
        height: 402px;
        // 公转：CSS 动画由合成线程托管，长时间滚出视口再滚回来也不会丢图层
        animation: ferrisSpin 30s linear infinite;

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
          // 卡片中心落在椭圆 border 上：left/top 由 JS 按百分比给出，这里只做自身居中
          transform: translate(-50%, -50%);

          // 无该名次数据时仍展示卡片：占位头像 + 爱心值 0，不做透明/置灰处理

          // 第一名特殊背景
          &.cp-card-first .card-inner {
            background: url("@/assets/activity/newCp/loveBg1.png") center center no-repeat;
            background-size: 100% 100%;
            // 第一名爱心数用深玫红，避免浅色底上看不清
            .love-num {
              color: #8a0053;
            }
          }

          // 卡片内层：反向自转，与容器公转角度严格互补，卡片始终正立
          .card-inner {
            // 自转：与 ferrisSpin 同周期、同线性速率、反向，二者恒等抵消
            animation: ferrisCounterSpin 30s linear infinite;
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
              // 头像按物理顺序排列：自己始终在左、CP 在右（阿语下不被镜像）
              direction: ltr;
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
          // 限制在 tab 背景的装饰区域内，长文案自动换行而不是撑出去
          display: block;
          width: 104px;
          box-sizing: border-box;
          padding: 0 2px;
          text-align: center;
          word-break: break-word;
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

// 公转：容器整体旋转
@keyframes ferrisSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(-360deg);
  }
}

// 自转：卡片反向旋转，与公转严格抵消，内容始终正立
@keyframes ferrisCounterSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
