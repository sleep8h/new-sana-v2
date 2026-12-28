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
        <div class="item" v-for="(item, index) in eventGiftList">
          <div class="lucky" v-if="item.luckyGift"></div>
          <div class="gift-img">
            <img :src="item.rewardUrl" alt="" />
          </div>
        </div>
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
          <div class="item" v-for="(item, index) in prayerRewardList" :key="index">
            <div class="prayers-img">
              <img :src="item.rewardUrl" alt="" />
            </div>
          </div>
        </div>
        <img
          class="right-icon"
          :class="{ 'left-icon': store.language === 'ar' }"
          src="@/assets/activity/newYear/blessing/right.png"
          alt=""
          @click="prayerRewardShow = true"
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
                <div>{{ store.language === "ar" ? danmu.ar : danmu.en }}</div>
                <img v-if="danmu.level === 10" src="@/assets/activity/newYear/blessing/multiplex10.png" alt="" />
              </div>
            </div>
          </template>
        </vue-danmaku>
      </div>
      <div class="btn-record" @click="openRecord">{{ $t("newYear.record") }}</div>
      <div class="btn">
        <div :class="[{ 'button-disabled': barrageInfo.pointBalance < 40000 }, 'time1']" @click="draw(1)">
          <span class="times">{{ $t("newYear.time1") }}</span>
          <span class="number">{{ $t("newYear.points", { number: 40000 }) }}</span>
        </div>
        <div :class="[{ 'button-disabled': barrageInfo.pointBalance < 400000 }, 'time10']" @click="draw(10)">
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
      <div class="btn-reward" @click="rankRewardShow = true">{{ $t("newYear.reward") }}</div>
      <div class="rank-list" v-if="rankList.length > 3">
        <div class="top">
          <div class="top1" v-if="rankList.length > 0">
            <img class="avatar-img" :src="rankList.slice(0, 1)[0].avatar" alt="" />
            <div class="avatar"></div>
            <div class="name text-line-hide">{{ rankList.slice(0, 1)[0].nick }}</div>
            <div class="points">
              <span class="points-num">{{ formatPoints(rankList.slice(0, 1)[0].integral) }}</span>
              <span class="points-label">{{ $t("newYear.pointsLabel") }}</span>
            </div>
          </div>
          <div class="top2" v-if="rankList.length > 1">
            <img class="avatar-img" :src="rankList.slice(1, 2)[0].avatar" alt="" />
            <div class="avatar"></div>
            <div class="name text-line-hide">{{ rankList.slice(1, 2)[0].nick }}</div>
            <div class="points">
              <span class="points-num">{{ formatPoints(rankList.slice(1, 2)[0].integral) }}</span>
              <span class="points-label">{{ $t("newYear.pointsLabel") }}</span>
            </div>
          </div>
          <div class="top3" v-if="rankList.length > 2">
            <img class="avatar-img" :src="rankList.slice(2, 3)[0].avatar" alt="" />
            <div class="avatar"></div>
            <div class="name text-line-hide">{{ rankList.slice(2, 3)[0].nick }}</div>
            <div class="points">
              <span class="points-num">{{ formatPoints(rankList.slice(2, 3)[0].integral) }}</span>
              <span class="points-label">{{ $t("newYear.pointsLabel") }}</span>
            </div>
          </div>
        </div>
        <div class="list">
          <div class="item" v-for="(item, index) in rankList.slice(3)" :key="index">
            <div class="sort">{{ item.index === 0 ? "99+" : item.index }}</div>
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
    <!-- 我的排名（与日榜同级） -->
    <div class="my-rank">
      <div class="sort">{{ myInfo.index === 0 ? "99+" : myInfo.index }}</div>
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
    <rankReward v-model:isShow="rankRewardShow" @close="rankRewardShow = false" :list="dayRankRewardList" />
    <!-- 积分不足提示弹窗 -->
    <tipToast v-model:isShow="tipShow" :content="$t('newYear.tip')" @close="tipShow = false" />
    <!-- 抽奖记录暂无记录弹窗 -->
    <tipToast v-model:isShow="tipShow1" :content="$t('newYear.tip1')" @close="tipShow1 = false" />
    <!-- 选择祈福文案1/10次弹窗 -->
    <prayerText
      v-model:isShow="prayerTextShow"
      @close="prayerTextShow = false"
      :type="prayerType"
      :key="new Date().getTime()"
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
import { ref, onMounted, onUnmounted } from "vue";
import { useI18n } from "vue-i18n";
import { showToast } from "vant";
import vueDanmaku from "vue-danmaku";
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/swiper-bundle.css";
import { get, postFormData } from "@/utils/http.js";
import { useMainStore } from "@/pinia/index.js";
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
const prayerType = ref(1);
const eventGiftList = ref([]);
const prayerRewardList = ref([]);
const dayRankRewardList = ref([]);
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

// 祈福1/10次
const draw = (num) => {
  let drawNumber = num === 1 ? 40000 : 400000;
  if (barrageInfo.value.pointBalance < drawNumber) {
    tipShow.value = true;
  }
  if (barrageInfo.value.pointBalance >= drawNumber) {
    prayerType.value = num;
    prayerTextShow.value = true;
  }
};

// 选择祈福文案弹窗确认
const prayerConfirm = (e) => {
  let type = prayerType.value === 1 ? 3 : 4;
  prayerTextShow.value = false;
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
      }
      .left-icon {
        width: 16px;
        height: 24px;
        transform: rotate(180deg);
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
            width: 34px;
            height: 31px;
            line-height: 31px;
            margin-inline-start: 12px;
            margin-inline-end: 5px;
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
            width: 128px;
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
  }
  .text-line-hide {
    white-space: nowrap; /* 强制文本不换行 */
    overflow: hidden; /* 隐藏溢出内容 */
    text-overflow: ellipsis; /* 显示省略号 */
  }
}
</style>
