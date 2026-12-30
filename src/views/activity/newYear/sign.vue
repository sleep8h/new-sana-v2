<!-- 新年签到 -->
<template>
  <div class="sign" :class="{ 'is-ar': store.language === 'ar' }">
    <!-- 钻石奖池 -->
    <div class="pool">
      <div class="title">
        <span>{{ $t("newYear.diamondPool") }}</span>
      </div>
      <div class="text">{{ $t("newYear.shareConditionDays") }}</div>
      <div class="number">
        <img v-for="(item, index) in poolNumberImages" :key="index" :src="item" alt="" />
      </div>
      <div class="tip">{{ $t("newYear.initialPoolAmount") }}</div>
      <div class="info">
        <div class="avatar">
          <img :src="signModule.avatar" alt="" />
        </div>
        <div class="name">{{ signModule.nick }}</div>
        <div
          :class="[
            { 'breathing-button': !signModule.todaySigned, 'btn-signed': signModule.todaySigned },
            'btn-sign-in',
            { 'btn-press': activeBtn === 'sign' },
          ]"
          @click="btnPress('sign', signButton)"
          @animationend="onBtnAnimEnd"
        >
          {{ !signModule.todaySigned ? $t("newYear.signIn") : $t("newYear.signedInToday") }}
        </div>
      </div>
    </div>
    <!-- 累计签到奖励 -->
    <div class="rewards">
      <div class="title">
        <span>{{ $t("newYear.cumulativeRewards") }}</span>
      </div>
      <div class="text">
        {{ $t("newYear.progressStatus", { number1: signModule.totalSignDays, number2: signModule.needDaysTo25 }) }}
      </div>
      <div class="sign-in-days">
        {{ $t("newYear.totalSignInDays", { day: signModule.totalSignDays }) }}
      </div>
      <div class="list">
        <!-- 状态：0不可领取 1未领取 2已领取 -->
        <div class="item" :data-date="item.day" v-for="(item, index) in rewardsList" :key="index">
          <div class="content">
            <div class="day">
              <span>{{ $t("newYear.dayReward", { x: item.day }) }}</span>
            </div>
            <div class="is-check" v-if="item.status === 2">
              <img class="check-img" src="@/assets/activity/newYear/received_icon.png" alt="" />
            </div>
            <div class="reward-img">
              <img :src="item.rewardUrl" alt="" />
            </div>
            <sanaAutoText class="reward-name">
              <span>{{ item.rewardText }}</span>
            </sanaAutoText>
          </div>
          <div
            :class="[
              { status3: item.status === 0 },
              { status2: item.status === 1 },
              { status1: item.status === 2 },
              'btn-received',
              { 'btn-press': activeBtn === 'received-' + index },
            ]"
            @click="btnPress('received-' + index, () => addUpSign(item))"
            @animationend="onBtnAnimEnd"
          >
            <sanaAutoText class="btn-text">{{ rewardBtnText(item.status) }}</sanaAutoText>
          </div>
        </div>
      </div>
    </div>
    <!-- 签到日历 -->
    <div class="calendar">
      <div
        class="calendar-rule"
        :class="{ 'btn-press': activeBtn === 'rule' }"
        @click="btnPress('rule', () => (reSignRuleShow = true))"
        @animationend="onBtnAnimEnd"
      >
        <span>{{ $t("newYear.reSignRules") }}</span>
      </div>
      <div class="title">
        <span>{{ $t("newYear.calendar") }}</span>
      </div>
      <div class="list">
        <div
          class="item"
          :class="['item' + item.status, { 'btn-press': activeBtn === 'calendar-' + index }]"
          @click="btnPress('calendar-' + index, () => calendarSgin(item))"
          @animationend="onBtnAnimEnd"
          v-for="(item, index) in signModule.signList"
          :key="index"
        >
          <div class="date" :class="'date-' + item.index"></div>
          <img class="reward" src="@/assets/activity/newYear/sign_gift.png" alt="" />
          <img class="is-check" v-if="item.signed" src="@/assets/activity/newYear/received_icon.png" alt="" />
          <div class="re-sign" v-if="item.canFill">
            <span>{{ $t("newYear.makeUpSignIn") }}</span>
          </div>
          <div class="sun ani-rotate" v-if="item.status === 1 || item.status === 2"></div>
        </div>
      </div>
    </div>
    <!-- 补签规则 -->
    <reSignRuleToast v-model:isShow="reSignRuleShow" @close="reSignRuleShow = false" />
    <!-- 累计签到奖励 -->
    <signRewardToast
      v-model:isShow="signRewardShow"
      @close="signRewardShow = false"
      :list="signRewardList"
      :title="$t('newYear.reSignRewardTitle')"
    />
    <!-- 补签确认弹窗 -->
    <backSignatureConfirm
      :canFillIndex="canFillIndex"
      v-model:isShow="backSignatureConfirmShow"
      @close="backSignatureConfirmShow = false"
      @confirm="backSignConfirm"
    />
    <!-- 补签成功弹窗 -->
    <backSignatureSuccess
      :canFillIndex="canFillIndex"
      v-model:isShow="backSignatureSuccessShow"
      @close="backSignatureSuccessShow = false"
    />
    <!-- 补签失败弹窗 -->
    <backSignatureRecharge
      v-model:isShow="backSignatureRechargeShow"
      @close="backSignatureRechargeShow = false"
      @confirm="confirmRecharge"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, onUnmounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { showToast } from "vant";
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/swiper-bundle.css";
import { get, postFormData } from "@/utils/http.js";
import { useMainStore } from "@/pinia/index.js";
import img from "@/assets/activity/newYear/reward.png";
// 奖池数值数字图 0~9
import num0 from "@/assets/activity/newYear/num_0.png";
import num1 from "@/assets/activity/newYear/num_1.png";
import num2 from "@/assets/activity/newYear/num_2.png";
import num3 from "@/assets/activity/newYear/num_3.png";
import num4 from "@/assets/activity/newYear/num_4.png";
import num5 from "@/assets/activity/newYear/num_5.png";
import num6 from "@/assets/activity/newYear/num_6.png";
import num7 from "@/assets/activity/newYear/num_7.png";
import num8 from "@/assets/activity/newYear/num_8.png";
import num9 from "@/assets/activity/newYear/num_9.png";
// 补签规则弹窗
import reSignRuleToast from "@/views/activity/newYear/components/reSignRuleToast.vue";
// 累计签到奖励弹窗
import signRewardToast from "@/views/activity/newYear/components/signRewardToast.vue";
// 补签确认弹窗
import backSignatureConfirm from "@/views/activity/newYear/components/backSignatureConfirm.vue";
// 补签成功弹窗
import backSignatureSuccess from "@/views/activity/newYear/components/backSignatureSuccess.vue";
// 补签失败弹窗
import backSignatureRecharge from "@/views/activity/newYear/components/backSignatureRecharge.vue";
// 定义emit
const emit = defineEmits(["timeChange"]);

const { t } = useI18n();
const store = useMainStore();
// 新年活动签到总天数（斋月为 25 天，新年改为 15 天）
const TOTAL_SIGN_DAYS = 15;
const signList = ref([]);
const curTab = ref(1);
const signRewardOriginList = ref([]);
// rankRewardsV2（groupType=1）按档位分组返回的奖励，用于累计签到奖励列表的名称与数量
const signRewardGroups = ref([]);
const signRewardList = ref([]);
// 记录补签索引
const canFillIndex = ref(null);
const scrollToDayId = ref(null);
const signModule = ref({});
// 奖池数值按位拆成数字图片
const numberImageList = [num0, num1, num2, num3, num4, num5, num6, num7, num8, num9];
const poolNumberImages = computed(() =>
  String(signModule.value.poolTotalGold ?? 0)
    .split("")
    .map((digit) => numberImageList[Number(digit)] || ""),
);
// 领取按钮文案：0 未达成、1 可领取、2 已领取
const rewardBtnText = (status) => {
  if (status === 2) return t("newYear.claimed");
  if (status === 1) return t("newYear.claim");
  return t("newYear.notReached");
};

// 累计签到奖励列表：名称与数量取 rankRewardsV2（groupType=1）对应档位，缺失时回退 list 接口字段
const rewardsList = computed(() => {
  const list = signModule.value.rewardStatusList || [];
  return list.map((item, index) => {
    const group = signRewardGroups.value[index];
    const first = (Array.isArray(group) ? group[0] : group) || {};
    const name =
      store.language === "ar" ? first.rewardNameAr || first.rewardName : first.rewardName;
    const num = first.rewardNum ?? first.rewardValue;
    const rewardName = name || item.rewardName;
    const rewardNum = num ?? item.rewardNum;
    return {
      ...item,
      // 图片优先取 rankRewardsV2 的奖励图，缺失时回退 list 接口字段
      rewardUrl: first.rewardUrl || first.url || item.rewardUrl || item.url || "",
      // 数量按天数展示，补上单位 D
      rewardText: rewardName && rewardNum != null ? `${rewardName}*${rewardNum}D` : rewardName || "",
    };
  });
});

// 调试：打印累计签到奖励列表的最终数据
watch(rewardsList, (val) => console.log(val, "rewardsList"), { immediate: true, deep: true });

const reSignRuleShow = ref(false);
const signRewardShow = ref(false);
const backSignatureConfirmShow = ref(false);
const backSignatureSuccessShow = ref(false);
const backSignatureRechargeShow = ref(false);

// 累计签到奖励滚动到指定天数
const scrollToDay = () => {
  clearTimeout(scrollToDayId.value);
  scrollToDayId.value = null;
  scrollToDayId.value = setTimeout(() => {
    const dayOrigin = signModule.value.totalSignDays;
    const rewards = rewardsList.value;
    // 列表数据还没回来时直接跳过，避免取下标报错
    if (!rewards.length) return false;
    if (dayOrigin <= rewards[0].day) {
      return false;
    }
    const day = findFirstValidReward(rewards, dayOrigin);
    const container = document.querySelector(".list");
    const targetElement = document.querySelector(`[data-date="${day}"]`);
    if (container && targetElement) {
      // 3. 计算滚动位置（居中显示）
      const containerWidth = container.clientWidth;
      const targetWidth = targetElement.offsetWidth;
      const targetLeft = targetElement.offsetLeft;

      // 公式：元素左侧位置 - (容器宽度/2 - 元素宽度/2)
      const scrollLeft = targetLeft - (containerWidth / 2 - targetWidth / 2) + targetWidth;
      // 4. 触发滚动
      container.scrollTo({
        left: scrollLeft - 3,
        behavior: "smooth",
      });
    }
  }, 1000);
};

function findFirstValidReward(rewards, targetDay) {
  let left = 0,
    right = rewards.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (rewards[mid].day <= targetDay) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  if (right >= 0) {
    const nextIndex = right + 1;
    if (rewards[right].day <= targetDay && (nextIndex >= rewards.length || rewards[nextIndex].day > targetDay)) {
      return rewards[right].day;
    }
  }
  return TOTAL_SIGN_DAYS; // 未找到
}

// 获取活动数据
const getActivityNewYear2026List = async () => {
  try {
    const res = await postFormData("/h5doings/activity/ramadan2026/list", {
      uid: store.uid,
      ticket: store.ticket,
      language: store.language,
    });
    if (res && res.code === 200) {
      console.log(res, "res");
      // rewardStatusList.value = res.data.signModule.rewardStatusList;
      signModule.value = res.data.signModule;
      signList.value = res.data.signModule.signList;
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  }
};

const getNewYear2026RankRewards = async () => {
  try {
    const res = await get("/h5doings/activity/ramadan2026/rankRewardsV2", {
      uid: store.uid,
      groupType: 1,
      ticket: store.ticket,
      language: store.language,
    });
    if (res && res.code === 200) {
      // V2 接口直接返回数组（不再包一层 Map）：每个元素是一组奖励
      const groups = res.data || [];
      // 保留分组结构，累计签到奖励列表按档位下标取名称与数量
      signRewardGroups.value = groups;
      groups.forEach((item) => {
        signRewardOriginList.value.push(...item);
      });
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  }
};

// 用领取结果里的 id 去 rankRewardsV2 奖励列表匹配（各接口字段名不同，做多字段兼容）
const findRewardById = (item) => {
  const ids = [item.giftId, item.id, item.rewardId, item.rewardRefId]
    .filter((v) => v != null)
    .map(String);
  if (!ids.length) return {};
  return (
    signRewardOriginList.value.find((reward) =>
      [reward.rewardRefId, reward.id, reward.rewardId, reward.giftId]
        .filter((v) => v != null)
        .some((v) => ids.includes(String(v))),
    ) || {}
  );
};

// 签到&补签
const getNewYear2026Pay = async (type, index, flag = false) => {
  try {
    const res = await postFormData("/h5doings/activity/ramadan2026/pay", {
      uid: store.uid,
      type: type,
      index: index,
      ticket: store.ticket,
      language: store.language,
    });
    if (res && res.code === 2103) {
      // 提示充值
      backSignatureRechargeShow.value = true;
    }
    if (res && res.code === 200) {
      console.log(res, "res");
      // 补签的成功的弹窗
      if (type === 1 && flag) {
        backSignatureSuccessShow.value = true;
      } else if (type === 1 && !flag) {
        // 正常签到成功的弹窗
        // 签到成功，奖励已发放！
        showToast(t("newYear.signSuccess"));
      }
      if (type === 2) {
        signRewardList.value = res.data.map((item) => {
          // 领取接口只返回 id 与数量，用 id 去 rankRewardsV2 的奖励列表里匹配图片与名称
          const reward = findRewardById(item);
          const name =
            store.language === "ar" ? reward.rewardNameAr || reward.rewardName : reward.rewardName;
          return {
            ...item,
            ...reward,
            // 弹窗里图片取 url，优先用匹配到的奖励图
            url: reward.rewardUrl || reward.url || item.url || "",
            rewardName: name || item.rewardName || "",
            giftNum: reward.rewardNum ?? reward.rewardValue ?? item.giftNum,
          };
        });
        console.log(signRewardList.value, "signRewardList");
        signRewardShow.value = true;
      }
      getActivityNewYear2026List();
      getNewYear2026RankRewards();
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  }
};

// 按钮点击态：动画播完后执行各自动作（签到 / 补签 / 领取 / 补签规则）
const activeBtn = ref("");
let pendingBtnAction = null;
const btnPress = (key, action) => {
  if (activeBtn.value) return;
  activeBtn.value = key;
  pendingBtnAction = action;
};
const onBtnAnimEnd = (e) => {
  // 只响应自身动画，忽略子元素动画冒泡
  if (e.target !== e.currentTarget) return;
  activeBtn.value = "";
  const action = pendingBtnAction;
  pendingBtnAction = null;
  if (action) action();
};

// 日历上点击签到
const calendarSgin = (item) => {
  console.log(item, item.index, "点击日历上的签到");
  // 点击未到签到的天数  点击已签到的天数 点击不可补签的天数
  if (item.status === 0 || item.status === 2 || item.status === 4) {
    return;
  }
  // 点击今天签到的天数
  if (item.status === 1) {
    getNewYear2026Pay(1, item.index);
    return;
  }
  // 点击可以补签的天数
  if (item.status === 3) {
    // 弹出补签弹窗
    canFillIndex.value = item.index;
    backSignatureConfirmShow.value = true;
  }
};

// 补签弹窗点击确认
const backSignConfirm = () => {
  backSignatureConfirmShow.value = false;
  getNewYear2026Pay(1, canFillIndex.value, true);
};

// 点击签到按钮签到
const signButton = () => {
  if (signModule.todaySigned) return;
  getNewYear2026Pay(1, signModule.value.todayIndex);
};

// 点击累计签到
const addUpSign = (item) => {
  if (item.status !== 1) return;
  getNewYear2026Pay(2, item.index);
};

// 点击确认充值
const confirmRecharge = () => {
  backSignatureRechargeShow.value = false;
  getRechargePage();
};

// 去充值
const getRechargePage = () => {
  if (store.platform == "ios") {
    WKWebViewJavascriptBridge.callHandler("goto", { page: "1" });
  } else if (store.platform == "android") {
    console.log("jsBridge- to -andriod");
    WebViewJavascriptBridge.goto("{'page':'1','uid':''}", null);
  } else {
    console.log("充值");
  }
};

onMounted(async () => {
  getActivityNewYear2026List();
  getNewYear2026RankRewards();
  await scrollToDay();
});

onUnmounted(() => {
  clearTimeout(scrollToDayId.value);
  scrollToDayId.value = null;
});
</script>

<style lang="scss" scoped>
.sign {
  width: 100%;
  height: 1503px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  .pool {
    margin-top: 20px;
    margin-bottom: 82px;
    width: 368px;
    height: 486px;
    flex-shrink: 0;
    background: url("@/assets/activity/newYear/bg_sign.png") no-repeat center center;
    background-size: 100% 100%;
    position: relative;
    .title {
      position: absolute;
      top: -12px;
      left: 50%;
      transform: translateX(-50%);
      width: 226px;
      height: 46px;
      background: url("@/assets/activity/newYear/bg_sign_title.png") no-repeat center center;
      background-size: 100% 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      > span {
        font-weight: bold;
        font-size: 18px;
        line-height: 23px;
        background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
    }
    .text {
      width: 345px;
      height: 90px;
      background: url("@/assets/activity/newYear/bg_sign_text.png") no-repeat center center;
      background-size: 100% 100%;
      margin: 37px auto 255px;
      box-sizing: border-box;
      padding: 0px 13px;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 15px;
      font-weight: bold;
      color: #ffffff;
      line-height: 18px;
      text-align: center;
    }
    .number {
      position: absolute;
      top: 234px;
      left: 50%;
      transform: translateX(-50%);
      width: 100%;
      height: 77px;
      display: flex;
      justify-content: center;
      align-items: center;
      // 数字图片固定按 LTR 排列：阿语 RTL 下 flex 主轴翻转会把 15,000,000 显示成 00000051
      direction: ltr;
      unicode-bidi: isolate;
      > img {
        height: 62px;
        width: auto;
        display: block;
        // 负边距压缩字间距
        & + img {
          // margin-inline-start: -10px;
          margin-inline-start: -4px;
        }
      }
    }
    .tip {
      width: 337px;
      height: 83px;
      box-sizing: border-box;
      padding: 8px 9px;
      font-size: 13px;
      font-weight: bold;
      color: #ffffff;
      line-height: 15px;
      text-align: start;
      background: url("@/assets/activity/newYear/bg_sign_tip.png") no-repeat center center;
      background-size: 100% 100%;
    }
    .info {
      position: absolute;
      top: 486px;
      left: 50%;
      transform: translateX(-50%);
      width: 345px;
      height: 79px;
      background: url("@/assets/activity/newYear/bg_sign_info.png") no-repeat center center;
      background-size: 100% 100%;
      display: flex;
      justify-content: flex-start;
      align-items: center;
      box-sizing: border-box;
      padding-top: 12px;
      padding-bottom: 12px;
      padding-inline-end: 7px;
      padding-inline-start: 30px;
      .avatar {
        width: 53px;
        height: 53px;
        border-radius: 50%;
        overflow: hidden;
        > img {
          width: 53px;
          height: auto;
        }
      }
      .name {
        flex: 1;
        // 单行展示，超出用省略号（flex 子项需 min-width: 0 才能触发截断）
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        margin: 0 10px;
        font-size: 18px;
        color: #ffffff;
        line-height: 20px;
        text-align: start;
      }
      .btn-sign-in {
        width: 120px;
        height: 54px;
        display: flex;
        justify-content: center;
        align-items: center;
        background: url("@/assets/activity/newYear/btn_sign.png") no-repeat top center;
        background-size: 100% 100%;
        font-weight: bold;
        font-size: 18px;
        color: #ffffff;
        line-height: 20px;
      }
      .btn-signed {
        width: 153px;
        font-size: 16px;
        background: url("@/assets/activity/newYear/btn_sign_no.png") no-repeat top center;
        background-size: 100% 100%;
      }
    }
  }
  .rewards {
    width: 360px;
    height: 510px;
    flex-shrink: 0;
    box-sizing: border-box;
    background: url("@/assets/activity/newYear/bg_sign_rewards.png") no-repeat bottom center;
    background-size: 100% 100%;
    position: relative;
    .title {
      position: absolute;
      width: 226px;
      height: 46px;
      top: 32px;
      left: 67px;
      right: 67px;
      display: flex;
      justify-content: center;
      align-items: center;
      background: url("@/assets/activity/newYear/bg_sign_rewards_title.png") no-repeat bottom center;
      background-size: 100% 100%;
      > span {
        font-weight: bold;
        font-size: 18px;
        line-height: 20px;
        text-align: center;
        background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
    }
    .text {
      width: 300px;
      height: 127px;
      margin-top: 84px;
      margin-bottom: 5px;
      font-weight: bold;
      font-size: 15px;
      color: #000000;
      line-height: 20px;
      text-align: center;
      overflow-y: auto;
    }
    .sign-in-days {
      min-width: 235px;
      max-width: 355px;
      height: 34px;
      border-radius: 44px;
      box-sizing: border-box;
      padding: 7px 13px;
      font-size: 14px;
      color: #ffffff;
      line-height: 20px;
      text-align: center;
      background: linear-gradient(90deg, #cb6cff 0%, #1393ba 100%);
      border: 2px solid #ffffff;
    }
    .list {
      width: 326px;
      margin-left: 17px;
      margin-right: 17px;
      margin-top: 25px;
      overflow-y: auto;
      height: 144px;
      display: flex;
      justify-content: flex-start;
      align-items: center;
      // 隐藏滚动条（仍可横向滑动）
      scrollbar-width: none;
      -ms-overflow-style: none;
      &::-webkit-scrollbar {
        display: none;
      }
      .item {
        width: 93px;
        height: 144px;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        align-items: center;
        margin-inline-end: 9px;
        .content {
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          align-items: center;
          position: relative;
          margin: 7px auto 23px;
          width: 93px;
          height: 92px;
          background: url("@/assets/activity/newYear/bg_rewards_item.png") no-repeat center center;
          background-size: 100% 100%;
          .day {
            position: absolute;
            width: 55px;
            height: 22px;
            text-align: center;
            top: -7px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(90deg, #cb6cff 0%, #1393ba 100%);
            border: 2px solid #ffffff;
            border-radius: 44px;
            font-weight: bold;
            font-size: 12px;
            line-height: 14px;
            text-align: center;
            display: flex;
            justify-content: center;
            align-items: center;
            > span {
              background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
              -webkit-background-clip: text;
              background-clip: text;
              color: transparent;
              filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
            }
          }
          .is-check {
            position: absolute;
            top: 2px;
            right: 0;
            width: 20px;
            height: 20px;
            display: flex;
            justify-content: center;
            align-items: center;
            > .check-img {
              width: 20px;
            }
          }
          .reward-img {
            width: 86px;
            height: 69px;
            margin-top: 15px;
            display: flex;
            justify-content: center;
            align-items: center;
            > img {
              max-width: 100%;
              max-height: 100%;
              width: auto;
              height: auto;
              object-fit: contain;
            }
          }
          .reward-name {
            position: absolute;
            width: 59px;
            height: 22px;
            text-align: center;
            bottom: -14px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(90deg, #cb6cff 0%, #1393ba 100%);
            border: 2px solid #ffffff;
            border-radius: 44px;
            font-weight: bold;
            font-size: 12px;
            line-height: 14px;
            text-align: center;
            display: flex;
            justify-content: center;
            align-items: center;
            > span {
              > span {
                background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
                -webkit-background-clip: text;
                background-clip: text;
                color: transparent;
                filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
              }
            }
          }
        }
        .btn-received {
          width: 59px;
          height: 22px;
          font-weight: bold;
          font-size: 12px;
          display: flex;
          justify-content: center;
          align-items: center;
          box-sizing: border-box;
          padding: 0 6px 2px;
          white-space: nowrap;
          line-height: 14px;
          text-align: center;
          .btn-text {
            width: 100%;
            font-size: 12px;
            line-height: 14px;
            :deep(span) {
              background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
              -webkit-background-clip: text;
              background-clip: text;
              color: transparent;
              filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
            }
          }
        }
        .status1 {
          background: url("@/assets/activity/newYear/btn_sign_received.png") no-repeat center center;
          background-size: 100% 100%;
        }
        .status2 {
          background: url("@/assets/activity/newYear/btn_sign_receive.png") no-repeat center center;
          background-size: 100% 100%;
        }
        .status3 {
          background: url("@/assets/activity/newYear/bg_sign_not_reach.png") no-repeat center center;
          background-size: 100% 100%;
          opacity: 0.8;
        }
      }
    }
  }
  .calendar {
    margin-top: -78px;
    width: 100%;
    height: 490px;
    box-sizing: border-box;
    padding-top: 222px;
    background: url("@/assets/activity/newYear/bg_calendar.png") no-repeat center center;
    background-size: 449px 490px;
    position: relative;
    > .title {
      position: absolute;
      top: 146px;
      left: 0;
      width: 100%;
      height: 20px;
      display: flex;
      justify-content: center;
      align-items: center;
      > span {
        font-weight: bold;
        font-size: 18px;
        line-height: 20px;
        background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
      }
    }
    .calendar-rule {
      position: absolute;
      width: 137px;
      height: 58px;
      top: 75px;
      right: -26px;
      left: auto;
      font-weight: bold;
      display: flex;
      justify-content: center;
      align-items: center;
      text-align: center;
      box-sizing: border-box;
      padding-bottom: 5px;
      // 底图放在伪元素上，方便阿语环境单独水平翻转
      &::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: url("@/assets/activity/newYear/bg_re_sign_rules.png") no-repeat center center;
        background-size: 100% 100%;
        z-index: 0;
      }
      > span {
        position: relative;
        z-index: 1;
        font-size: 15px;
        line-height: 20px;
        background: linear-gradient(90deg, #f0c2ff 0%, #c619ff 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
      }
    }
    .list {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-start;
      align-items: flex-start;
      width: 320px;
      height: 200px;
      // 15 个格子正好 3 行铺满（5×60 + 4×4），不需要滚动；
      // 用 hidden 避免 overflow 隐式生效后可以左右拖动
      overflow: hidden;
      gap: 10px 4px;
      .item {
        width: 60px;
        height: 60px;
        position: relative;
        .date {
          position: absolute;
          z-index: 5;
          top: 0;
          left: 0;
          width: 12px;
          height: 12px;
          background-repeat: no-repeat;
          background-position: center;
          background-size: 100% 100%;
          &.date-1 {
            background-image: url("@/assets/activity/newYear/date_1.png");
          }
          &.date-2 {
            background-image: url("@/assets/activity/newYear/date_2.png");
          }
          &.date-3 {
            background-image: url("@/assets/activity/newYear/date_3.png");
          }
          &.date-4 {
            background-image: url("@/assets/activity/newYear/date_4.png");
          }
          &.date-5 {
            background-image: url("@/assets/activity/newYear/date_5.png");
          }
          &.date-6 {
            background-image: url("@/assets/activity/newYear/date_6.png");
          }
          &.date-7 {
            background-image: url("@/assets/activity/newYear/date_7.png");
          }
          &.date-8 {
            background-image: url("@/assets/activity/newYear/date_8.png");
          }
          &.date-9 {
            background-image: url("@/assets/activity/newYear/date_9.png");
          }
          &.date-10 {
            background-image: url("@/assets/activity/newYear/date_10.png");
          }
          &.date-11 {
            width: 14px;
            background-image: url("@/assets/activity/newYear/date_11.png");
          }
          &.date-12 {
            width: 16px;
            background-image: url("@/assets/activity/newYear/date_12.png");
          }
          &.date-13 {
            width: 16px;
            background-image: url("@/assets/activity/newYear/date_13.png");
          }
          &.date-14 {
            width: 16px;
            background-image: url("@/assets/activity/newYear/date_14.png");
          }
          &.date-15 {
            width: 16px;
            background-image: url("@/assets/activity/newYear/date_15.png");
          }
        }
        .reward {
          width: auto;
          height: 44px;
          position: absolute;
          z-index: 3;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }
        .is-check {
          width: 10px;
          height: 10px;
          position: absolute;
          z-index: 4;
          top: 3px;
          right: 2px;
          > img {
            width: 10px;
          }
        }
        .re-sign {
          position: absolute;
          z-index: 3;
          bottom: 1px;
          left: 50%;
          transform: translateX(-50%);
          width: 50px;
          font-weight: bold;
          font-size: 10px;
          height: 15px;
          line-height: 15px;
          text-align: center;
          white-space: nowrap;
          display: flex;
          justify-content: center;
          align-items: center;
          background: linear-gradient(90deg, #cb6cff 0%, #1393ba 100%);
          border: 1px solid #ffffff;
          border-radius: 44px;
          > span {
            font-size: 10px;
            line-height: 15px;
            background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
            filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
          }
        }
        .sun {
          width: 50px;
          height: 50px;
          background: url("@/assets/activity/newYear/bg_sun.png") no-repeat center center;
          background-size: 100% 100%;
          position: absolute;
          z-index: 1;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }
      }
      .item0 {
        background: url("@/assets/activity/newYear/bg_sign0.png") no-repeat center center;
        background-size: 100% 100%;
      }
      .item1 {
        background: url("@/assets/activity/newYear/bg_sign1.png") no-repeat center center;
        background-size: 100% 100%;
      }
      .item2 {
        background: url("@/assets/activity/newYear/bg_sign2.png") no-repeat center center;
        background-size: 100% 100%;
      }
      .item3 {
        background: url("@/assets/activity/newYear/bg_sign3.png") no-repeat center center;
        background-size: 100% 100%;
      }
    }
  }
  .pool,
  .rewards,
  .calendar {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
  }
  // 阿拉伯语（ar）：补签规则按钮挂到左侧，底图水平翻转，文字保持正常方向
  &.is-ar {
    .calendar-rule {
      right: auto;
      left: -26px;
      // 超出屏幕的 26px 由右侧换到左侧，内边距改用物理方向，
      // 让文字落在完全可见的区域，不被裁切
      padding: 0 0 5px 26px;
      &::before {
        transform: scaleX(-1);
      }
      > span {
        white-space: nowrap;
      }
    }
  }
  // 按钮点击态：按下缩放提亮，动画结束由 JS 执行动作
  .btn-press {
    animation: btn-press 0.3s ease;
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
