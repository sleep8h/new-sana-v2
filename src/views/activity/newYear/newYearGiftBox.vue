<!-- 新年礼盒 -->
<template>
  <div class="new-year-gift-box" :class="{ 'is-ar': store.language === 'ar' }">
    <div class="lamp">
      <div class="title">
        <span>{{ $t("newYear.lightUpGiftBox") }}</span>
      </div>
      <div class="text">{{ $t("newYear.giftBoxText") }}</div>
      <div
        class="hall-of-fame"
        :class="{ 'hall-of-fame-active': hallPressed }"
        @click="onHallOfFameClick"
      >
        <div class="left">
          <div class="avatar-list">
            <div
              class="avatar"
              v-for="(item, index) in lampFullUsers.length === 0
                ? 3
                : lampFullUsers.slice(0, 3)"
              :key="index"
            >
              <img v-if="item.avatar" :src="item.avatar" alt="" />
            </div>
          </div>
          <div class="desc">
            <span>{{ $t("newYear.hallOfFame") }}</span>
          </div>
        </div>
        <img
          src="@/assets/activity/newYear/light/lamp-right.png"
          alt=""
          class="right-icon"
          :class="{ 'is-ar': store.language === 'ar' }"
        />
      </div>
      <img
        class="light-icon"
        src="@/assets/activity/newYear/light/light.png"
        alt=""
      />
      <div class="my-new-moon">
        <span class="label">{{ $t("newYear.myStarlightLabel") }}</span>
        <span class="value">{{ signModule.moonBalance }}</span>
      </div>
      <div class="level-list">
        <div
          class="level-item"
          :class="`level-item-${index + 1}`"
          v-for="(item, index) in levelList"
          :key="index"
        >
          <div class="lv-label">
            <span>{{ `LV${item.lampLevel}` }}</span>
          </div>
          <div
            class="gift-img"
            :class="{
              'gift-img-active': activeGift === index,
              'gift-img-wiggle': wiggleIndex === index,
            }"
            @click="onGiftClick(index, item)"
          >
            <img :src="item.giftImg" alt="" v-if="item.giftImg" />
          </div>
          <div class="lv-number">
            <span>{{ item.moonNumber }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="task">
      <div class="title">
        <span>{{ $t("newYear.task") }}</span>
      </div>
      <div class="task-list">
        <div class="item" v-for="(item, index) in taskVOList" :key="index">
          <div class="sub-title-number">
            <div class="sub-title">
              {{ `${store.language === "ar" ? item.descAr : item.descEn}` }}
            </div>
            <div class="number">
              <span>({{ item.exp }}</span>
              <img :src="starIcon" alt="" />
              <span>)</span>
            </div>
          </div>
          <div class="task-progress">
            <!-- 右侧分母取 number 字段 -->
            <span>{{ `${item.receivedNumber}/${item.number}` }}</span>
          </div>
        </div>
      </div>
    </div>
    <tipToast
      v-model:isShow="tipShow"
      :content="$t('newYear.hallOfFameTip')"
      @close="tipShow = false"
    />
    <hallOfFame
      v-model:isShow="hallOfFameShow"
      @close="hallOfFameShow = false"
      :list="lampFullUsers"
    />
    <giftReward
      v-model:isShow="giftRewardShow"
      @close="giftRewardShow = false"
      :level="giftRewardLevel"
      :list="giftRewardList"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useI18n } from "vue-i18n";
import { showToast } from "vant";
import "swiper/swiper-bundle.css";
import { get, postFormData } from "@/utils/http.js";
import { useMainStore } from "@/pinia/index.js";
import tipToast from "@/views/activity/newYear/components/tipToast.vue";
import hallOfFame from "@/views/activity/newYear/components/hallOfFame.vue";
import giftReward from "@/views/activity/newYear/components/giftReward.vue";
import box1 from "@/assets/activity/newYear/light/box1.png";
import box2 from "@/assets/activity/newYear/light/box2.png";
import box3 from "@/assets/activity/newYear/light/box3.png";
import box4 from "@/assets/activity/newYear/light/box4.png";
import box5 from "@/assets/activity/newYear/light/box5.png";
import box6 from "@/assets/activity/newYear/light/box6.png";
import box7 from "@/assets/activity/newYear/light/box7.png";
import box8 from "@/assets/activity/newYear/light/box8.png";
// 任务奖励数值后的星光图标
import starIcon from "@/assets/activity/newYear/light/bg_task_icon.png";
// 定义emit
const emit = defineEmits(["timeChange"]);

const { t } = useI18n();
const store = useMainStore();
const signModule = ref({});
// 新年礼盒 8 个等级所需星光数（TODO: 按新年设计稿替换，改这里即可）
const lampList = ref([
  { lampLevel: 8, moonNumber: 800 },
  { lampLevel: 7, moonNumber: 600 },
  { lampLevel: 6, moonNumber: 400 },
  { lampLevel: 5, moonNumber: 300 },
  { lampLevel: 4, moonNumber: 200 },
  { lampLevel: 3, moonNumber: 100 },
  { lampLevel: 2, moonNumber: 50 },
  { lampLevel: 1, moonNumber: 15 },
]);
const taskVOList = ref([]);
const lampGiftList = ref([]);
const curTab = ref(1);
const tipShow = ref(false);
const hallOfFameShow = ref(false);
const lampFullUsers = ref([]);
// 礼盒等级奖励弹窗
const giftRewardShow = ref(false);
const giftRewardLevel = ref(1);
const giftRewardList = ref([]);

// 档位卡片位置改由样式类 .level-item-1 ~ .level-item-8 控制（见 style）
// 卡片宽 137，居中 start = (368 - 137) / 2 = 115.5

// 各档位对应的礼盒图，键为 lampLevel
const boxImages = {
  1: box1,
  2: box2,
  3: box3,
  4: box4,
  5: box5,
  6: box6,
  7: box7,
  8: box8,
};

// 按 LV1 → LV8 展示，礼盒图取对应档位的静态资源
const levelList = computed(() =>
  lampList.value
    .slice()
    .sort((a, b) => a.lampLevel - b.lampLevel)
    .map((item) => ({
      ...item,
      giftImg: boxImages[item.lampLevel],
    })),
);

const hallOfFameFn = () => {
  if (lampFullUsers.value.length === 0) {
    tipShow.value = true;
  } else {
    hallOfFameShow.value = true;
  }
};

// 点击态动效时长，与样式里的 transition 保持一致：动效播完再打开弹窗
const PRESS_MS = 140;
const hallPressed = ref(false);
let hallTimer = null;

// 点名人堂入口：先播点击态 + 箭头引导位移，结束后再打开弹窗 / 提示
const onHallOfFameClick = () => {
  if (hallPressed.value) return;
  hallPressed.value = true;
  clearTimeout(hallTimer);
  hallTimer = setTimeout(() => {
    hallPressed.value = false;
    hallOfFameFn();
  }, PRESS_MS);
};

// 礼盒图点击：按下缩放提亮 + 晃一下
const GIFT_WIGGLE_MS = 900; // 与样式里 gift-wiggle 的动画时长一致
const activeGift = ref(null);
const wiggleIndex = ref(null);
let giftTimer = null;
let wiggleTimer = null;
const onGiftClick = (index, item) => {
  activeGift.value = index;
  clearTimeout(giftTimer);
  giftTimer = setTimeout(() => {
    activeGift.value = null;
    // 点击态播完再打开该等级的奖励弹窗
    giftRewardLevel.value = item.lampLevel;
    giftRewardList.value = getLevelRewards(item);
    giftRewardShow.value = true;
  }, PRESS_MS);

  // 先清空再在下一帧重新赋值，保证连续点同一个礼盒也能重播晃动
  clearTimeout(wiggleTimer);
  wiggleIndex.value = null;
  requestAnimationFrame(() => {
    wiggleIndex.value = index;
  });
  wiggleTimer = setTimeout(() => {
    wiggleIndex.value = null;
  }, GIFT_WIGGLE_MS);
};

// 取该档位对应的奖励：优先按奖励自带的 lampLevel 匹配，否则按等级下标取
const getLevelRewards = (item) => {
  const groups = lampGiftList.value || [];
  const matched = groups.find(
    (group) =>
      Array.isArray(group) &&
      group.length > 0 &&
      group[0].lampLevel === item.lampLevel,
  );
  if (matched) return matched;
  return groups[item.lampLevel - 1] || [];
};

// 获取任务数据
const getTaskList = async () => {
  try {
    const res = await postFormData("/h5doings/activity/ramadan2026/list", {
      uid: store.uid,
      size: 20,
      type: curTab.value,
      ticket: store.ticket,
      language: store.language,
    });
    if (res && res.code === 200) {
      console.log(res, "res");
      signModule.value = res.data.signModule;
      taskVOList.value = res.data.taskVOList;
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  }
};

// 获取新年礼盒奖励列表
const getNewYear2026rankRewards = async () => {
  try {
    const res = await get("/h5doings/activity/ramadan2026/rankRewardsV2", {
      uid: store.uid,
      groupType: 2,
      ticket: store.ticket,
      language: store.language,
    });
    if (res && res.code === 200) {
      console.log(res.data, "res");
      // V2 接口直接返回数组（不再包一层 Map），每个元素是一档奖励
      lampGiftList.value = [...(res.data || [])];
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  }
};

// 获取活动数据
const getActivityNewYear2026List = async () => {
  try {
    const res = await postFormData("/h5doings/activity/ramadan2026/list", {
      uid: store.uid,
      ticket: store.ticket,
      language: store.language,
    });
    if (res && res.code === 200) {
      lampFullUsers.value = res.data.lampFullUsers;
    } else {
      showToast(res.message);
    }
  } catch (error) {
    console.error("Error fetching anchor info:", error);
  }
};

// 光柱总高 670px，按当前星光数占最高档所需星光数的比例填充
const LINE_HEIGHT = 670;

const heightFn = () => {
  const moon = signModule.value.moonBalance || 0;
  const maxLevel = Math.max(...lampList.value.map((item) => item.moonNumber));
  if (!maxLevel) return "0px";
  const ratio = Math.min(moon / maxLevel, 1);
  return ratio * LINE_HEIGHT + "px";
};

onMounted(() => {
  getTaskList();
  getNewYear2026rankRewards();
  getActivityNewYear2026List();
});

onUnmounted(() => {
  clearTimeout(hallTimer);
  clearTimeout(giftTimer);
  clearTimeout(wiggleTimer);
});
</script>

<style lang="scss" scoped>
.new-year-gift-box {
  width: 100%;
  height: 1678px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  text-align: center;
  .lamp {
    width: 368px;
    height: 970px;
    flex-shrink: 0;
    box-sizing: border-box;
    padding-top: 56px;
    background: url("@/assets/activity/newYear/light/bg_giftbox.png") no-repeat
      bottom center;
    background-size: 100% 100%;
    margin-top: 35px;
    margin-bottom: 35px;
    position: relative;
    > .title {
      width: 260px;
      height: 53px;
      position: absolute;
      top: -19px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      justify-content: center;
      align-items: center;
      background: url("@/assets/activity/newYear/sign_reward_title.png")
        no-repeat bottom center;
      background-size: cover;
      > span {
        font-weight: bold;
        font-size: 16px;
        color: #ffe638;
        line-height: 22px;
        text-shadow: 0px 2px 4px rgba(0, 0, 0, 0.24);
        text-align: center;
      }
    }
    .text {
      width: 311px;
      height: 98px;
      box-sizing: border-box;
      margin: 0 auto 18px;
      padding: 15px 27px;
      background: url("@/assets/activity/newYear/light/bg_giftbox_text.png")
        no-repeat center center;
      background-size: 100% 100%;
      font-size: 12px;
      color: #fff099;
      line-height: 18px;
      text-align: center;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    > .light-icon {
      // 星光 icon，压在我的星光值文案上方；绝对定位避免撑高文案块影响档位间距
      position: absolute;
      width: 95px;
      height: 107px;
      top: 438px;
      left: 50%;
      transform: translateX(-50%);
    }
    .my-new-moon {
      position: absolute;
      top: 550px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 3;
      min-width: 73px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      font-weight: bold;
      font-size: 10px;
      line-height: 12px;
      > .label {
        background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
        white-space: nowrap;
      }
      > .value {
        color: #ffffff;
      }
    }
    .level-list {
      position: absolute;
      top: 172px;
      left: 0;
      width: 368px;
      height: 100%;
      .level-item {
        // 档位卡片 bg_giftbox_item.png 为 274×281 的 2 倍图，展示尺寸 137×140
        position: absolute;
        z-index: 2;
        width: 124px;
        height: 127px;
        box-sizing: border-box;
        background: url("@/assets/activity/newYear/light/bg_giftbox_item.png")
          no-repeat center center;
        background-size: 100% 100%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;

        // LV1 居中、LV2~LV7 左右交错、LV8 居中（逻辑属性，RTL 自动镜像）
        &.level-item-1 {
          width: 137px;
          height: 140px;
          top: 8px;
          left: 50%;
          transform: translateX(-50%);
        }
        &.level-item-2 {
          top: 167px;
          left: 21px;
        }
        &.level-item-3 {
          top: 167px;
          right: 21px;
        }
        &.level-item-4 {
          top: 330px;
          left: 21px;
        }
        &.level-item-5 {
          top: 330px;
          right: 21px;
        }
        &.level-item-6 {
          top: 484px;
          left: 21px;
        }
        &.level-item-7 {
          top: 484px;
          right: 21px;
        }
        &.level-item-8 {
          top: 638px;
          left: 50%;
          transform: translateX(-50%);
        }

        > .lv-label {
          width: 86px;
          height: 25px;
          line-height: 25px;
          position: absolute;
          top: -8px;
          left: 50%;
          transform: translateX(-50%);
          box-sizing: border-box;
          border: 2px solid transparent;
          border-radius: 12px;
          background:
            linear-gradient(0deg, #8c3fd9, #8c3fd9) padding-box,
            linear-gradient(90deg, #ffcb65 0%, #ffffff 51.92%, #ffc582 99.99%)
              border-box;
          display: flex;
          justify-content: center;
          align-items: center;
          font-weight: bold;
          font-size: 10px;
          text-align: center;
          > span {
            background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
            filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
          }
        }
        > .gift-img {
          width: 166px;
          height: 93px;
          display: flex;
          justify-content: center;
          align-items: center;
          > img {
            max-width: 100%;
            max-height: 100%;
            width: auto;
            height: auto;
            object-fit: contain;
            transition:
              transform 0.14s ease,
              filter 0.14s ease;
          }
          // 点击态：按下缩放并提亮
          &.gift-img-active > img {
            transform: scale(0.9);
            filter: brightness(1.2);
          }
          // 点击时晃一下
          &.gift-img-wiggle {
            animation: gift-wiggle 0.9s ease-in-out;
          }
        }
        > .lv-number {
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 86px;
          height: 25px;
          line-height: 25px;
          box-sizing: border-box;
          border: 2px solid transparent;
          border-radius: 12px;
          background:
            linear-gradient(0deg, #8c3fd9, #8c3fd9) padding-box,
            linear-gradient(90deg, #ffcb65 0%, #ffffff 51.92%, #ffc582 99.99%)
              border-box;
          display: flex;
          justify-content: center;
          align-items: center;
          font-weight: bold;
          font-size: 10px;
          text-align: center;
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
    .hall-of-fame {
      position: absolute;
      top: 185px;
      inset-inline-end: 10px;
      width: 106px;
      height: 50px;
      // 层级必须高于下面的档位容器 .level-list（后者是绝对定位且 DOM 更靠后，
      // 不设 z-index 会盖住本区域，导致文字和箭头点不到）
      z-index: 3;
      display: flex;
      justify-content: flex-start;
      align-items: flex-start;
      gap: 1px;
      transition:
        transform 0.14s ease,
        filter 0.14s ease;
      // 透明热区：向四周扩展点击范围，不参与布局也不影响视觉
      &::before {
        content: "";
        position: absolute;
        inset-block: -10px -12px;
        inset-inline: 0 -8px;
      }
      // 点击态：按下缩放并提亮，动效播完由 JS 打开弹窗
      &.hall-of-fame-active {
        transform: scale(0.94);
        filter: brightness(1.15);
      }
      .left {
        width: 87px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        .avatar-list {
          width: 100%;
          height: 29px;
          display: flex;
          justify-content: center;
          align-items: center;
          box-sizing: border-box;
          .avatar {
            position: relative;
            width: 29px;
            height: 29px;
            box-sizing: border-box;
            border-radius: 50%;
            overflow: hidden;
            z-index: 2;
            // 渐变描边 + 圆形：border-image 会让 border-radius 失效，
            // 改用透明边框 + 双层背景（内层 padding-box 底色，外层 border-box 渐变）
            border: 1px solid transparent;
            background:
              linear-gradient(#000000, #000000) padding-box,
              linear-gradient(180deg, #eb79ff 0%, #8d4899 100%) border-box;
            display: flex;
            justify-content: center;
            align-items: center;
            > img {
              width: 27px;
              height: 27px;
              border-radius: 50%;
              object-fit: cover;
            }
          }
        }
        > .desc {
          margin-top: 4px;
          min-width: 70px;
          max-width: 87px;
          height: 18px;
          padding: 0 4px;
          box-sizing: border-box;
          font-size: 12px;
          line-height: 14px;
          text-align: center;
          font-style: normal;
          display: flex;
          justify-content: center;
          align-items: center;
          // 紫色底 + 渐变描边 + 圆角：border-image 与 border-radius 互斥，
          // 参考任务奖励胶囊，用透明边框 + 双层背景实现
          border-radius: 12px;
          border: 2px solid transparent;
          background:
            linear-gradient(0deg, #8c3fd9, #8c3fd9) padding-box,
            linear-gradient(90deg, #ffcb65 0%, #ffffff 51.92%, #ffc582 99.99%)
              border-box;
          > span {
            // 文字金色渐变 + 投影
            background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
            filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
          }
        }
      }
      .right-icon {
        width: 16px;
        height: 21px;
        margin-top: 4px;
        // 未点击时常驻轻推，引导点击
        animation: hall-arrow-guide 1.4s ease-in-out infinite;
        // 阿语下箭头朝向需要水平翻转，动画里一并带上翻转
        &.is-ar {
          transform: scaleX(-1);
          animation-name: hall-arrow-guide-ar;
        }
      }
    }
  }

  // 阿语下左右交错的档位对调：LV2↔LV3、LV4↔LV5、LV6↔LV7
  &.is-ar .lamp .level-list .level-item {
    &.level-item-2,
    &.level-item-4,
    &.level-item-6 {
      left: auto;
      right: 21px;
    }
    &.level-item-3,
    &.level-item-5,
    &.level-item-7 {
      right: auto;
      left: 21px;
    }
  }
  .task {
    width: 100%;
    height: 636px;
    box-sizing: border-box;
    padding-top: 65px;
    background: url("@/assets/activity/newYear/light/bg_task.png") no-repeat
      bottom center;
    background-size: 100% 100%;
    position: relative;
    .title {
      top: -24px;
      width: 260px;
      height: 53px;
      position: absolute;
      top: -19px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      justify-content: center;
      align-items: center;
      background: url("@/assets/activity/newYear/sign_reward_title.png")
        no-repeat bottom center;
      background-size: cover;
      > span {
        font-weight: bold;
        font-size: 16px;
        color: #ffe638;
        line-height: 22px;
        text-shadow: 0px 2px 4px rgba(0, 0, 0, 0.24);
        text-align: center;
      }
    }
    .task-list {
      width: 342px;
      height: 540px;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      align-items: center;
      overflow-y: auto;
      margin: 0 auto;
      gap: 9px;
      .item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 342px;
        height: 77px;
        background: url("@/assets/activity/newYear/light/bg_task_item.png")
          no-repeat bottom center;
        background-size: 100% 100%;
        flex-shrink: 0;
        box-sizing: border-box;
        padding-top: 22px;
        padding-bottom: 22px;
        padding-inline-start: 15px;
        padding-inline-end: 25px;
        .sub-title-number {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          .sub-title {
            width: 200px;
            line-height: 17px;
            font-weight: bold;
            font-size: 14px;
            color: #ffffff;
            text-align: start;
          }
          .number {
            display: flex;
            // 与任务文案同宽并左对齐（RTL 下自动镜像到右侧）
            width: 200px;
            justify-content: flex-start;
            align-items: center;
            > span {
              // 宽度随文字收缩，图标紧跟数值，避免固定 23px 留出空档
              font-weight: bold;
              font-size: 14px;
              color: #ffffff;
              line-height: 21px;
              text-align: left;
              font-style: normal;
            }
            > img {
              width: 18px;
              height: 18px;
              margin-inline-start: -2px;
              object-fit: contain;
            }
          }
        }
        .task-progress {
          width: 51px;
          height: 20px;
          box-sizing: border-box;
          font-weight: bold;
          font-size: 14px;
          line-height: 14px;
          text-align: center;
          font-style: normal;
          // flex 居中，避免行高与边框叠加导致文字偏上/偏左
          display: flex;
          justify-content: center;
          align-items: center;
          // 紫色底 + 渐变描边 + 投影 + 12px 圆角
          // border-image 与 border-radius 互斥，改用透明边框 + 双层背景实现渐变描边
          border-radius: 12px;
          border: 2px solid transparent;
          background:
            linear-gradient(0deg, #8c3fd9, #8c3fd9) padding-box,
            linear-gradient(90deg, #ffcb65 0%, #ffffff 51.92%, #ffc582 99.99%)
              border-box;
          > span {
            // 文字金色渐变
            background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
            // 投影给文字（渐变文字用 filter 才能跟随字形）
            filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
          }
        }
      }
    }
  }
}

// 礼盒图晃动：点击时晃一下
@keyframes gift-wiggle {
  0%,
  100% {
    transform: rotate(0deg);
  }
  20% {
    transform: rotate(-6deg);
  }
  40% {
    transform: rotate(6deg);
  }
  60% {
    transform: rotate(-4deg);
  }
  80% {
    transform: rotate(3deg);
  }
}

// 名人堂箭头常驻引导：短暂停顿后轻推两下，提示可点击（LTR 向右）
@keyframes hall-arrow-guide {
  0%,
  55%,
  100% {
    transform: translateX(0);
  }
  65% {
    transform: translateX(4px);
  }
  75% {
    transform: translateX(0);
  }
  85% {
    transform: translateX(4px);
  }
  95% {
    transform: translateX(0);
  }
}

// 阿语下保持箭头水平翻转，位移方向朝左
@keyframes hall-arrow-guide-ar {
  0%,
  55%,
  100% {
    transform: scaleX(-1) translateX(0);
  }
  65% {
    transform: scaleX(-1) translateX(4px);
  }
  75% {
    transform: scaleX(-1) translateX(0);
  }
  85% {
    transform: scaleX(-1) translateX(4px);
  }
  95% {
    transform: scaleX(-1) translateX(0);
  }
}
</style>
