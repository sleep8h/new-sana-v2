<!-- 周榜 tab（按设计稿重构） -->
<template>
  <div class="week" :class="{ 'no-self': !selfRank.uid, 'is-ar': store.language === 'ar' }">
    <!-- 周榜奖励 -->
    <div class="reward-icon" @click="emit('open-week-reward')">
      <span class="entry-text" ref="rewardTextRef"><span>{{ t("cp.reward") }}</span></span>
    </div>
    <!-- 荣耀殿堂 -->
    <div class="honour-icon" @click="emit('open-honor')">
      <span class="entry-text" ref="honourTextRef"><span>{{ t("cp.honorHall") }}</span></span>
    </div>

    <!-- 可滚动榜单区域（列表内部滚动，ME 行吸底） -->
    <div class="rank-scroll">
      <div class="rank-list">
        <!-- 加载骨架 -->
        <template v-if="loading">
          <div class="sk-item" v-for="n in 5" :key="'sk' + n">
            <div class="sk-tag"></div>
            <div class="sk-user">
              <div class="sk-avatar"></div>
              <div class="sk-line"></div>
            </div>
            <div class="sk-love"></div>
            <div class="sk-user">
              <div class="sk-avatar"></div>
              <div class="sk-line"></div>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="rank-item" :class="'rank-' + (index + 1)" v-for="(item, index) in rankList" :key="index">
          <!-- 顶部粉色胶囊标签 TOP1/2/3/4 -->
          <div class="rank-tag">
            <span>{{ `TOP${index + 1}` }}</span>
          </div>
          <!-- 左头像 + 用户名 -->
          <div class="user user-left">
            <div class="avatar-wrap">
              <img :src="item.avatar" class="avatar" alt="" />
            </div>
            <div class="user-name">
              <span>{{ item.username || "Username" }}</span>
            </div>
          </div>
          <!-- 中间深玫红爱心数字块 -->
          <div class="love-block">
            <span class="heart-icon"></span>
            <span class="love-num" :class="{ 'is-long': formatNum(item.loveNum).length > 5 }">{{
              formatNum(item.loveNum)
            }}</span>
          </div>
          <!-- 右头像 + 用户名 -->
          <div class="user user-right">
            <div class="avatar-wrap">
              <img :src="item.reAvatar" class="avatar" alt="" />
            </div>
            <div class="user-name">
              <span>{{ item.reUsername || "Username" }}</span>
            </div>
          </div>
        </div>
        </template>
      </div>
    </div>

    <!-- 我的排名（深紫高亮行） -->
    <div class="rank-mine" v-if="selfRank.uid">
      <div class="rank-tag">
        <span>{{ selfRank.index || "99+" }}</span>
      </div>
      <div class="user user-left">
        <div class="avatar-wrap">
          <img :src="selfRank.avatar" class="avatar" alt="" />
        </div>
        <div class="user-name">
          <span>{{ selfRank.username || "Username" }}</span>
        </div>
      </div>
      <div class="love-block">
        <span class="heart-icon"></span>
        <span class="love-num" :class="{ 'is-long': formatNum(selfRank.loveNum).length > 5 }">{{
          formatNum(selfRank.loveNum)
        }}</span>
      </div>
      <div class="user user-right">
        <div class="avatar-wrap">
          <img :src="selfRank.reAvatar" class="avatar" alt="" />
        </div>
        <div class="user-name">
          <span>{{ selfRank.reUsername || "Username" }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import * as api from "./api.js";
import { formatNum } from "./utils.js";

const emit = defineEmits(["open-honor", "open-week-reward"]);

const { t } = useI18n();
const store = useMainStore();

const rankList = ref([]);
const selfRank = ref({});
// 首屏加载状态（用于骨架屏）
const loading = ref(true);
// 入口徽章上显示的爱心数（取当前用户最高排名 CP 的爱心值）
const rewardLoveNum = ref(0);

// 入口文案（奖励 / 荣耀殿堂）：在金色胶囊内自适应缩放，保证各语言都能完整放下
const rewardTextRef = ref(null);
const honourTextRef = ref(null);
const fitEntryText = (el) => {
  const inner = el?.firstElementChild;
  if (!inner) return;
  // 胶囊左右各留 3px 内边距，避免文字压到金色描边
  const avail = el.clientWidth - 6;
  const width = inner.offsetWidth;
  inner.style.transform = `translateX(-50%) scale(${width > avail ? avail / width : 1})`;
};
const fitEntryTexts = () => {
  fitEntryText(rewardTextRef.value);
  fitEntryText(honourTextRef.value);
};

// 把 ActivityCpLeaderboardVO 映射为模板使用的扁平字段
// 接口字段: uid/nick/avatar/reUid/reNick/reAvatar/integral/index
// 模板字段: username/reUsername/loveNum
const mapItem = (item) => ({
  ...item,
  username: item.nick,
  reUsername: item.reNick,
  loveNum: item.integral ?? 0,
});

// GET /rank?type=1 周榜
const fetchRank = async () => {
  try {
    const res = await api.rank(store, 1);
    if (res?.code === 200) {
      const data = res.data || {};
      // 周榜只展示前 50 名
      rankList.value = (data.cpList || []).slice(0, 50).map(mapItem);
      selfRank.value = data.cpSelf ? mapItem(data.cpSelf) : {};
      rewardLoveNum.value = selfRank.value.loveNum ?? 0;
    } else {
      console.error("rank error:", res?.message);
    }
  } catch (e) {
    console.error("weekRank error", e);
  } finally {
    loading.value = false;
  }
};

onMounted(fetchRank);

// 入口文案：渲染完成后再测量宽度；字体加载完成会改变字宽，需重新测量一次
onMounted(() => {
  nextTick(fitEntryTexts);
  document.fonts && document.fonts.ready.then(fitEntryTexts);
});

// 切换语言后文案变化，重新按新文案缩放
watch(
  () => store.language,
  () => nextTick(fitEntryTexts),
);
</script>

<style lang="scss" scoped>
.week {
  width: 100%;
  height: 583.5px;
  box-sizing: border-box;
  background: url("@/assets/activity/newCp/bg2.png") no-repeat top center;
  background-size: 100% 100%;
  padding-top: 57px;
  padding-bottom: 113px;
  position: relative;
  .reward-icon {
    position: absolute;
    z-index: 5;
    top: 0;
    left: 5px;
    width: 58px;
    height: 66px;
    background: url("@/assets/activity/newCp/reward.png") no-repeat center center;
    background-size: 100% 100%;
    cursor: pointer;
  }
  .honour-icon {
    position: absolute;
    z-index: 5;
    top: -22px;
    right: 6px;
    width: 62px;
    height: 88px;
    background: url("@/assets/activity/newCp/honour.png") no-repeat center center;
    background-size: 100% 100%;
    cursor: pointer;
  }
  // 入口图标下方的金色胶囊文案（与签到按钮 signText 同款，多语言）
  .entry-text {
    position: absolute;
    bottom: -1px;
    left: 50%;
    transform: translateX(-50%);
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
    pointer-events: none;
    > span {
      // 文案超出胶囊宽度时以胶囊中心为轴左右对称溢出，保证始终居中
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      white-space: nowrap;
      background: linear-gradient(180deg, #ff007b 0%, #e3006d 27.94%, #99004a 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
  }
  // 可滚动榜单区域（flex 子项必须 min-height:0，否则会被内容撑高而无法滚动）
  .rank-scroll {
    width: 360px;
    height: 413px;
    margin: 0 auto;
    // border: 4px solid;
    // border-image-source: linear-gradient(36.61deg, #cb6777 4.75%, #ffbed8 95.25%);
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
    box-sizing: border-box;
  }

  // 骨架屏微光动画
  @keyframes sk-shimmer {
    100% {
      transform: translateX(100%);
    }
  }

  // 无 cpSelf：self 行不渲染，把它占的高度让给榜单列表
  &.no-self {
    padding-bottom: 0;
    .rank-scroll {
      height: 526px; // 413（列表）+ 113（self）
    }
  }

  // TOP1-4 行
  .rank-list {
    width: 100%;
    height: auto;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    gap: 15px;

    // 骨架屏行（结构与 rank-item 对齐：标签 + 两侧头像名字 + 中间爱心块）
    .sk-item {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      max-width: 365px;
      height: 93px;
      padding: 0 12px;
      box-sizing: border-box;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.08);
      overflow: hidden;

      // 微光扫过
      &::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transform: translateX(-100%);
        animation: sk-shimmer 1.4s infinite;
      }

      .sk-tag {
        position: absolute;
        top: -10px;
        left: 50%;
        transform: translateX(-50%);
        width: 46px;
        height: 22px;
        border-radius: 11px;
        background: rgba(255, 255, 255, 0.16);
      }

      .sk-user {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;

        .sk-avatar {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.16);
        }
        .sk-line {
          width: 56px;
          height: 10px;
          border-radius: 5px;
          background: rgba(255, 255, 255, 0.16);
        }
      }

      .sk-love {
        width: 139px;
        height: 36px;
        border-radius: 18px;
        background: rgba(255, 255, 255, 0.16);
      }
    }

    .rank-item {
      position: relative;
      width: 100%;
      max-width: 365px;
      height: 93px;
      background: url("@/assets/activity/newCp/weeklyItem4.png") no-repeat center center;
      background-size: contain;
      // 顶部粉色胶囊 TOP 标签（文字金色渐变 + 紫色描边，胶囊背景图挪到 ::before）
      .rank-tag {
        position: absolute;
        top: -20px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 2;
        width: 122px;
        height: 40px;
        line-height: 22px;
        display: flex;
        justify-content: center;
        align-items: center;
        font-family: Inter, sans-serif;
        font-size: 22px;
        font-weight: bold;
        text-align: center;
        white-space: nowrap;
        box-sizing: border-box;
        background: url("@/assets/activity/newCp/weekTopNumber.png") no-repeat center center;
        background-size: 100% 100%;
        > span {
          // 文字金色纵向渐变
          background: linear-gradient(180deg, #ffe9a8 0%, #ffc93c 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          // 非常细的深紫描边（sub-pixel 宽度，向内侵蚀可忽略）
          -webkit-text-stroke: 0.5px #4a0050;
        }
      }

      .user {
        position: absolute;
        z-index: 3;
        top: 11px;
        width: 70px;
        height: 70px;
        .avatar-wrap {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: linear-gradient(36.61deg, #cb6777 4.75%, #ffbed8 95.25%);
          display: flex;
          justify-content: center;
          align-items: center;
          .avatar {
            width: 58px;
            height: 58px;
            border-radius: 50%;
            object-fit: cover;
          }
        }
        .user-name {
          position: absolute;
          top: 55px;
          left: 50%;
          transform: translateX(-50%);
          font-family: Inter, sans-serif;
          font-size: 14px;
          line-height: 20px;
          text-align: center;
          font-weight: bold;
          // 省略号由外层绘制，取渐变主色，避免与内层渐变文字不同色
          color: #ffd663;
          // box-shadow: 0px 4px 4px 0px #0000008c;
          width: 120px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          > span {
            background: linear-gradient(89.97deg, #ffd663 2.43%, #fffba2 50.3%, #ffc01e 98.17%);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
          }
        }
      }

      .user-left {
        left: 61px;
      }

      .user-right {
        right: 61px;
      }

      // 中间深玫红爱心数字块
      .love-block {
        position: absolute;
        top: 26px;
        left: 114px;
        right: 114px;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        width: 139px;
        height: 36px;
        background: url("@/assets/activity/newCp/weekNumberBg.png") center center no-repeat;
        background-size: 100% 100%;
        direction: ltr;
        .heart-icon {
          width: 25px;
          height: 23px;
          background: url("@/assets/activity/newCp/loveIcon1.png") center center no-repeat;
          background-size: 100% 100%;
          // 收紧留白，避免长数值（如 16.47M）末尾被右侧头像遮挡
          margin-inline-start: 18px;
          margin-inline-end: 5px;
        }
        .love-num {
          font-family: Inter, sans-serif;
          font-weight: bold;
          font-size: 20px;
          line-height: 20px;
          background: linear-gradient(180deg, #ffe9a8 0%, #ffc93c 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          transform: translateY(-2px);
          // 长数值缩小字号，保证完整显示在头像左侧
          &.is-long {
            font-size: 16px;
            letter-spacing: -0.5px;
          }
        }
      }
    }
    // TOP1-3 各自背景图
    .rank-1 {
      margin-top: 20px;
      background-image: url("@/assets/activity/newCp/weeklyItem1.png");
    }
    .rank-2 {
      background-image: url("@/assets/activity/newCp/weeklyItem2.png");
    }
    .rank-3 {
      background-image: url("@/assets/activity/newCp/weeklyItem3.png");
    }
  }

  // 我的排名（深紫高亮，吸底，不随列表滚动）
  .rank-mine {
    position: fixed;
    z-index: 99;
    bottom: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: 113px;
    background: url("@/assets/activity/newCp/weekSelf.png") no-repeat center center;
    background-size: contain;
    .rank-tag {
      position: absolute;
      top: 36px;
      left: 6px;
      z-index: 2;
      width: 45px;
      height: 26px;
      line-height: 26px;
      display: flex;
      justify-content: center;
      align-items: center;
      font-family: Inter, sans-serif;
      font-size: 22px;
      font-weight: bold;
      text-align: center;
      white-space: nowrap;
      box-sizing: border-box;
      > span {
        // 文字金色纵向渐变
        background: linear-gradient(180deg, #ffdf8e 0%, #ffb800 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        // 非常细的深紫描边（sub-pixel 宽度，向内侵蚀可忽略）
        -webkit-text-stroke: 0.5px #940071;
      }
    }

    .user {
      position: absolute;
      z-index: 3;
      top: 15px;
      width: 70px;
      height: 70px;
      .avatar-wrap {
        position: absolute;
        top: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 70px;
        height: 70px;
        border-radius: 50%;
        background: linear-gradient(36.61deg, #cb6777 4.75%, #ffbed8 95.25%);
        display: flex;
        justify-content: center;
        align-items: center;
        .avatar {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          object-fit: cover;
        }
      }
      .user-name {
        position: absolute;
        top: 65px;
        left: 50%;
        transform: translateX(-50%);
        font-family: Inter, sans-serif;
        font-size: 14px;
        line-height: 20px;
        text-align: center;
        font-weight: bold;
        // 省略号由外层绘制，取渐变主色，避免与内层渐变文字不同色
        color: #ffd663;
        // box-shadow: 0px 4px 4px 0px #0000008c;
        width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        > span {
          background: linear-gradient(89.97deg, #ffd663 2.43%, #fffba2 50.3%, #ffc01e 98.17%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }
    }

    .user-left {
      left: 61px;
    }

    .user-right {
      right: 61px;
    }

    // 中间深玫红爱心数字块
    .love-block {
      position: absolute;
      top: 31px;
      left: 107px;
      right: 107px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 160px;
      height: 38px;
      // 右侧留白让内容整体左移，避免长数值末尾被右侧头像遮挡
      padding-right: 18px;
      box-sizing: border-box;
      background: url("@/assets/activity/newCp/weekNumberBg.png") center center no-repeat;
      background-size: 100% 100%;
      direction: ltr;
      .heart-icon {
        width: 25px;
        height: 23px;
        background: url("@/assets/activity/newCp/loveIcon1.png") center center no-repeat;
        background-size: 100% 100%;
      }
      .love-num {
        font-family: Inter, sans-serif;
        font-weight: bold;
        font-size: 20px;
        line-height: 20px;
        background: linear-gradient(180deg, #ffe9a8 0%, #ffc93c 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        transform: translateY(-2px);
        // 长数值缩小字号，保证完整显示在头像左侧
        &.is-long {
          font-size: 16px;
          letter-spacing: -0.5px;
        }
      }
    }
  }

  // ===== 阿拉伯语（RTL）适配 =====
  // 榜单行、我的排名行不镜像：自己的头像固定在最左、CP 在右，与 LTR 一致
  &.is-ar {
    // 行内整体按 LTR 排版：user-left / user-right 的物理位置、love-block 内部（爱心图标+数字）
    // 的方向都不随 RTL 翻转，只有名次标签单独靠右
    .rank-item,
    .rank-mine {
      direction: ltr;
    }
    // 但昵称文本仍按 RTL 排版（阿语从右往左书写）
    .rank-item .user-name,
    .rank-mine .user-name {
      direction: rtl;
    }
    .reward-icon {
      left: auto;
      right: 5px;
    }
    .honour-icon {
      right: auto;
      left: 6px;
    }
    // 我的排名行：只把名次标签挪到右侧，两个头像仍保持自己在左、CP 在右
    .rank-mine {
      .rank-tag {
        left: auto;
        right: 6px;
      }
    }
  }
}
</style>
