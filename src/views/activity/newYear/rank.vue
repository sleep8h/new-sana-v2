<!-- 总榜 -->
<template>
  <div class="rank">
    <!-- 财富值 / 魅力值 -->
    <div class="rank-tabs">
      <div
        v-for="item in tabList"
        :key="item.value"
        :class="['tab-item', { 'tab-item-show': curTab === item.value }]"
        @click="changeTab(item)"
      >
        {{ item.text }}
      </div>
    </div>

    <div class="rank-desc" v-html="descText"></div>

    <!-- 奖励区 -->
    <div class="rank-panel">
      <div class="rank-panel-title">
        <span>{{ $t("newYear.rankingReward") }}</span>
      </div>
      <div
        class="arrow arrow-left"
        v-if="showLeftArrow"
        @click="onLeftArrow"
      ></div>
      <div
        class="arrow arrow-right"
        v-if="showRightArrow"
        @click="onRightArrow"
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
            <div
              class="reward-item"
              v-for="(items, indexs) in item"
              :key="indexs"
            >
              <div class="reward-img">
                <div class="reward-img-box">
                  <img :src="items.rewardUrl" alt="" />
                </div>
              </div>
              <sanaAutoText class="reward-name">
                {{
                  `${store.language === "ar" ? items.rewardNameAr : items.rewardName} ${items.rewardValue ? " * " + items.rewardValue : ""}`
                }}
              </sanaAutoText>
            </div>
          </div>
        </SwiperSlide>
      </Swiper>
    </div>

    <!-- TOP1 / TOP2 / TOP3 -->
    <div
      class="rank-podium"
      :class="isCharm ? 'podium-charm' : 'podium-wealth'"
    >
      <div class="top1" v-if="rankList.length > 0">
        <div class="avatar">
          <div class="photo"><img :src="rankList[0].avatar" alt="" /></div>
          <div class="frame"></div>
        </div>
        <div class="nick">{{ rankList[0].nick }}</div>
        <div class="value">
          <img src="@/assets/activity/newYear/rank/icon_coin.png" alt="" />
          <span>{{ formatNumber(rankList[0].integral) }}</span>
        </div>
      </div>

      <div class="top2" v-if="rankList.length > 1">
        <div class="avatar">
          <div class="photo"><img :src="rankList[1].avatar" alt="" /></div>
          <div class="frame"></div>
        </div>
        <div class="nick">{{ rankList[1].nick }}</div>
        <div class="value">
          <img src="@/assets/activity/newYear/rank/icon_coin.png" alt="" />
          <span>{{ formatNumber(rankList[1].integral) }}</span>
        </div>
      </div>

      <div class="top3" v-if="rankList.length > 2">
        <div class="avatar">
          <div class="photo"><img :src="rankList[2].avatar" alt="" /></div>
          <div class="frame"></div>
        </div>
        <div class="nick">{{ rankList[2].nick }}</div>
        <div class="value">
          <img src="@/assets/activity/newYear/rank/icon_coin.png" alt="" />
          <span>{{ formatNumber(rankList[2].integral) }}</span>
        </div>
      </div>
    </div>

    <!-- 第 4 名及以后 -->
    <div class="rank-list-wrap">
      <div class="rank-list" v-if="rankList.length > 3">
        <div
          class="rank-item"
          v-for="(item, idx) in rankList.slice(3)"
          :key="idx"
          :class="'row-' + rowStyle(idx)"
        >
          <div class="sort">{{ item.index === 0 ? "99+" : item.index }}</div>
          <div class="row-avatar">
            <img :src="item.avatar" alt="" />
          </div>
          <div class="name" :class="{ 'name-ar': store.language === 'ar' }">
            {{ item.nick }}
          </div>
          <div class="value">
            <img src="@/assets/activity/newYear/rank/icon_coin.png" alt="" />
            <span>{{ formatNumber(item.integral) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 我的排名 -->
    <div class="rank-my" v-if="myInfo">
      <div class="sort">{{ myInfo.index === 0 ? "99+" : myInfo.index }}</div>
      <div class="row-avatar">
        <img :src="myInfo.avatar" alt="" />
      </div>
      <div class="name" :class="{ 'name-ar': store.language === 'ar' }">
        {{ myInfo.nick }}
      </div>
      <div class="value">
        <img src="@/assets/activity/newYear/rank/icon_coin.png" alt="" />
        <span>{{ formatNumber(myInfo.integral) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { showToast } from "vant";
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/swiper-bundle.css";
import { get } from "@/utils/http.js";
import { useMainStore } from "@/pinia/index.js";
import defaultAvatar from "@/assets/common/user-avatar-default.png";

// 榜单假数据开关：true 时排行榜不调接口，奖励始终走接口
const USE_MOCK = true;
const MOCK_RANK = Array.from({ length: 12 }, (_, i) => ({
  index: i + 1,
  avatar: defaultAvatar,
  nick: `Rose&Jack ${String(i + 1).padStart(2, "0")}`,
  integral: [
    999999, 888888, 777777, 666666, 555555, 444444, 333333, 222222, 111111,
    99999, 8888, 666,
  ][i],
}));
const MOCK_ME = {
  index: 23,
  avatar: defaultAvatar,
  nick: "My Nickname",
  integral: 520500,
};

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

// 切换 tab
const changeTab = (item) => {
  rankList.value = [];
  rewardList.value = [];
  curTab.value = item.value;
  rewardValue.value = item.rewardValue;
  index.value = 0;
  if (USE_MOCK) {
    loadMockRank();
  } else {
    getActivityNewYear2026Rank();
  }
  getNewYear2026rankRewards();
};

// 榜单假数据
const loadMockRank = () => {
  rankList.value = MOCK_RANK;
  myInfo.value = MOCK_ME;
};

// 第四到第十奖励相同，只保留前四组
const rewardSlides = computed(() => (rewardList.value || []).slice(0, 4));

// 上榜说明文案，语言包里带 <span class="hl"> 标签
const descText = computed(() =>
  isCharm.value
    ? t("newYear.rankingRewardTextCharm")
    : t("newYear.rankingRewardText"),
);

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
const showLeftArrow = computed(() =>
  isAr.value ? index.value < rewardSlides.value.length - 1 : index.value > 0,
);
const showRightArrow = computed(() =>
  isAr.value ? index.value > 0 : index.value < rewardSlides.value.length - 1,
);
const onLeftArrow = () => (isAr.value ? next() : last());
const onRightArrow = () => (isAr.value ? last() : next());

// 第 4 名金色，之后按紫 / 蓝 / 蓝紫轮换
const rowStyle = (idx) => {
  if (idx === 0) return "gold";
  const cycle = ["purple", "blue", "bluepurple"];
  return cycle[(idx - 1) % 3];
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
  if (USE_MOCK) {
    loadMockRank();
  } else {
    getActivityNewYear2026Rank();
  }
  getNewYear2026rankRewards();
});
</script>

<style lang="scss" scoped>
.rank {
  width: 100%;
  min-height: 1749px;
  padding-top: 4px;
  padding-bottom: 102px;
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
      background: url("@/assets/activity/newYear/rank/pill_purple_light.png")
        no-repeat center center;
      background-size: 100% 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      font-weight: bold;
      font-size: 22px;
      line-height: 51px;
      color: #ffffff;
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
    background: url("@/assets/activity/newYear/rank/bg_panel.png") no-repeat top
      center;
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
      background: url("@/assets/activity/newYear/rank/panel_title.png")
        no-repeat top center;
      background-size: 100% 100%;
      font-weight: bold;
      font-size: 22px;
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
          background: url("@/assets/activity/newYear/rank/card_reward_bg.png")
            no-repeat center center;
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
    background: url("@/assets/activity/newYear/rank/bg_dragon.png") no-repeat
      center center;
    background-size: 100% 100%;
    margin-top: -117px;
    position: relative;
    .top1 {
      position: absolute;
      width: 348px;
      height: 487px;
      top: 95px;
      left: 13px;
      right: 13px;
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
          background: url("@/assets/activity/newYear/rank/deco_throne.png")
            no-repeat center center;
          background-size: 100% 100%;
          z-index: 2;
        }
      }
      .nick {
        position: absolute;
        z-index: 2;
        top: 207px;
        left: 110px;
        width: 144px;
        height: 46px;
        background: url("@/assets/activity/newYear/rank/plate_name_rose.png")
          no-repeat center center;
        background-size: 100% 100%;
        color: #250000;
        font-size: 18px;
        line-height: 46px;
        display: block;
        text-align: center;
        box-sizing: border-box;
        padding-inline-start: 35px;
        &::before {
          position: absolute;
          content: "";
          left: 0;
          top: -4px;
          width: 38px;
          height: 48px;
          background: url("@/assets/activity/newYear/rank/num_1.png") no-repeat
            center center;
          background-size: 100% 100%;
        }
      }
      .value {
        position: absolute;
        z-index: 3;
        top: 246px;
        left: 112px;
        width: 140px;
        height: 30px;
        background: url("@/assets/activity/newYear/rank/bg_value.png") no-repeat
          center center;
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
          background: url("@/assets/activity/newYear/rank/avatar_frame_wealth_23.png")
            no-repeat center center;
          background-size: 100% 100%;
          z-index: 2;
        }
      }
      .nick {
        position: absolute;
        z-index: 2;
        top: 121px;
        left: 110px;
        width: 144px;
        height: 46px;
        background: url("@/assets/activity/newYear/rank/plate_name_rose.png")
          no-repeat center center;
        background-size: 100% 100%;
        color: #250000;
        font-size: 18px;
        line-height: 46px;
        display: block;
        text-align: center;
        box-sizing: border-box;
        padding-inline-start: 35px;
        &::before {
          position: absolute;
          content: "";
          left: 0;
          top: -4px;
          width: 38px;
          height: 48px;
          background: url("@/assets/activity/newYear/rank/num_1.png") no-repeat
            center center;
          background-size: 100% 100%;
        }
      }
      .value {
        position: absolute;
        z-index: 3;
        top: 246px;
        left: 112px;
        width: 140px;
        height: 30px;
        background: url("@/assets/activity/newYear/rank/bg_value.png") no-repeat
          center center;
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
    .top3 {
      position: absolute;
      left: auto;
      right: 0;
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
    .avatar-1 {
      left: 70px;
      top: 111px;
      width: 234px;
      height: 253px;
      position: absolute;
      top: 95px;
      left: 13px;
      right: 13px;
      .frame {
        background-image: url("@/assets/activity/newYear/rank/avatar_frame_charm_1.png");
      }
      .photo {
        left: 62px;
        top: 44px;
        width: 109px;
        height: 109px;
      }
    }
    .avatar-2 {
      left: 0;
      top: 280px;
      width: 183px;
      height: 212px;
      .frame {
        background-image: url("@/assets/activity/newYear/rank/avatar_frame_charm_2.png");
      }
      .photo {
        left: 49px;
        top: 49px;
        width: 84px;
        height: 84px;
      }
    }
    .avatar-3 {
      left: 191px;
      top: 280px;
      width: 183px;
      height: 214px;
      .frame {
        background-image: url("@/assets/activity/newYear/rank/avatar_frame_charm_3.png");
      }
      .photo {
        left: 48px;
        top: 49px;
        width: 86px;
        height: 86px;
      }
    }
  }

  // 前三名昵称：单行显示，超出裁切
  .rank-podium .nick {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  // 第 4 名及以后
  .rank-list-wrap {
    margin-top: -46px;
  }
  .rank-item,
  .rank-my {
    width: 374px;
    height: 102px;
    margin: 0 auto;
    padding: 0 6px;
    box-sizing: border-box;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    background-repeat: no-repeat;
    background-position: center center;
    background-size: 100% 100%;
    .sort {
      width: 32px;
      flex-shrink: 0;
      font-weight: bold;
      font-size: 26px;
      line-height: 1;
      color: #4a0f8a;
      text-align: center;
    }
    .row-avatar {
      position: relative;
      width: 93px;
      height: 90px;
      flex-shrink: 0;
      margin-left: 4px;
      background: url("@/assets/activity/newYear/rank/avatar_ring.png")
        no-repeat center center;
      background-size: 100% 100%;
      > img {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 74px;
        height: 74px;
        border-radius: 50%;
        object-fit: cover;
      }
    }
    .name {
      flex: 1;
      min-width: 0;
      margin-left: 8px;
      font-weight: bold;
      font-size: 19px;
      color: #33074f;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      text-align: left;
    }
    .name-ar {
      direction: rtl;
      text-align: right;
    }
    .value {
      width: 100px;
      flex-shrink: 0;
      display: flex;
      justify-content: flex-start;
      align-items: center;
      font-weight: bold;
      font-size: 19px;
      color: #33074f;
      > img {
        width: 28px;
        height: 27px;
        margin-right: 4px;
      }
    }
  }
  .rank-item {
    margin-bottom: 9px;
  }
  .row-gold {
    background-image: url("@/assets/activity/newYear/rank/row_gold.png");
  }
  .row-purple {
    background-image: url("@/assets/activity/newYear/rank/row_purple.png");
  }
  .row-blue {
    background-image: url("@/assets/activity/newYear/rank/row_blue.png");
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
  }
}
</style>
