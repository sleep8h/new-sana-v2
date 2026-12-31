<!-- 新年祈福 -->
<template>
  <div class="blessing" :class="{ 'is-ar': store.language === 'ar' }">
    <!-- 活动礼物 -->
    <div class="event-gift">
      <div class="title">
        <span>{{ $t("newYear.eventGift") }}</span>
      </div>
      <div class="text">{{ $t("newYear.pointConversionRate") }}</div>
      <div class="event-gift-list">
        <!-- 骨架屏 -->
        <template v-if="eventGiftLoading">
          <div class="item" v-for="n in 3" :key="n">
            <div class="gift-img">
              <div class="skeleton skeleton-gift"></div>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="item" v-for="item in eventGiftList" :key="item.rewardUrl">
            <div class="lucky" v-if="item.luckyGift"></div>
            <div class="gift-img">
              <img :src="item.rewardUrl" alt="" />
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- 新年祈福 -->
    <div class="prayers">
      <div class="title">
        <span>{{ $t("newYear.newYearPrayers") }}</span>
      </div>
      <div class="prayer-reward">
        <div class="text">
          <span>{{ $t("newYear.prayerReward") }}</span>
        </div>
        <div class="list">
          <!-- 骨架屏 -->
          <template v-if="prayerLoading">
            <div class="item" v-for="n in 4" :key="n">
              <div class="prayers-img">
                <div class="skeleton skeleton-reward"></div>
              </div>
            </div>
          </template>
          <template v-else>
            <div class="item" v-for="item in prayerRewardList" :key="item.rewardUrl">
              <div class="prayers-img">
                <img :src="item.rewardUrl" alt="" />
              </div>
            </div>
          </template>
        </div>
        <img
          class="right-icon"
          :class="{ 'left-icon': store.language === 'ar', 'right-icon-active': arrowPressed }"
          src="@/assets/activity/newYear/blessing/right.png"
          alt=""
          @click="onArrowClick"
          @animationend="onArrowAnimEnd"
        />
      </div>
      <!-- 弹幕 -->
      <div class="barrage">
        <vue-danmaku
          v-model:danmus="barrageInfo.barrageList"
          style="height: 271px"
          :speeds="barrageSpeeds"
          :mirror="store.language === 'ar'"
          :debounce="2200"
          :channels="5"
          :right="40"
          :loop="true"
          :randomChannel="true"
        >
          <template #danmu="{ index, danmu }">
            <div class="barrage-item" :class="{ 'barrage-item-ar': store.language === 'ar' }">
              <div class="avatar">
                <img :src="danmu.avatar" alt="" />
              </div>
              <div :class="'level' + danmu.level">
                <div>{{ barrageText(danmu) }}</div>
                <img v-if="danmu.level === 10" src="@/assets/activity/newYear/blessing/multiplex10.png" alt="" />
              </div>
            </div>
          </template>
        </vue-danmaku>
      </div>
      <div
        class="btn-record"
        :class="{ 'btn-press': activeBtn === 'record' }"
        @click="btnPress('record', openRecord)"
        @animationend="onBtnAnimEnd"
      >
        {{ $t("newYear.record") }}
      </div>
      <div class="btn">
        <div
          :class="[{ 'button-disabled': barrageInfo.pointBalance < 40000 }, 'time1', { 'btn-press': activeBtn === 'one' }]"
          @click="btnPress('one', () => draw(1))"
          @animationend="onBtnAnimEnd"
        >
          <span class="times">{{ $t("newYear.time1") }}</span>
          <span class="number">{{ $t("newYear.points", { number: 40000 }) }}</span>
        </div>
        <div
          :class="[{ 'button-disabled': barrageInfo.pointBalance < 400000 }, 'time10', { 'btn-press': activeBtn === 'ten' }]"
          @click="btnPress('ten', () => draw(10))"
          @animationend="onBtnAnimEnd"
        >
          <span class="times">{{ $t("newYear.time10") }}</span>
          <span class="number">{{ $t("newYear.points", { number: 400000 }) }}</span>
        </div>
      </div>
      <div class="my-points">{{ $t("newYear.myPointsNumber", { number: barrageInfo.pointBalance }) }}</div>
    </div>

    <!-- 新年祈福日排名 -->
    <div class="ranking">
      <div class="title">
        <span>{{ $t("newYear.prayerDayRanking") }}</span>
      </div>
      <div
        class="btn-reward"
        :class="{ 'btn-press': activeBtn === 'reward' }"
        @click="btnPress('reward', () => (rankRewardShow = true))"
        @animationend="onBtnAnimEnd"
      >
        {{ $t("newYear.reward") }}
      </div>
      <!-- 日榜骨架屏 -->
      <div class="rank-list" v-if="rankLoading">
        <div class="rank-skeleton">
          <div class="sk-top">
            <div class="sk-top-item" v-for="n in 3" :key="n">
              <div class="skeleton sk-top-avatar"></div>
              <div class="skeleton sk-top-name"></div>
              <div class="skeleton sk-top-points"></div>
            </div>
          </div>
          <div class="sk-row" v-for="n in 5" :key="n">
            <div class="skeleton sk-sort"></div>
            <div class="skeleton sk-avatar"></div>
            <div class="skeleton sk-name"></div>
            <div class="skeleton sk-points"></div>
          </div>
        </div>
      </div>
      <div class="rank-list" v-else>
        <div class="top">
          <div class="top1">
            <img class="avatar-img" :src="podiumList[0].avatar" alt="" />
            <div class="avatar"></div>
            <div class="name text-line-hide">{{ podiumList[0].nick }}</div>
            <div class="points">
              <span class="points-num">{{ formatPoints(podiumList[0].integral) }}</span>
              <span class="points-label">{{ $t("newYear.pointsLabel") }}</span>
            </div>
          </div>
          <div class="top2">
            <img class="avatar-img" :src="podiumList[1].avatar" alt="" />
            <div class="avatar"></div>
            <div class="name text-line-hide">{{ podiumList[1].nick }}</div>
            <div class="points">
              <span class="points-num">{{ formatPoints(podiumList[1].integral) }}</span>
              <span class="points-label">{{ $t("newYear.pointsLabel") }}</span>
            </div>
          </div>
          <div class="top3">
            <img class="avatar-img" :src="podiumList[2].avatar" alt="" />
            <div class="avatar"></div>
            <div class="name text-line-hide">{{ podiumList[2].nick }}</div>
            <div class="points">
              <span class="points-num">{{ formatPoints(podiumList[2].integral) }}</span>
              <span class="points-label">{{ $t("newYear.pointsLabel") }}</span>
            </div>
          </div>
        </div>
        <div class="list">
          <div class="item" v-for="(item, index) in rankList.slice(3)" :key="index">
            <div class="sort">{{ item.index === 0 || item.index > 100 ? "99+" : item.index }}</div>
            <div class="avatar">
              <img class="avatar-img" :src="item.avatar" alt="" />
            </div>
            <div class="name text-line-hide">{{ item.nick }}</div>
            <div class="points">
              <span class="points-num">{{ formatPoints(item.integral) }}</span>
              <span class="points-label">{{ $t("newYear.pointsLabel") }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 我的排名（与日榜同级）：没有自己的排名数据就不展示 -->
    <div class="my-rank" v-if="myInfo && myInfo.nick">
      <div class="sort">{{ myInfo.index === 0 || myInfo.index > 100 ? "99+" : myInfo.index }}</div>
      <div class="avatar">
        <img class="avatar-img" :src="myInfo.avatar" alt="" />
      </div>
      <div class="name text-line-hide" :class="{ 'name-left': store.language === 'ar' }">{{ myInfo.nick }}</div>
      <div class="points">
        <span class="points-num">{{ formatPoints(myInfo.integral) }}</span>
        <span class="points-label">{{ $t("newYear.pointsLabel") }}</span>
      </div>
    </div>
    <!-- 全部祈福奖励弹窗 -->
    <prayerReward v-model:isShow="prayerRewardShow" @close="prayerRewardShow = false" :list="prayerRewardList" />
    <!-- 祈福榜单奖励 -->
    <rankReward
      v-model:isShow="rankRewardShow"
      @close="rankRewardShow = false"
      :list="dayRankRewardList"
      :loading="rankRewardLoading"
    />
    <!-- 积分不足提示弹窗 -->
    <tipToast v-model:isShow="tipShow" :content="$t('newYear.tip')" @close="tipShow = false" />
    <!-- 抽奖记录暂无记录弹窗 -->
    <tipToast v-model:isShow="tipShow1" :content="$t('newYear.tip1')" @close="tipShow1 = false" />
    <!-- 选择祈福文案1/10次弹窗 -->
    <prayerText
      v-model:isShow="prayerTextShow"
      @close="prayerTextShow = false"
      :type="prayerType"
      @confirm="prayerConfirm"
    />
    <!-- 祈福奖励弹窗 1次 -->
    <prayerReward1 v-model:isShow="prayerReward1Show" @close="prayerReward1Show = false" :list="prayerRewardList1" />
    <!-- 祈福奖励弹窗 10次 -->
    <prayerReward10
      v-model:isShow="prayerReward10Show"
      @close="prayerReward10Show = false"
      :list="prayerRewardList10"
    />
    <!-- 祈福记录 -->
    <record v-model:isShow="recordShow" @close="recordShow = false" :list="barrageInfo.drawHistory" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useI18n } from "vue-i18n";
import { showToast } from "vant";
import vueDanmaku from "vue-danmaku";
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/swiper-bundle.css";
import { get, postFormData } from "@/utils/http.js";
import { useMainStore } from "@/pinia/index.js";
import defaultAvatar from "@/assets/common/user-avatar-default.png";
// 积分不足提示弹窗
import tipToast from "@/views/activity/newYear/components/tipToast.vue";
// 全部祈福奖励弹窗
import prayerReward from "@/views/activity/newYear/components/prayerReward.vue";
// 祈福1次弹窗
import prayerReward1 from "@/views/activity/newYear/components/prayerReward1.vue";
// 祈福10次弹窗
import prayerReward10 from "@/views/activity/newYear/components/prayerReward10.vue";
// 选择祈福文案1次或者10次
import prayerText from "@/views/activity/newYear/components/prayerText.vue";
// 祈福记录
import record from "@/views/activity/newYear/components/record.vue";
// 祈福榜单奖励
import rankReward from "@/views/activity/newYear/components/rankReward.vue";
import { Barrage } from "vant";
// 定义emit
const emit = defineEmits(["timeChange"]);

const { t } = useI18n();
const store = useMainStore();
const rankList = ref([]);
const myInfo = ref({});
// 日榜加载中展示骨架屏
const rankLoading = ref(true);
// 前三名占位：没有数据时也展示位置，默认头像 + 昵称占位文案 name + 数值 0
const emptyTop = { avatar: defaultAvatar, nick: "name", integral: 0 };
const podiumList = computed(() => [0, 1, 2].map((i) => rankList.value[i] || emptyTop));

// 积分数值格式化：1000 → 1K、1000000 → 1M、1000000000 → 1B
// 保留两位小数，直接截断不四舍五入，末尾多余的 0 去掉（1.20 → 1.2）
const formatPoints = (val) => {
  const num = Number(val) || 0;
  const units = [
    { value: 1000000000, suffix: "B" },
    { value: 1000000, suffix: "M" },
    { value: 1000, suffix: "K" },
  ];
  for (const unit of units) {
    if (num >= unit.value) {
      const truncated = Math.floor((num / unit.value) * 100) / 100;
      return `${truncated}${unit.suffix}`;
    }
  }
  return String(num);
};
const barrageInfo = ref({
  barrageList: [],
  barrageTextsAr: [],
  barrageTextsEn: [],
  drawHistory: [],
  pointBalance: 0,
  uid: null,
});
// 弹幕速度：每条弹幕插入时读取当前值，定时随机波动制造快慢差异
const barrageSpeeds = ref(48);
let barrageSpeedsTimer = null;
// 自己发送的弹幕（文案取自自己选择的祈福文案）
const myBarrage = ref(null);

// 弹幕文案：按接口返回的文案索引映射到祈福弹窗的文案列表，没有索引时回退接口文案
const barrageText = (danmu) => {
  const idx = Number(danmu.index);
  if (idx >= 1 && idx <= 5) return t(`newYear.blessingSendText${idx}`);
  return store.language === "ar" ? danmu.ar : danmu.en;
};
const prayerType = ref(1);
const eventGiftList = ref([]);
const prayerRewardList = ref([]);
// 活动礼物 / 祈福奖励加载中展示骨架屏
const eventGiftLoading = ref(true);
const prayerLoading = ref(true);
const dayRankRewardList = ref([]);
// 日榜奖励（Ranking Reward 弹窗）加载中展示骨架屏
const rankRewardLoading = ref(true);
const prayerRewardList1 = ref([]);
const prayerRewardList10 = ref([]);
const tipShow = ref(false);
const tipShow1 = ref(false);
const prayerRewardShow = ref(false);
const prayerReward1Show = ref(false);
const prayerReward10Show = ref(false);
const prayerTextShow = ref(false);
const recordShow = ref(false);
const rankRewardShow = ref(false);
const toDayString = ref("");

// 箭头点击态：按下回弹动画播完后（animationend）再打开全部奖励弹窗
const arrowPressed = ref(false);
const onArrowClick = () => {
  if (arrowPressed.value) return;
  arrowPressed.value = true;
};
const onArrowAnimEnd = () => {
  arrowPressed.value = false;
  prayerRewardShow.value = true;
};

// 1次 / 10次 / 记录 / 奖励按钮点击态：动画播完后执行各自动作
const activeBtn = ref("");
let pendingBtnAction = null;
const btnPress = (key, action) => {
  if (activeBtn.value) return;
  activeBtn.value = key;
  pendingBtnAction = action;
};
const onBtnAnimEnd = () => {
  activeBtn.value = "";
  const action = pendingBtnAction;
  pendingBtnAction = null;
  if (action) action();
};

// 祈福1/10次
const draw = (num) => {
  const times = Number(num) === 10 ? 10 : 1;
  const drawNumber = times === 1 ? 40000 : 400000;
  if (barrageInfo.value.pointBalance < drawNumber) {
    tipShow.value = true;
    return;
  }
  prayerType.value = times;
  // 该档位之前点过「记住」：不再弹选择文案弹窗，直接用记住的文案祈福
  const rememberedText = Number(localStorage.getItem("prayerText-" + times));
  if (rememberedText >= 1 && rememberedText <= 5) {
    prayerConfirm(rememberedText);
    return;
  }
  prayerTextShow.value = true;
};

// 选择祈福文案弹窗确认
const prayerConfirm = (e) => {
  let type = prayerType.value === 1 ? 3 : 4;
  prayerTextShow.value = false;
  // 记录本次选择的文案索引，弹幕按该索引映射祈福文案列表
  myBarrage.value = {
    avatar: defaultAvatar,
    level: prayerType.value === 10 ? 10 : 1,
    index: e,
  };
  getNewYear2026Pay(type, e);
};

const openRecord = () => {
  if (barrageInfo.value.drawHistory.length > 0) {
    // 有历史记录
    recordShow.value = true;
  } else {
    // 没有历史记录 弹窗提示
    tipShow1.value = true;
  }
  // 没有历史记录
};

// 祈福1/10次接口
const getNewYear2026Pay = async (type, index) => {
  try {
    const res = await postFormData("/h5doings/activity/ramadan2026/pay", {
      uid: store.uid,
      ticket: store.ticket,
      type: type,
      index: index,
      language: store.language,
    });

    if (res && res.code === 200) {
      if (prayerType.value === 1) {
        prayerRewardList1.value = res.data;
        prayerRewardList1.value = prayerRewardList1.value.map((item) => {
          const arr = prayerRewardList.value.find((items) => items.rewardRefId === item.giftId) || {};
          return {
            ...item,
            ...arr,
          };
        });
        prayerReward1Show.value = true;
      }
      if (prayerType.value === 10) {
        prayerRewardList10.value = res.data;
        prayerRewardList10.value = prayerRewardList10.value.map((item) => {
          const arr = prayerRewardList.value.find((items) => items.rewardRefId === item.giftId) || {};
          return {
            ...item,
            ...arr,
          };
        });
        prayerReward10Show.value = true;
      }
      getActivityRechargeRank();
      getNewYear2026rankDrawInfo();
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  }
};

// 获取祈福日榜
const getActivityRechargeRank = async () => {
  try {
    const res = await get("/h5doings/activity/ramadan2026/rank", {
      uid: store.uid,
      size: 100,
      type: 1,
      sub: false,
      str: toDayString.value,
      ticket: store.ticket,
      language: store.language,
    });
    if (res && res.code === 200) {
      rankList.value = res.data.list || [];
      myInfo.value = res.data.self || {};
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  } finally {
    rankLoading.value = false;
  }
};

// 获取活动礼物 0活动礼物 3祈祷日榜奖励 10抽奖池物料
const getNewYear2026rankRewards = async (groupType) => {
  try {
    const res = await get("/h5doings/activity/ramadan2026/rankRewardsV2", {
      uid: store.uid,
      groupType: groupType,
      ticket: store.ticket,
      language: store.language,
    });
    if (res && res.code === 200) {
      // V2 接口直接返回数组（不再包一层 Map）
      const values = res.data || [];
      if (groupType === 0) {
        values.forEach((item) => {
          item.forEach((items) => {
            eventGiftList.value.push(items);
          });
        });
      }
      if (groupType === 3) {
        dayRankRewardList.value = values;
      }
      if (groupType === 10) {
        values.forEach((item) => {
          item.forEach((items) => {
            prayerRewardList.value.push(items);
          });
        });
        console.log(prayerRewardList.value, "prayerRewardList.value");
      }
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  } finally {
    // 请求结束（成功或失败）都关闭对应骨架屏
    if (groupType === 0) eventGiftLoading.value = false;
    if (groupType === 3) rankRewardLoading.value = false;
    if (groupType === 10) prayerLoading.value = false;
  }
};

// 获取抽奖信息
const getNewYear2026rankDrawInfo = async (groupType) => {
  try {
    const res = await get("/h5doings/activity/ramadan2026/draw/info", {
      uid: store.uid,
      ticket: store.ticket,
      recordSize: 100,
      barrageSize: 100,
      language: store.language,
    });
    if (res && res.code === 200) {
      barrageInfo.value = res.data;
      barrageInfo.value.barrageList = barrageInfo.value.barrageList || [];
      // 自己发送的弹幕置顶，文案使用自己选择的，不依赖接口返回的文案
      if (myBarrage.value) {
        barrageInfo.value.barrageList.unshift({ ...myBarrage.value });
      }
      barrageInfo.value.drawHistory = barrageInfo.value.drawHistory.map((item) => {
        const arr = prayerRewardList.value.find((items) => items.rewardRefId === item.giftId) || {};
        return {
          ...item,
          ...arr,
        };
      });
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  }
};

// 获取日期
const getActivityNewYear2026List = async () => {
  try {
    const res = await postFormData("/h5doings/activity/ramadan2026/list", {
      uid: store.uid,
      size: 20,
      ticket: store.ticket,
      language: store.language,
    });
    if (res && res.code === 200) {
      const data = res.data.signModule.signList.find((item) => item.index === res.data.signModule.todayIndex);
      toDayString.value = data.date;
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  }
};

onMounted(async () => {
  await getActivityNewYear2026List();
  await getActivityRechargeRank();
  await getNewYear2026rankRewards(0);
  await getNewYear2026rankRewards(3);
  await getNewYear2026rankRewards(10);
  await getNewYear2026rankDrawInfo();
  // 每 2.2s 随机一次弹幕速度（40~56 px/s），只影响之后插入的弹幕
  barrageSpeedsTimer = setInterval(() => {
    barrageSpeeds.value = 40 + Math.round(Math.random() * 16);
  }, 2200);
});

onUnmounted(() => {
  if (barrageSpeedsTimer) clearInterval(barrageSpeedsTimer);
});
</script>

<style lang="scss" scoped>
.blessing {
  width: 100%;
  height: 1759px;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  text-align: center;
  .event-gift {
    width: 360px;
    height: 430px;
    box-sizing: border-box;
    background: url("@/assets/activity/newYear/blessing/bg_event_gift.png") no-repeat bottom center;
    background-size: 100% 100%;
    position: relative;
    > .title {
      position: absolute;
      top: 31px;
      left: 50%;
      transform: translateX(-50%);
      width: 201px;
      height: 44px;
      display: flex;
      justify-content: center;
      align-items: center;
      background: url("@/assets/activity/newYear/blessing/bg_event_gift_title.png") no-repeat bottom center;
      background-size: cover;
      > span {
        font-weight: bold;
        font-size: 19px;
        line-height: 44px;
        text-align: center;
        background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
    }
    .text {
      width: 316px;
      height: 104px;
      margin: 100px auto 20px;
      font-size: 17px;
      color: #120047;
      line-height: 20px;
      text-align: center;
      overflow-y: auto;
    }
    .event-gift-list {
      width: 306px;
      height: 116px;
      box-sizing: border-box;
      padding-top: 18px;
      overflow-x: auto;
      // 隐藏横向滚动条
      scrollbar-width: none;
      -ms-overflow-style: none;
      &::-webkit-scrollbar {
        display: none;
      }
      display: flex;
      justify-content: flex-start;
      align-items: center;
      gap: 4px;
      margin: 0 auto;
      .item {
        width: 99px;
        height: 98px;
        display: flex;
        justify-content: center;
        align-items: center;
        box-sizing: border-box;
        position: relative;
        background: url("@/assets/activity/newYear/blessing/event_gift.png") no-repeat bottom center;
        background-size: cover;
        .lucky {
          position: absolute;
          top: -18px;
          right: -9px;
          width: 72px;
          height: 42px;
          background: url("@/assets/activity/newYear/blessing/lucky.png") no-repeat bottom center;
          background-size: 100% 100%;
        }
        .gift-img {
          width: 92px;
          height: 74px;
          display: flex;
          justify-content: center;
          align-items: center;
          > img {
            max-width: 92px;
            max-height: 74px;
            width: auto;
            height: auto;
            object-fit: contain;
          }
        }
      }
    }
  }
  .prayers {
    width: 368px;
    height: 487px;
    margin-top: -9px;
    margin-bottom: 80px;
    box-sizing: border-box;
    background: url("@/assets/activity/newYear/blessing/bg_prayers.png") no-repeat bottom center;
    background-size: 100% 100%;
    position: relative;
    .prayer-reward {
      margin-top: 30px;
      width: 345px;
      height: 79px;
      display: flex;
      justify-content: flex-start;
      align-items: center;
      background: url("@/assets/activity/newYear/blessing/prayer_reward.png") no-repeat bottom center;
      background-size: 100% 100%;
      box-sizing: border-box;
      padding-top: 4px;
      padding-bottom: 4px;
      padding-inline-start: 15px;
      padding-inline-end: 6px;
      .text {
        width: 66px;
        height: 71px;
        font-size: 12px;
        line-height: 20px;
        text-align: center;
        margin-inline-end: 1px;
        background: url("@/assets/activity/newYear/blessing/rayer_reward.png") no-repeat bottom center;
        background-size: 100% 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        > span {
          // color: #fff0c2;
          background: linear-gradient(0deg, #fff0c2, #fff0c2);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
        }
      }
      .list {
        width: 235px;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        overflow-x: auto;
        gap: 4px;
        margin-inline-end: 6px;
        &::-webkit-scrollbar {
          display: none;
        }
        .item {
          width: 53px;
          height: 53px;
          display: flex;
          justify-content: center;
          align-items: center;
          background: url("@/assets/activity/newYear/blessing/prayer_reward_item.png") no-repeat bottom center;
          background-size: cover;
          .prayers-img {
            width: 50px;
            height: 40px;
            display: flex;
            justify-content: center;
            align-items: center;
            > img {
              max-width: 50px;
              max-height: 40px;
              width: auto;
              height: auto;
              object-fit: contain;
            }
          }
        }
      }
      .right-icon {
        width: 16px;
        height: 24px;
        // 点击态：按下回弹，动画结束由 JS 打开全部奖励弹窗
        &.right-icon-active {
          animation: arrow-press 0.32s ease;
        }
      }
      .left-icon {
        width: 16px;
        height: 24px;
        transform: rotate(180deg);
        &.right-icon-active {
          animation-name: arrow-press-ar;
        }
      }
    }
    .barrage {
      width: 95%;
      height: 271px;
      margin-top: 36px;
      // border: 1px solid red;
      box-sizing: border-box;
      .barrage-item {
        width: 237px;
        height: 41px;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        position: relative;
        .avatar {
          position: absolute;
          left: 0;
          top: 0px;
          width: 41px;
          height: 41px;
          border-radius: 50%;
          overflow: hidden;
          border: 1px solid #fff0b6;
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 2;
          > img {
            width: 39px;
            height: 39px;
          }
        }
        .level1,
        .level10 {
          position: absolute;
          left: 8px;
          top: 5px;
          width: 226px;
          height: 31px;
          // 渐变描边 + 圆角：border-image 与 border-radius 不能共存，改用 padding-box/border-box 双层背景
          background:
            linear-gradient(0deg, rgba(79, 173, 255, 0.55), rgba(79, 173, 255, 0.55)) padding-box,
            linear-gradient(
                90deg,
                rgba(255, 203, 101, 0.6) 0%,
                rgba(255, 255, 255, 0.6) 51.92%,
                rgba(255, 197, 130, 0.6) 99.99%
              )
              border-box;
          border: 1px solid transparent;
          border-radius: 33px;
          z-index: 1;
          display: flex;
          justify-content: flex-start;
          align-items: center;
          box-sizing: border-box;
          padding-inline-start: 41px;
          padding-inline-end: 11px;
          > div {
            width: 144px;
            font-weight: bold;
            font-size: 11px;
            color: #333333;
            line-height: 15px;
            text-align: start;
            // 弹幕容器默认不换行，这里放开并允许长单词断行
            white-space: normal;
            word-break: break-word;
            // 最多显示两行，超出省略
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            overflow: hidden;
          }
          > img {
            width: 54px;
            height: 32px;
            position: absolute;
            right: -24px;
            top: -1px;
          }
        }
        .level10 {
          background:
            linear-gradient(0deg, rgba(255, 235, 132, 0.75), rgba(255, 235, 132, 0.75)) padding-box,
            linear-gradient(
                90deg,
                rgba(255, 203, 101, 0.6) 0%,
                rgba(255, 255, 255, 0.6) 51.92%,
                rgba(255, 197, 130, 0.6) 99.99%
              )
              border-box;
          border: 1px solid transparent;
          > div {
            color: #323232;
          }
        }
      }
      .barrage-item-ar {
        // flex-direction: row-reverse;
        .avatar {
          left: unset;
          right: 0;
        }
        .level1,
        .level10 {
          left: unset;
          right: 24px;
          padding-left: unset;
          padding-right: 25px;
          > img {
            right: unset;
            left: 3px;
          }
        }
      }
    }
    .btn-record {
      position: absolute;
      top: 414px;
      right: -4px;
      width: 77px;
      height: 31px;
      line-height: 31px;
      z-index: 9;
      font-weight: bold;
      font-size: 14px;
      color: #fbefff;
      text-align: end;
      box-sizing: border-box;
      padding-inline-end: 12px;
      // 底图放在伪元素上，方便阿语环境单独水平翻转
      &::before {
        content: "";
        position: absolute;
        inset: 0;
        background: url("@/assets/activity/newYear/blessing/reward.png") no-repeat bottom center;
        background-size: cover;
        z-index: -1;
      }
    }
    .btn {
      margin: 25px auto 0;
      width: 335px;
      height: 70px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-sizing: border-box;
      .time1,
      .time10 {
        width: 315px;
        height: 70px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        background: url("@/assets/activity/newYear/blessing/multiple.png") no-repeat bottom center;
        background-size: 100% 100%;
        > span {
          font-size: 12px;
          line-height: 20px;
          font-weight: bold;
          color: #fff0c2;
          filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
        }
      }
      .button-disabled {
        filter: grayscale(100%);
      }
    }
    .my-points {
      width: 100%;
      text-align: center;
      font-size: 16px;
      color: #cbcbcb;
      line-height: 20px;
      text-align: center;
    }
  }
  .ranking {
    width: 368px;
    height: 661px;
    box-sizing: border-box;
    background: url("@/assets/activity/newYear/blessing/bg_rank.png") no-repeat bottom center;
    background-size: 100% 100%;
    position: relative;
    box-sizing: border-box;
    padding-top: 64px;
    padding-bottom: 32px;
    .btn-reward {
      position: absolute;
      top: 80px;
      right: -4px;
      width: 77px;
      height: 31px;
      line-height: 31px;
      z-index: 9;
      font-weight: bold;
      font-size: 14px;
      color: #fbefff;
      text-align: end;
      box-sizing: border-box;
      padding-inline-end: 5px;
      // 底图放在伪元素上，方便阿语环境单独水平翻转
      &::after {
        content: "";
        position: absolute;
        inset: 0;
        background: url("@/assets/activity/newYear/blessing/reward.png") no-repeat bottom center;
        background-size: cover;
        z-index: -1;
      }
      // 左侧礼物图标
      &::before {
        content: "";
        position: absolute;
        left: -15px;
        top: -13px;
        width: 46px;
        height: 45px;
        background: url("@/assets/activity/newYear/blessing/gift.png") no-repeat center center;
        background-size: contain;
      }
    }
    .rank-list {
      width: 100%;
      height: 757px;
      margin: 0 auto;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      position: relative;
      .top {
        width: 100%;
        height: 470px;
        position: absolute;
        top: 0;
        left: 0;
        .top1 {
          width: 333px;
          height: 264px;
          position: absolute;
          top: 4px;
          left: 50%;
          transform: translateX(-50%);
          .avatar-img {
            position: absolute;
            top: 59px;
            left: 50%;
            border-radius: 50%;
            overflow: hidden;
            z-index: 1;
            transform: translateX(-50%);
            width: 125px;
            height: 125px;
          }
          .avatar {
            width: 333px;
            height: 206px;
            background: url("@/assets/activity/newYear/blessing/top1.png") no-repeat center center;
            background-size: 100% 100%;
            position: absolute;
            z-index: 2;
            border-radius: 50%;
            overflow: hidden;
          }
          .name {
            position: absolute;
            top: 189px;
            left: 50%;
            transform: translateX(-50%);
            width: 180px;
            height: 36px;
            line-height: 18px;
            font-size: 14px;
            color: #ffffff;
            background: url("@/assets/activity/newYear/blessing/name_text_bg.png") no-repeat center center;
            background-size: 100% 100%;
            display: flex;
            justify-content: center;
            align-items: center;
            text-align: center;
          }
          .points {
            position: absolute;
            top: 225px;
            left: 50%;
            transform: translateX(-50%);
            min-width: 180px;
            color: #250000;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            .points-num {
              font-size: 18px;
              line-height: 20px;
            }
            .points-label {
              font-size: 12px;
              line-height: 20px;
            }
          }
        }
        .top2,
        .top3 {
          position: absolute;
          width: 173px;
          height: 233px;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          align-items: center;
          .avatar-img {
            position: absolute;
            top: 57px;
            left: 50%;
            border-radius: 50%;
            overflow: hidden;
            z-index: 1;
            transform: translateX(-50%);
            width: 93px;
            height: 93px;
          }
          .avatar {
            width: 173px;
            height: 171px;
            background: url("@/assets/activity/newYear/blessing/top2.png") no-repeat center center;
            background-size: 100% 100%;
            position: absolute;
            z-index: 2;
            border-radius: 50%;
            overflow: hidden;
          }
          .name {
            position: absolute;
            top: 157px;
            left: 50%;
            transform: translateX(-50%);
            width: 173px;
            height: 36px;
            line-height: 18px;
            font-size: 14px;
            color: #ffffff;
            background: url("@/assets/activity/newYear/blessing/name_text_bg.png") no-repeat center center;
            background-size: 100% 100%;
            display: flex;
            justify-content: center;
            align-items: center;
            text-align: center;
          }
          .points {
            position: absolute;
            top: 193px;
            left: 50%;
            transform: translateX(-50%);
            min-width: 180px;
            color: #250000;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            .points-num {
              font-size: 18px;
              line-height: 20px;
            }
            .points-label {
              font-size: 12px;
              line-height: 20px;
            }
          }
        }
        .top2 {
          position: absolute;
          top: 236px;
          left: 25px;
        }

        .top3 {
          position: absolute;
          top: 236px;
          right: 25px;
          .avatar {
            background: url("@/assets/activity/newYear/blessing/top3.png") no-repeat center center;
            background-size: cover;
          }
        }
      }
      > .list {
        position: absolute;
        top: 470px;
        left: 0;
        width: 100%;
        height: auto;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        align-items: center;
        .item {
          width: 347px;
          height: 95px;
          background: url("@/assets/activity/newYear/blessing/bg_rank_item.png") no-repeat bottom center;
          background-size: 100% 100%;
          margin-bottom: 10px;
          display: flex;
          justify-content: flex-start;
          align-items: center;
          .sort {
            width: 44px;
            height: 31px;
            line-height: 31px;
            margin-inline-start: 10px;
            margin-inline-end: 2px;
            font-weight: bold;
            font-size: 22px;
            color: #386302;
            text-align: center;
            display: flex;
            justify-content: center;
            align-items: center;
            // 99+ 固定按左到右排布，阿语下加号仍在右侧
            direction: ltr;
            unicode-bidi: isolate;
            background: linear-gradient(180deg, #37006c 0%, #420072 100%);
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
          }
          .avatar {
            position: relative;
            width: 82px;
            height: 82px;
            display: flex;
            justify-content: center;
            align-items: center;
            // 头像框叠加在头像上层
            &::before {
              content: "";
              position: absolute;
              inset-inline-start: -2px;
              top: 0;
              width: 82px;
              height: 82px;
              background: url("@/assets/activity/newYear/blessing/avatar_frame.png") no-repeat center center;
              background-size: 100% 100%;
              z-index: 2;
              pointer-events: none;
            }
            .avatar-img {
              width: 60px;
              height: 60px;
              border-radius: 50%;
              position: relative;
              z-index: 1;
            }
          }
          .name {
            margin-inline-start: 5px;
            width: 118px;
            height: 20px;
            line-height: 20px;
            font-weight: bold;
            font-size: 12px;
            text-align: start;
            color: #250000;
          }
          .points {
            margin-inline-start: 5px;
            width: 70px;
            text-align: center;
            color: #250000;
            display: flex;
            flex-direction: column;
            align-items: center;
            .points-num {
              font-size: 18px;
              line-height: 20px;
            }
            .points-label {
              font-size: 12px;
              line-height: 20px;
            }
          }
        }
      }
    }
  }
  .my-rank {
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    height: 110px;
    background: url("@/assets/activity/newYear/blessing/my.png") no-repeat bottom center;
    background-size: 404px 110px;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    .sort {
      margin-inline-start: 9px;
      width: 49px;
      height: 32px;
      background: linear-gradient(180deg, #0062cb 0%, #156fff 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      font-weight: bold;
      font-size: 22px;
      line-height: 32px;
      letter-spacing: 0;
      text-align: center;
      display: flex;
      justify-content: center;
      align-items: center;
      // 99+ 固定按左到右排布，阿语下加号仍在右侧
      direction: ltr;
      unicode-bidi: isolate;
    }
    .avatar {
      width: 82px;
      height: 82px;
      border-radius: 50%;
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
      &::before {
        content: "";
        position: absolute;
        left: 0;
        top: 0;
        width: 82px;
        height: 82px;
        background: url("@/assets/activity/newYear/blessing/avatar_frame.png") no-repeat center center;
        background-size: 100% 100%;
        z-index: 2;
        pointer-events: none;
      }
      .avatar-img {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        overflow: hidden;
        position: relative;
        z-index: 1;
      }
    }
    .name {
      margin-inline-start: 5px;
      width: 140px;
      height: 21px;
      line-height: 21px;
      font-size: 18px;
      text-align: start;
      color: #250000;
    }
    .points {
      margin-inline-start: 5px;
      width: 70px;
      color: #250000;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      .points-num {
        font-size: 18px;
        line-height: 20px;
      }
      .points-label {
        font-size: 12px;
        line-height: 20px;
      }
    }
  }

  // 标题
  .prayers,
  .ranking {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    > .title {
      position: absolute;
      width: 226px;
      height: 46px;
      top: -20px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      justify-content: center;
      align-items: center;
      background: url("@/assets/activity/newYear/blessing/prayers_title.png") no-repeat bottom center;
      background-size: 100% 100%;
      font-size: 18px;
      font-weight: bold;
      line-height: 46px;
      > span {
        font-weight: bold;
        font-size: 19px;
        line-height: 44px;
        text-align: center;
        background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
      }
    }
  }
  .ranking {
    > .title {
      top: 17px;
      background: url("@/assets/activity/newYear/blessing/rank_title.png") no-repeat bottom center;
      background-size: 100% 100%;
    }
  }
  // 阿拉伯语镜像适配：记录/奖励按钮挂到左侧，礼物图标换到文字另一侧
  &.is-ar {
    .btn-record,
    .btn-reward {
      right: auto;
      left: -4px;
      text-align: left;
      // 阿语下 rtl 会把逻辑内边距翻到右侧，这里改用物理方向，保证文字离左侧 12px
      padding-left: 5px;
      padding-right: 0;
    }
    .btn-reward::before {
      // 阿语下按钮底图翻转、文字靠左，礼物 icon 镜像到按钮右端
      inset-inline-start: auto;
      left: auto;
      right: -18px;
    }
    // 按钮底图水平翻转（文字不翻转）
    .btn-record::before,
    .btn-reward::after {
      transform: scaleX(-1);
    }
    // 日榜第二、第三名左右位置互换
    .ranking .rank-list .top {
      .top2 {
        left: auto;
        right: 25px;
      }
      .top3 {
        right: auto;
        left: 25px;
      }
    }
  }
  .text-line-hide {
    white-space: nowrap; /* 强制文本不换行 */
    overflow: hidden; /* 隐藏溢出内容 */
    text-overflow: ellipsis; /* 显示省略号 */
  }

  // 骨架屏
  .skeleton {
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.12) 25%,
      rgba(255, 255, 255, 0.3) 37%,
      rgba(255, 255, 255, 0.12) 63%
    );
    background-size: 400% 100%;
    animation: skeleton-shimmer 1.4s ease infinite;
    border-radius: 6px;
  }
  // 活动礼物占位
  .skeleton-gift {
    width: 60px;
    height: 60px;
    border-radius: 10px;
  }
  // 祈福奖励占位
  .skeleton-reward {
    width: 40px;
    height: 32px;
  }
  // 按钮点击态：按下缩放提亮，动画结束由 JS 执行动作
  .btn-press {
    animation: btn-press 0.3s ease;
  }
  // 日榜骨架屏
  .rank-skeleton {
    width: 100%;
    box-sizing: border-box;
    padding-top: 40px;
    display: flex;
    flex-direction: column;
    align-items: center;
    .sk-top {
      width: 100%;
      height: 420px;
      display: flex;
      justify-content: center;
      align-items: flex-end;
      gap: 16px;
      .sk-top-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      .sk-top-avatar {
        width: 92px;
        height: 92px;
        border-radius: 50%;
      }
      .sk-top-name {
        width: 100px;
        height: 16px;
        border-radius: 8px;
      }
      .sk-top-points {
        width: 70px;
        height: 14px;
        border-radius: 7px;
      }
    }
    .sk-row {
      width: 347px;
      height: 95px;
      margin-bottom: 10px;
      box-sizing: border-box;
      padding-inline-start: 14px;
      display: flex;
      align-items: center;
      gap: 10px;
      .sk-sort {
        width: 24px;
        height: 24px;
        border-radius: 6px;
      }
      .sk-avatar {
        width: 60px;
        height: 60px;
        border-radius: 50%;
      }
      .sk-name {
        width: 110px;
        height: 14px;
        border-radius: 7px;
      }
      .sk-points {
        width: 56px;
        height: 16px;
        border-radius: 8px;
        margin-inline-start: auto;
        margin-inline-end: 18px;
      }
    }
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

// 箭头点击态：按下缩小提亮再回弹（LTR）
@keyframes arrow-press {
  0%,
  100% {
    transform: scale(1);
    filter: brightness(1);
  }
  50% {
    transform: scale(0.82);
    filter: brightness(1.35);
  }
}

// 阿语下箭头水平翻转，动画里一并带上 rotate
@keyframes arrow-press-ar {
  0%,
  100% {
    transform: rotate(180deg) scale(1);
    filter: brightness(1);
  }
  50% {
    transform: rotate(180deg) scale(0.82);
    filter: brightness(1.35);
  }
}

// 按钮点击态：按下缩小提亮再回弹
@keyframes btn-press {
  0%,
  100% {
    transform: scale(1);
    filter: brightness(1);
  }
  50% {
    transform: scale(0.94);
    filter: brightness(1.15);
  }
}
</style>
