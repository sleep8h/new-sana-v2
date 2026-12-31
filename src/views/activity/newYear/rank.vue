<!-- 总榜 -->
<template>
  <div class="rank">
    <!-- 财富值 / 魅力值 -->
    <div class="rank-tabs">
      <div
        v-for="item in tabList"
        :key="item.value"
        :class="['tab-item', { 'tab-item-show': curTab === item.value, 'tab-item-active': activeTab === item.value }]"
        @click="onTabClick(item)"
      >
        {{ item.text }}
      </div>
    </div>

    <div class="rank-desc" v-html="descText"></div>

    <!-- 奖励区 -->
    <div class="rank-panel">
      <div class="rank-panel-title">
        <span>{{ $t("newYear.reward") }}</span>
      </div>
      <!-- 奖励骨架屏 -->
      <div class="reward-list" v-if="loading">
        <div class="reward-item" v-for="n in 4" :key="n">
          <div class="skeleton sk-reward-img"></div>
          <div class="skeleton sk-reward-name"></div>
        </div>
      </div>
      <template v-else>
        <div
          class="arrow arrow-left"
          :class="{ 'arrow-active': activeArrow === 'left' }"
          v-if="showLeftArrow"
          @click="onArrowClick('left')"
        ></div>
        <div
          class="arrow arrow-right"
          :class="{ 'arrow-active': activeArrow === 'right' }"
          v-if="showRightArrow"
          @click="onArrowClick('right')"
        ></div>
        <Swiper
          class="reward-swiper"
          :initial-slide="index"
          :slides-per-view="1"
          :dir="isAr ? 'rtl' : 'ltr'"
          ref="mySwiper"
          :space-between="0"
          @slideChange="onSwiperChange"
          style="height: 100%"
        >
          <SwiperSlide v-for="(item, idx) in rewardSlides" :key="idx">
            <div class="tier-label" :class="'tier-' + Math.min(idx, 3)"></div>
            <div class="reward-list">
              <div class="reward-item" v-for="(items, indexs) in item" :key="indexs">
                <div class="reward-img">
                  <div class="reward-img-box">
                    <img :src="items.rewardUrl" alt="" />
                  </div>
                </div>
                <sanaAutoText class="reward-name">
                  {{ rewardLabel(items) }}
                </sanaAutoText>
              </div>
            </div>
          </SwiperSlide>
        </Swiper>
      </template>
    </div>

    <!-- TOP1 / TOP2 / TOP3 -->
    <div class="rank-podium" :class="isCharm ? 'podium-charm' : 'podium-wealth'">
      <div class="top1">
        <div class="avatar">
          <div class="photo">
            <img v-if="!loading" :src="podiumList[0].avatar" alt="" />
            <div class="skeleton sk-avatar" v-else></div>
          </div>
          <div class="frame"></div>
        </div>
        <div class="nick">
          <span class="skeleton sk-bar" v-if="loading"></span>
          <span class="nick-text" v-else>{{ podiumList[0].nick }}</span>
        </div>
        <div class="value">
          <template v-if="loading">
            <span class="skeleton sk-bar"></span>
          </template>
          <template v-else>
            <img src="@/assets/activity/newYear/rank/icon_coin.png" alt="" />
            <span>{{ formatNumber(podiumList[0].integral) }}</span>
          </template>
        </div>
      </div>

      <div class="top2">
        <div class="avatar">
          <div class="photo">
            <img v-if="!loading" :src="podiumList[1].avatar" alt="" />
            <div class="skeleton sk-avatar" v-else></div>
          </div>
          <div class="frame"></div>
        </div>
        <div class="nick">
          <span class="skeleton sk-bar" v-if="loading"></span>
          <span class="nick-text" v-else>{{ podiumList[1].nick }}</span>
        </div>
        <div class="value">
          <template v-if="loading">
            <span class="skeleton sk-bar"></span>
          </template>
          <template v-else>
            <img src="@/assets/activity/newYear/rank/icon_coin.png" alt="" />
            <span>{{ formatNumber(podiumList[1].integral) }}</span>
          </template>
        </div>
      </div>

      <div class="top3">
        <div class="avatar">
          <div class="photo">
            <img v-if="!loading" :src="podiumList[2].avatar" alt="" />
            <div class="skeleton sk-avatar" v-else></div>
          </div>
          <div class="frame"></div>
        </div>
        <div class="nick">
          <span class="skeleton sk-bar" v-if="loading"></span>
          <span class="nick-text" v-else>{{ podiumList[2].nick }}</span>
        </div>
        <div class="value">
          <template v-if="loading">
            <span class="skeleton sk-bar"></span>
          </template>
          <template v-else>
            <img src="@/assets/activity/newYear/rank/icon_coin.png" alt="" />
            <span>{{ formatNumber(podiumList[2].integral) }}</span>
          </template>
        </div>
      </div>
    </div>

    <!-- 第 4 名及以后 -->
    <div class="rank-list-wrap">
      <div class="rank-list" v-if="loading || rankList.length > 3">
        <div class="rank-item" v-for="(item, idx) in listRows" :key="idx" :class="'row-' + rowStyle(idx)">
          <div class="sort">
            <span class="skeleton sk-sort" v-if="loading"></span>
            <template v-else>{{ item.index === 0 || item.index > 100 ? "99+" : item.index }}</template>
          </div>
          <div class="row-avatar">
            <img v-if="!loading" :src="item.avatar" alt="" />
            <div class="skeleton sk-avatar" v-else></div>
          </div>
          <div class="name">
            <span class="skeleton sk-name" v-if="loading"></span>
            <template v-else>{{ item.nick }}</template>
          </div>
          <div class="value">
            <template v-if="loading">
              <span class="skeleton sk-value"></span>
            </template>
            <template v-else>
              <img src="@/assets/activity/newYear/rank/icon_coin.png" alt="" />
              <span>{{ formatNumber(item.integral) }}</span>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- 我的排名 -->
    <div class="rank-my" v-if="myInfo">
      <div class="sort">
        <span class="skeleton sk-sort" v-if="loading"></span>
        <template v-else>{{ myInfo.index === 0 || myInfo.index > 100 ? "99+" : myInfo.index }}</template>
      </div>
      <div class="row-avatar">
        <img v-if="!loading" :src="myInfo.avatar" alt="" />
        <div class="skeleton sk-avatar" v-else></div>
      </div>
      <div class="name" :class="{ 'name-ar': store.language === 'ar' }">
        <span class="skeleton sk-name" v-if="loading"></span>
        <template v-else>{{ myInfo.nick }}</template>
      </div>
      <div class="value">
        <template v-if="loading">
          <span class="skeleton sk-value"></span>
        </template>
        <template v-else>
          <img src="@/assets/activity/newYear/rank/icon_coin.png" alt="" />
          <span>{{ formatNumber(myInfo.integral) }}</span>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useI18n } from "vue-i18n";
import { showToast } from "vant";
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/swiper-bundle.css";
import { get } from "@/utils/http.js";
import { useMainStore } from "@/pinia/index.js";
import defaultAvatar from "@/assets/common/user-avatar-default.png";

const { t } = useI18n();
const store = useMainStore();
const mySwiper = ref(null);
const index = ref(0);
const curTab = ref(2);
// 魅力榜与财富榜的前三名样式不同
const isCharm = computed(() => curTab.value === 3);
// 阿语环境
const isAr = computed(() => store.language === "ar");
const rewardValue = ref(4);
const tabList = [
  { text: t("newYear.wealth"), value: 2, rewardValue: 4 },
  { text: t("newYear.charm"), value: 3, rewardValue: 5 },
];
const rewardList = ref([]);
const rankList = ref([]);
const myInfo = ref({});
// 前三名占位：没有数据时也展示位置，默认头像 + 昵称占位文案 name + 数值 0
const emptyTop = { avatar: defaultAvatar, nick: "name", integral: 0 };
const podiumList = computed(() => [0, 1, 2].map((i) => rankList.value[i] || emptyTop));
// 榜单 / 奖励加载中展示骨架屏
const loading = ref(true);
const skeletonRows = Array.from({ length: 6 }, (_, i) => i);
// 加载中给 6 行占位，加载完成后展示第 4 名及以后
const listRows = computed(() => (loading.value ? skeletonRows : rankList.value.slice(3)));

// 拉取榜单和奖励，两者都完成后关闭骨架屏
const loadData = async () => {
  loading.value = true;
  await Promise.all([getActivityNewYear2026Rank(), getNewYear2026rankRewards()]);
  loading.value = false;
};

// 点击态动效时长，与样式里的 transition 保持一致：动效播完再执行切换 / 滑动
const PRESS_MS = 140;
// 正在播放点击态的 tab / 箭头
const activeTab = ref(null);
const activeArrow = ref("");
let tabTimer = null;
let arrowTimer = null;

// 点 tab：先播点击态，结束后再切换榜单
const onTabClick = (item) => {
  if (activeTab.value !== null) return;
  activeTab.value = item.value;
  clearTimeout(tabTimer);
  tabTimer = setTimeout(() => {
    activeTab.value = null;
    changeTab(item);
  }, PRESS_MS);
};

// 切换 tab
const changeTab = (item) => {
  rankList.value = [];
  rewardList.value = [];
  curTab.value = item.value;
  rewardValue.value = item.rewardValue;
  index.value = 0;
  loadData();
};

// 第四到第十奖励相同，只保留前四组
const rewardSlides = computed(() => (rewardList.value || []).slice(0, 4));

// 上榜说明文案，语言包里带 <span class="hl"> 标签
const descText = computed(() => (isCharm.value ? t("newYear.rankingRewardTextCharm") : t("newYear.rankingRewardText")));

// 切换 swiper
const onSwiperChange = (swiper) => {
  index.value = swiper.activeIndex;
};

const next = () => {
  if (mySwiper.value && mySwiper.value.$el.swiper) {
    mySwiper.value.$el.swiper.slideNext(300);
  }
};

const last = () => {
  if (mySwiper.value && mySwiper.value.$el.swiper) {
    mySwiper.value.$el.swiper.slidePrev(300);
  }
};

// 阿语下轮播方向翻转：左箭头是下一页，右箭头是上一页
const showLeftArrow = computed(() => (isAr.value ? index.value < rewardSlides.value.length - 1 : index.value > 0));
const showRightArrow = computed(() => (isAr.value ? index.value > 0 : index.value < rewardSlides.value.length - 1));
const onLeftArrow = () => (isAr.value ? next() : last());
const onRightArrow = () => (isAr.value ? last() : next());

// 点奖励箭头：先播点击态，结束后再滑动
const onArrowClick = (dir) => {
  if (activeArrow.value) return;
  activeArrow.value = dir;
  clearTimeout(arrowTimer);
  arrowTimer = setTimeout(() => {
    activeArrow.value = "";
    dir === "left" ? onLeftArrow() : onRightArrow();
  }, PRESS_MS);
};

// 奖励文案：名称*数量，rewardType 11=金币、12=礼物 直接显示数量，其余（钻石）数量后加 D
const COUNT_REWARD_TYPES = [11, 12];
const rewardLabel = (item) => {
  const name = store.language === "ar" ? item.rewardNameAr || item.rewardName : item.rewardName;
  const count = item.rewardValue ?? item.giftNum;
  if (count === undefined || count === null || count === "") return name;
  const unit = COUNT_REWARD_TYPES.includes(Number(item.rewardType)) ? "" : "D";
  return `${name}*${count}${unit}`;
};

// 列表前三条背景依次为金 / 紫 / 蓝，第四条起统一蓝紫
const rowStyle = (idx) => {
  const firstThree = ["gold", "purple", "blue"];
  return firstThree[idx] || "bluepurple";
};

const formatNumber = (num) => {
  if (num === 0) return num;
  const n = Number(num);
  if (n >= 1e9) return (n / 1e9).toFixed(1) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n;
};

// 获取排行榜
const getActivityNewYear2026Rank = async () => {
  try {
    const res = await get("/h5doings/activity/ramadan2026/rank", {
      uid: store.uid,
      size: 100,
      type: curTab.value,
      ticket: store.ticket,
      language: store.language,
    });
    if (res && res.code === 200) {
      rankList.value = res.data.list || [];
      myInfo.value = res.data.self;
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  }
};

// 获取榜单奖励
const getNewYear2026rankRewards = async () => {
  try {
    const res = await get("/h5doings/activity/ramadan2026/rankRewardsV2", {
      uid: store.uid,
      groupType: rewardValue.value,
      ticket: store.ticket,
      language: store.language,
    });
    if (res && res.code === 200) {
      rewardList.value = res.data || [];
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  }
};

onMounted(() => {
  loadData();
});

onUnmounted(() => {
  clearTimeout(tabTimer);
  clearTimeout(arrowTimer);
});
</script>

<style lang="scss" scoped>
.rank {
  width: 100%;
  min-height: 1749px;
  padding-top: 4px;
  padding-bottom: 115px;
  box-sizing: border-box;
  position: relative;

  // 财富值 / 魅力值
  .rank-tabs {
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 7px auto 12.5px;
    gap: -8px;
    .tab-item {
      width: 189px;
      height: 51px;
      background: url("@/assets/activity/newYear/rank/pill_purple_light.png") no-repeat center center;
      background-size: 100% 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      font-weight: bold;
      font-size: 18px;
      line-height: 51px;
      color: #ffffff;
      transition:
        transform 0.14s ease,
        filter 0.14s ease;
      // 点击态：按下缩放并提亮，动效播完由 JS 执行切换
      &.tab-item-active {
        transform: scale(0.92);
        filter: brightness(1.3);
      }
    }
    .tab-item-show {
      background-image: url("@/assets/activity/newYear/rank/pill_purple_deep.png");
      color: #fff;
    }
  }

  // 上榜规则说明
  .rank-desc {
    margin-bottom: 6px;
    width: 100%;
    box-sizing: border-box;
    padding: 0 25px;
    font-size: 18px;
    min-height: 22px;
    line-height: 22px;
    text-align: start;
    color: #ffffff;
    :deep(.hl) {
      font-weight: bold;
      background: linear-gradient(90deg, #b766ff 0%, #6e3d99 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
    }
  }

  // 奖励面板
  .rank-panel {
    position: relative;
    z-index: 2;
    height: 513px;
    background: url("@/assets/activity/newYear/rank/bg_panel.png") no-repeat top center;
    background-size: 100% 100%;
    .rank-panel-title {
      position: absolute;
      top: 14px;
      left: 50%;
      transform: translateX(-50%);
      width: 216px;
      height: 70px;
      line-height: 70px;
      display: flex;
      justify-content: center;
      align-items: center;
      background: url("@/assets/activity/newYear/rank/panel_title.png") no-repeat top center;
      background-size: 100% 100%;
      font-weight: bold;
      font-size: 20px;
      > span {
        background: linear-gradient(90deg, #f0c2ff 0%, #c619ff 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        filter: drop-shadow(0 2px 2px rgba(#000000, 0.55));
      }
    }
    .reward-swiper {
      width: 229px;
      margin: 0 auto;
    }
    .arrow {
      position: absolute;
      top: 226px;
      width: 64px;
      height: 71px;
      background-repeat: no-repeat;
      background-position: center center;
      background-size: 100% 100%;
      z-index: 5;
      transition:
        transform 0.14s ease,
        filter 0.14s ease;
      // 点击态：按下缩放并提亮，动效播完由 JS 执行滑动
      &.arrow-active {
        transform: scale(0.88);
        filter: brightness(1.35);
      }
    }
    .arrow-left {
      left: 14px;
      background-image: url("@/assets/activity/newYear/rank/arrow_left.png");
    }
    .arrow-right {
      right: 14px;
      background-image: url("@/assets/activity/newYear/rank/arrow_right.png");
    }
    .tier-label {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      background-repeat: no-repeat;
      background-position: center center;
      background-size: 100% 100%;
      z-index: 2;
    }
    .tier-0,
    .tier-1,
    .tier-2 {
      top: 85px;
      width: 96px;
      height: 40px;
    }
    .tier-3 {
      top: 75px;
      width: 189px;
      height: 59px;
    }
    .tier-0 {
      background-image: url("@/assets/activity/newYear/rank/label_top1.png");
    }
    .tier-1 {
      background-image: url("@/assets/activity/newYear/rank/label_top2.png");
    }
    .tier-2 {
      background-image: url("@/assets/activity/newYear/rank/label_top3.png");
    }
    .tier-3 {
      background-image: url("@/assets/activity/newYear/rank/label_top4_10.png");
    }
    .reward-list {
      position: absolute;
      top: 144px;
      left: 50%;
      transform: translateX(-50%);
      width: 229px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      .reward-item {
        width: 100px;
        margin-bottom: 9px;
        display: flex;
        flex-direction: column;
        align-items: center;
        .reward-img {
          width: 100px;
          height: 100px;
          background: url("@/assets/activity/newYear/rank/card_reward_bg.png") no-repeat center center;
          background-size: 100% 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          .reward-img-box {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 70px;
            height: 70px;
            > img {
              max-width: 100%;
              max-height: 100%;
              width: auto;
              height: auto;
              object-fit: contain;
            }
          }
        }
        .reward-name {
          margin-top: 9px;
          max-width: 100px;
          height: 22px;
          font-size: 18px;
          line-height: 22px;
          color: #ffffff;
          text-align: center;
        }
      }
    }
  }

  // 财富榜：第一名是描边圆环，二三名共用头像框
  .podium-wealth {
    width: 100%;
    height: 577px;
    background: url("@/assets/activity/newYear/rank/bg_dragon.png") no-repeat center center;
    background-size: 100% 100%;
    margin-top: -117px;
    position: relative;
    .top1 {
      position: absolute;
      width: 348px;
      height: 487px;
      top: 95px;
      left: 7px;
      .avatar {
        position: absolute;
        z-index: 1;
        width: 348px;
        height: 487px;
        .photo {
          position: absolute;
          z-index: 1;
          top: 94px;
          left: 122px;
          width: 122px;
          height: 122px;
          border-radius: 50%;
          overflow: hidden;
          > img {
            width: 100%;
          }
        }
        .frame {
          width: 348px;
          height: 487px;
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          background: url("@/assets/activity/newYear/rank/deco_throne.png") no-repeat center center;
          background-size: 100% 100%;
          z-index: 2;
        }
      }
      .nick {
        position: absolute;
        z-index: 4;
        top: 207px;
        left: 110px;
        width: 144px;
        height: 46px;
        background: url("@/assets/activity/newYear/rank/plate_name_rose.png") no-repeat center center;
        background-size: 100% 100%;
        color: #250000;
        font-size: 18px;
        line-height: 46px;
        display: block;
        text-align: center;
        box-sizing: border-box;
        padding: 0 25px;
        &::before {
          position: absolute;
          z-index: 1;
          content: "";
          // 名次徽标跟随文字方向：阿语（RTL）下自动贴到右侧，与 padding-inline-start 对称
          inset-inline-start: 0;
          top: -4px;
          width: 38px;
          height: 48px;
          background: url("@/assets/activity/newYear/rank/num_1.png") no-repeat center center;
          background-size: 100% 100%;
        }
      }
      .value {
        position: absolute;
        z-index: 3;
        top: 248px;
        left: 112px;
        width: 140px;
        height: 30px;
        background: url("@/assets/activity/newYear/rank/bg_value.png") no-repeat center center;
        background-size: 100% 100%;
        color: #250000;
        font-size: 18px;
        gap: 5px;
        display: flex;
        justify-content: center;
        align-items: center;
        font-weight: normal;
        > img {
          width: 19px;
          height: 17px;
          margin-right: 0;
        }
      }
    }
    .top2,
    .top3 {
      position: absolute;
      top: 365px;
      left: 0;
      width: 190px;
      height: 217px;
      .avatar {
        position: absolute;
        z-index: 1;
        width: 190px;
        height: 152px;
        .photo {
          position: absolute;
          z-index: 1;
          top: 34px;
          left: 50%;
          transform: translateX(-50%);
          width: 92px;
          height: 92px;
          border-radius: 50%;
          overflow: hidden;
          > img {
            width: 100%;
          }
        }
        .frame {
          width: 190px;
          height: 152px;
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          background: url("@/assets/activity/newYear/rank/avatar_frame_wealth_23.png") no-repeat center center;
          background-size: 100% 100%;
          z-index: 2;
        }
      }
      .nick {
        position: absolute;
        z-index: 4;
        top: 121px;
        left: 24px;
        width: 144px;
        height: 46px;
        background: url("@/assets/activity/newYear/rank/plate_name_rose.png") no-repeat center center;
        background-size: 100% 100%;
        color: #250000;
        font-size: 18px;
        line-height: 46px;
        display: block;
        text-align: center;
        box-sizing: border-box;
        padding: 0 25px;
        &::before {
          position: absolute;
          content: "";
          // 名次徽标跟随文字方向：阿语（RTL）下自动贴到右侧，与 padding-inline-start 对称
          inset-inline-start: 0;
          top: -4px;
          width: 38px;
          height: 48px;
          background: url("@/assets/activity/newYear/rank/num_2.png") no-repeat center center;
          background-size: 100% 100%;
        }
      }
      .value {
        position: absolute;
        z-index: 3;
        top: 166px;
        left: 22px;
        width: 140px;
        height: 30px;
        color: #ffffff;
        font-size: 18px;
        gap: 5px;
        display: flex;
        justify-content: center;
        align-items: center;
        font-weight: normal;
        > img {
          width: 19px;
          height: 17px;
          margin-right: 0;
        }
      }
    }
    .top3 {
      position: absolute;
      left: auto;
      right: 0;
      .nick {
        &::before {
          background: url("@/assets/activity/newYear/rank/num_3.png") no-repeat center center;
          background-size: 100% 100%;
        }
      }
    }
  }

  // 魅力榜：前三名各有独立头像框，配圣殿背景
  .podium-charm {
    width: 100%;
    height: 667px;
    background-image: url("@/assets/activity/newYear/rank/bg_top3_charm.png");
    background-size: 100% 100%;
    margin-top: -140px;
    position: relative;
    .top1 {
      position: absolute;
      width: 234px;
      height: 255px;
      top: 119px;
      left: 50%;
      transform: translateX(-50%);
      .avatar {
        position: absolute;
        z-index: 1;
        width: 234px;
        height: 255px;
        .photo {
          position: absolute;
          z-index: 1;
          top: 42px;
          left: 50%;
          transform: translateX(-50%);
          width: 115px;
          height: 115px;
          border-radius: 50%;
          overflow: hidden;
          > img {
            width: 100%;
          }
        }
        .frame {
          width: 234px;
          height: 255px;
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          background: url("@/assets/activity/newYear/rank/avatar_frame_charm_1.png") no-repeat center center;
          background-size: 100% 100%;
          z-index: 2;
        }
      }
      .nick {
        position: absolute;
        z-index: 4;
        top: 170px;
        left: 50%;
        transform: translateX(-50%);
        width: 144px;
        height: 46px;
        color: #250000;
        font-size: 18px;
        line-height: 46px;
        display: block;
        text-align: center;
        box-sizing: border-box;
        padding: 0 20px;
        &::before {
          position: absolute;
          content: "";
          // 名次徽标跟随文字方向：阿语（RTL）下自动贴到右侧，与 padding-inline-start 对称
          inset-inline-start: -15px;
          top: -4px;
          width: 38px;
          height: 48px;
          background: url("@/assets/activity/newYear/rank/num_1.png") no-repeat center center;
          background-size: 100% 100%;
        }
      }
      .value {
        position: absolute;
        z-index: 3;
        top: 220px;
        left: 50%;
        transform: translateX(-50%);
        width: 150px;
        height: 30px;
        color: #250000;
        font-size: 18px;
        gap: 5px;
        display: flex;
        justify-content: center;
        align-items: center;
        font-weight: normal;
        > img {
          width: 19px;
          height: 17px;
          margin-right: 0;
        }
      }
    }
    .top2,
    .top3 {
      position: absolute;
      top: 394px;
      left: 0;
      width: 183px;
      height: 215px;
      .avatar {
        position: absolute;
        z-index: 1;
        width: 183px;
        height: 215px;
        .photo {
          position: absolute;
          z-index: 1;
          top: 50px;
          left: 50%;
          transform: translateX(-50%);
          width: 116px;
          height: 116px;
          border-radius: 50%;
          overflow: hidden;
          > img {
            width: 100%;
          }
        }
        .frame {
          width: 183px;
          height: 215px;
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          background: url("@/assets/activity/newYear/rank/avatar_frame_charm_2.png") no-repeat center center;
          background-size: 100% 100%;
          z-index: 2;
        }
      }
      .nick {
        position: absolute;
        z-index: 4;
        top: 132px;
        left: 20px;
        width: 144px;
        height: 45px;
        color: #250000;
        font-size: 18px;
        line-height: 45px;
        display: block;
        text-align: center;
        box-sizing: border-box;
        padding: 0 20px;
        &::before {
          position: absolute;
          content: "";
          // 名次徽标跟随文字方向：阿语（RTL）下自动贴到右侧，与 padding-inline-start 对称
          inset-inline-start: -15px;
          top: -4px;
          width: 38px;
          height: 48px;
          background: url("@/assets/activity/newYear/rank/num_2.png") no-repeat center center;
          background-size: 100% 100%;
        }
        .nick-text {
          width: 100%;
        }
      }
      .value {
        position: absolute;
        z-index: 3;
        top: 182px;
        left: 15px;
        width: 144px;
        height: 30px;
        color: #ffffff;
        font-size: 18px;
        gap: 5px;
        display: flex;
        justify-content: center;
        align-items: center;
        font-weight: normal;
        > img {
          width: 19px;
          height: 17px;
          margin-right: 0;
        }
      }
    }
    .top3 {
      position: absolute;
      left: auto;
      right: 0;
      .avatar {
        .frame {
          background: url("@/assets/activity/newYear/rank/avatar_frame_charm_3.png") no-repeat center center;
          background-size: 100% 100%;
        }
      }
      .nick {
        &::before {
          background: url("@/assets/activity/newYear/rank/num_3.png") no-repeat center center;
          background-size: 100% 100%;
        }
      }
    }
  }

  // 前三名昵称：单行显示，超出裁切
  .rank-podium .nick {
    // 裁切只放在内层文字上，容器保持可见，避免把名次徽标（num_x）一起裁掉
    overflow: visible;
    // 名次徽标固定在下层
    &::before {
      z-index: 0;
    }
    // 昵称文字压在名次徽标（::before）之上
    > .nick-text {
      position: relative;
      z-index: 3;
      display: block;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  // 第 4 名及以后
  .rank-list-wrap {
    margin-top: 0px;
  }
  .rank-item,
  .rank-my {
    width: 100%;
    height: 115px;
    margin: 0 auto;
    box-sizing: border-box;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    background-repeat: no-repeat;
    background-position: center center;
    background-size: 100% 100%;
    padding-inline-start: 12px;
    padding-inline-end: 17px;
    .sort {
      width: 44px;
      flex-shrink: 0;
      font-weight: bold;
      font-size: 24px;
      line-height: 34px;
      text-align: center;
      background: linear-gradient(180deg, #37006c 0%, #420072 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      direction: ltr;
    }
    .row-avatar {
      position: relative;
      width: 92px;
      height: 92px;
      flex-shrink: 0;
      margin-inline-start: 6px;
      > img {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 68px;
        height: 68px;
        border-radius: 50%;
        object-fit: cover;
      }
      // 头像框放在伪元素上并压到头像之上，避免被头像盖住
      &::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 2;
        background: url("@/assets/activity/newYear/rank/avatar_ring.png") no-repeat center center;
        background-size: 100% 100%;
        pointer-events: none;
      }
    }
    .name {
      flex: 1;
      min-width: 0;
      margin-inline-start: 4px;
      font-size: 18px;
      color: #250000;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      text-align: start;
    }
    .value {
      width: 85px;
      flex-shrink: 0;
      display: flex;
      justify-content: flex-start;
      align-items: center;
      font-weight: bold;
      font-size: 18px;
      color: #250000;
      > img {
        width: 26px;
        height: 25px;
        margin-inline-end: 4px;
      }
    }
  }
  .rank-item {
    margin-bottom: 9px;
  }
  .row-gold {
    background-image: url("@/assets/activity/newYear/rank/row_gold.png");
    .sort {
      background: linear-gradient(180deg, #5c3a00 0%, #c27b00 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
  }
  .row-purple {
    background-image: url("@/assets/activity/newYear/rank/row_purple.png");
    .sort {
      background: linear-gradient(180deg, #37006c 0%, #420072 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
  }
  .row-blue {
    background-image: url("@/assets/activity/newYear/rank/row_blue.png");
    .sort {
      background: linear-gradient(180deg, #37006c 0%, #420072 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
  }
  .row-bluepurple {
    background-image: url("@/assets/activity/newYear/rank/row_bluepurple.png");
  }
  .rank-my {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    margin: 0 auto;
    z-index: 10;
    background-image: url("@/assets/activity/newYear/rank/row_wide_purple.png");
    background-size: 425px 115px;
    .sort {
      width: 56px;
    }
  }

  // 阿语（RTL）下财富榜 / 魅力榜的第二、第三名左右位置互换
  html[dir="rtl"] & {
    .podium-wealth,
    .podium-charm {
      .top2 {
        left: auto;
        right: 0;
      }
      .top3 {
        right: auto;
        left: 0;
      }
    }
  }

  // 骨架屏
  .skeleton {
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.1) 25%,
      rgba(255, 255, 255, 0.28) 37%,
      rgba(255, 255, 255, 0.1) 63%
    );
    background-size: 400% 100%;
    animation: skeleton-shimmer 1.4s ease infinite;
    border-radius: 6px;
  }
  // 前三名头像占位
  .photo > .sk-avatar {
    width: 100%;
    height: 100%;
    border-radius: 50%;
  }
  // 前三名昵称 / 星光值占位
  .nick > .sk-bar {
    display: block;
    width: 72%;
    height: 12px;
    margin: 0 auto;
    position: relative;
    top: calc(50% - 6px);
  }
  .value > .sk-bar,
  .value > .sk-value {
    width: 72%;
    height: 12px;
  }
  // 奖励卡片占位
  .sk-reward-img {
    width: 100px;
    height: 100px;
    border-radius: 12px;
  }
  .sk-reward-name {
    width: 70px;
    height: 14px;
    margin-top: 9px;
    border-radius: 7px;
  }
  // 列表 / 我的排名占位
  .sort > .sk-sort {
    display: block;
    width: 24px;
    height: 22px;
    margin: 0 auto;
  }
  .row-avatar > .sk-avatar {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 68px;
    height: 68px;
    border-radius: 50%;
  }
  .name > .sk-name {
    display: block;
    width: 60%;
    height: 14px;
    border-radius: 7px;
  }
}

@keyframes skeleton-shimmer {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}
</style>
