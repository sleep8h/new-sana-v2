<!-- 主页 -->
<template>
  <div class="page">
    <div
      class="nav-container"
      :class="[
        store.language != 'ar' ? 'nav-container-left' : 'nav-container-right',
        { 'press-active': activePress === 'back' },
      ]"
      @click="pressClick('back', () => back())"
      @animationend="onPressEnd"
    >
      <img v-if="store.language != 'ar'" src="@/assets/common/left-icon@2x.png" alt="" />
      <img v-else src="@/assets/common/right-icon@2x.png" alt="" />
    </div>
    <div class="bg-top" :style="bgTopStyle">
      <div
        class="rules"
        :class="{ 'rules-ar': store.language === 'ar', 'press-active': activePress === 'rules' }"
        @click="pressClick('rules', () => (rulesShow = true))"
        @animationend="onPressEnd"
      >
        <span>{{ $t("newYear.rule") }}</span>
      </div>
      <div class="time">
        <CountDownBox :time="timeOut || 0" :key="timeOut" format="DD:HH:MM:SS" />
      </div>
      <div class="tab-list">
        <div
          :class="[
            'tab-item',
            { 'tab-item-show': curTab === item.value, 'press-active': activePress === 'tab-' + item.value },
          ]"
          @click="pressClick('tab-' + item.value, () => tabChange(item))"
          @animationend="onPressEnd"
          v-for="(item, index) in tabList"
          :key="index"
        >
          <span :data-text="item.text">{{ item.text }}</span>
        </div>
      </div>
    </div>
    <div class="content">
      <Sign v-if="curTab === 1" />
      <Blessing v-if="curTab === 2" />
      <NewYearGiftBox v-if="curTab === 3" />
      <Rank v-if="curTab === 4" />
    </div>
    <RuleToast v-model:isShow="rulesShow" :content="$t('newYear.rule')" @close="rulesShow = false" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { get, postFormData } from "@/utils/http.js";
import { useMainStore } from "@/pinia/index.js";
import CountDownBox from "@/components/countDown/CountDownBoxNewYear.vue";
import { showToast } from "vant";
import "vant/es/toast/style"; // 关键：单独引入样式

// 图片资源
// import title from '@/assets/activity/newYear/rank/rechargeActivity.png'
// import titleAr from '@/assets/activity/newYear/rank/rechargeActivity1.png'
import tabHide from "@/assets/activity/newYear/tab_hide.png";
import tabShow from "@/assets/activity/newYear/tab_show.png";
// 顶部背景图：中文 / 阿拉伯语 / 其他语言（英文）
import bgTopZh from "@/assets/activity/newYear/bg_top_zh.png";
import bgTopEn from "@/assets/activity/newYear/bg_top_en.png";
import bgTopAr from "@/assets/activity/newYear/bg_top_ar.png";

// 模块
// 新年签到
import Sign from "@/views/activity/newYear/sign.vue";
// 新年祈福
import Blessing from "@/views/activity/newYear/blessing.vue";
// 新年礼盒
import NewYearGiftBox from "@/views/activity/newYear/newYearGiftBox.vue";
// 总榜
import Rank from "@/views/activity/newYear/rank.vue";
// 规则弹窗
import RuleToast from "@/views/activity/newYear/components/ruleToast.vue";

// 使用 Pinia store
const store = useMainStore();
const router = useRouter();
const { t } = useI18n();

const curTab = ref(1);
const timeOut = ref(0);
const rulesShow = ref(false);
// 顶部背景按语言切换：中文用中文图、阿拉伯语用阿语图、其余语言统一用英文图
const bgTopStyle = computed(() => {
  if (store.language === "zh") return { backgroundImage: `url(${bgTopZh})` };
  if (store.language === "ar") return { backgroundImage: `url(${bgTopAr})` };
  return { backgroundImage: `url(${bgTopEn})` };
});
const tabList = [
  {
    imgHide: tabHide,
    imgShow: tabShow,
    text: t("newYear.newYearCheckIn"),
    value: 1,
  },
  {
    imgHide: tabHide,
    imgShow: tabShow,
    text: t("newYear.newYearBlessings"),
    value: 2,
  },
  {
    imgHide: tabHide,
    imgShow: tabShow,
    text: t("newYear.newYearGiftBox"),
    value: 3,
  },
  {
    imgHide: tabHide,
    imgShow: tabShow,
    text: t("newYear.overallLeaderboard"),
    value: 4,
  },
];

const tabChange = (item) => {
  // if (item.value === 3) {
  //   return showToast(t("newYear.underDevelopmentStayTuned"));
  // }
  curTab.value = item.value;
};

const back = () => {
  if (store.os === "android") {
    WebViewJavascriptBridge.backToFront(null, null);
  } else if (store.os === "ios") {
    window.webkit.messageHandlers.backToFront.postMessage(null);
  } else {
    console.error("未知平台，无法返回");
  }
};

// 点击态：按下动画播放完再执行原点击逻辑
const activePress = ref("");
let pendingPressAction = null;
const pressClick = (key, action) => {
  if (activePress.value) return;
  activePress.value = key;
  pendingPressAction = action;
};
const onPressEnd = (e) => {
  // 只响应自身动画，忽略子元素动画冒泡
  if (e.target !== e.currentTarget) return;
  activePress.value = "";
  const action = pendingPressAction;
  pendingPressAction = null;
  if (action) action();
};

// 获取排行榜
const getNewYear2026List = async () => {
  try {
    const res = await postFormData("/h5doings/activity/ramadan2026/list", {
      uid: store.uid,
      size: 20,
      type: curTab.value,
      ticket: store.ticket,
      language: store.language,
    });
    if (res && res.code === 200) {
      timeOut.value = res.data.timeOut;
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  }
};

onMounted(() => {
  getNewYear2026List();
});
</script>

<style lang="scss" scoped>
.page {
  width: 100vw;
  height: 100vh;
  overflow-x: hidden;
  overflow-y: auto;
  background: #3d3b73;
  // 全活动统一字体，各子页面/组件不再单独设置
  font-family:
    Inter,
    PingFangSC,
    PingFang SC,
    system-ui,
    Avenir,
    Helvetica,
    Arial,
    sans-serif;
  .nav-container {
    width: 48px;
    height: 48px;
    box-sizing: border-box;
    background: none;
    color: transparent;
    position: fixed;
    z-index: 999;
    /* 增加点击区域 */
    touch-action: manipulation;
    > img {
      width: 48px;
      height: 48px;
    }
  }
  .nav-container-left {
    top: 52px;
    left: 4px;
  }
  .nav-container-right {
    top: 52px;
    right: 4px;
  }
  .bg-top {
    background-repeat: no-repeat;
    background-position: top center;
    background-size: 100% 653px;
    width: 100%;
    height: 653px;
    position: relative;
    top: 0;
    left: 0;
    z-index: 1;
    .rules {
      position: absolute;
      top: 281px;
      right: 0;
      left: auto;
      width: 103px;
      height: 47px;
      font-weight: bold;
      font-size: 18px;
      box-sizing: border-box;
      // 底图放在伪元素上，方便阿语环境单独水平翻转
      &::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: url("@/assets/activity/newYear/bg_rules.png") no-repeat center center;
        background-size: cover;
        z-index: 0;
      }
      // 文案用物理定位，避免 rtl 环境下逻辑属性被自动翻转
      > span {
        position: absolute;
        top: 50%;
        right: 10px;
        transform: translateY(-50%);
        white-space: nowrap;
        line-height: 18px;
        background: linear-gradient(90deg, #f0c2ff 0%, #c619ff 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        text-shadow: 0px 4px 4px #0000008c;
        z-index: 1;
      }
    }
    .time {
      position: absolute;
      top: 510px;
      left: 50%;
      transform: translateX(-50%);
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .tab-list {
      position: absolute;
      top: 591px;
      width: 375px;
      height: 54px;
      box-sizing: border-box;
      display: flex;
      justify-content: start;
      align-items: center;
      margin-left: 9px;
      .tab-item {
        flex-shrink: 0;
        width: 97px;
        height: 54px;
        background: url("@/assets/activity/newYear/tab_hide.png") no-repeat center center;
        background-size: cover;
        display: flex;
        justify-content: center;
        align-items: center;
        text-align: center;
        box-sizing: border-box;
        padding: 0 10px 0 5px;
        font-weight: bold;
        font-size: 16px;
        line-height: 16px;
        font-style: normal;
        margin-inline-start: -9px;
        > span {
          width: 100%;
          display: block;
          // 按行高切片重复，保证多行文案每行都是完整渐变，而不是几行共用一段渐变
          background-image: linear-gradient(180deg, #9f3d00 0%, #391600 100%);
          background-size: 100% 16px;
          background-repeat: repeat-y;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
      }
      .tab-item-show {
        position: relative;
        z-index: 2;
        width: 115px;
        padding: 0 10px;
        background: url("@/assets/activity/newYear/tab_show.png") no-repeat center center;
        background-size: cover;
        > span {
          color: #fff;
        }
      }
    }

    // 阿拉伯语（ar）：规则按钮挂到左侧，底图水平翻转，文案改为靠左
    .rules-ar {
      right: auto;
      left: 0;
      &::before {
        transform: scaleX(-1);
      }
      > span {
        right: auto;
        left: 10px;
      }
    }
  }
  .content {
    width: 100%;
    height: auto;
  }
}

// 点击态：按下缩小提亮再回弹（用独立 scale 属性，避免覆盖已有的 transform 定位）
.press-active {
  animation: press-scale 0.3s ease;
}

@keyframes press-scale {
  0%,
  100% {
    scale: 1;
    filter: brightness(1);
  }
  50% {
    scale: 0.92;
    filter: brightness(1.15);
  }
}
</style>
