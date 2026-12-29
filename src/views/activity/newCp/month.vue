<!-- 月榜 tab（按设计稿重构） -->
<template>
  <div class="month" :class="{ 'no-self': !selfRank.uid, 'is-ar': store.language === 'ar' }">
    <!-- 月榜奖励 -->
    <div class="reward-icon" @click="emit('open-month-reward')">
      <span class="entry-text" ref="rewardTextRef"><span>{{ t("cp.reward") }}</span></span>
    </div>
    <!-- 荣耀殿堂 -->
    <div class="honour-icon" @click="emit('open-honor')">
      <span class="entry-text" ref="honourTextRef"><span>{{ t("cp.honorHall") }}</span></span>
    </div>
    <!-- TOP1-3 星空舞台区（金色雕花边框 + 紫色星空） -->
    <div class="stage">
      <!-- 加载骨架：三个台阶 -->
      <template v-if="loading">
        <div class="sk-podium podium-1">
          <span class="sk-round"></span>
          <span class="sk-round"></span>
        </div>
        <div class="sk-podium podium-2">
          <span class="sk-round"></span>
          <span class="sk-round"></span>
        </div>
        <div class="sk-podium podium-3">
          <span class="sk-round"></span>
          <span class="sk-round"></span>
        </div>
      </template>
      <!-- TOP1：居中最高的宝座（右侧） -->
      <div class="podium-1" v-if="rankList[0]">
        <div class="user-pair">
          <img class="avatar-wrap-left" :src="rankList[0].avatar" alt="" />
          <div class="user-name-left">
            <span>{{ rankList[0].username || "Username" }}</span>
          </div>
          <img class="avatar-wrap-right" :src="rankList[0].reAvatar" alt="" />
          <div class="user-name-right">
            <span>{{ rankList[0].reUsername || "Username" }}</span>
          </div>
        </div>
        <div class="podium-love">
          <span class="love-num">{{ formatNum(rankList[0].loveNum) }}</span>
        </div>
      </div>

      <!-- TOP2：左下方台阶 -->
      <div class="podium-2" v-if="rankList[1]">
        <div class="user-pair">
          <img class="avatar-wrap-left" :src="rankList[1].avatar" alt="" />
          <div class="user-name-left">
            <span>{{ rankList[1].username || "Username" }}</span>
          </div>
          <img class="avatar-wrap-right" :src="rankList[1].reAvatar" alt="" />
          <div class="user-name-right">
            <span>{{ rankList[1].reUsername || "Username" }}</span>
          </div>
        </div>
        <div class="podium-love">
          <span class="love-num">{{ formatNum(rankList[1].loveNum) }}</span>
        </div>
      </div>

      <!-- TOP3：右下方台阶 -->
      <div class="podium-3" v-if="rankList[2]">
        <div class="user-pair">
          <img class="avatar-wrap-left" :src="rankList[2].avatar" alt="" />
          <div class="user-name-left">
            <span>{{ rankList[2].username || "Username" }}</span>
          </div>
          <img class="avatar-wrap-right" :src="rankList[2].reAvatar" alt="" />
          <div class="user-name-right">
            <span>{{ rankList[2].reUsername || "Username" }}</span>
          </div>
        </div>
        <div class="podium-love">
          <span class="love-num">{{ formatNum(rankList[2].loveNum) }}</span>
        </div>
      </div>
    </div>

    <!-- TOP4 起的横条列表（内部滚动） -->
    <div class="rank-scroll">
      <div class="rank-list">
        <!-- 加载骨架 -->
        <template v-if="loading">
          <div class="sk-item" v-for="n in 5" :key="'sk' + n">
            <div class="sk-no"></div>
            <div class="sk-user">
              <div class="sk-avatar"></div>
              <div class="sk-line"></div>
            </div>
            <div class="sk-heart"></div>
            <div class="sk-user">
              <div class="sk-avatar"></div>
              <div class="sk-line"></div>
            </div>
            <div class="sk-pill"></div>
          </div>
        </template>
        <template v-else>
          <div class="rank-item" v-for="(item, index) in rankList.slice(3)" :key="index">
            <div class="rank-no">{{ index + 4 }}</div>
            <!-- 左头像 + 用户名 -->
            <div class="user">
              <div class="avatar-wrap">
                <img :src="item.avatar" class="avatar" alt="" />
              </div>
              <div class="user-name">
                <span>{{ item.username || "Username" }}</span>
              </div>
            </div>
            <!-- 中间宝石爱心 -->
            <span class="pair-heart"></span>
            <!-- 右头像 + 用户名 -->
            <div class="user">
              <div class="avatar-wrap">
                <img :src="item.reAvatar" class="avatar" alt="" />
              </div>
              <div class="user-name">
                <span>{{ item.reUsername || "Username" }}</span>
              </div>
            </div>
            <div class="love-pill">
              <span class="pill-num">{{ formatNum(item.loveNum) }}</span>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- 我的排名（紫色高亮） -->
    <div class="rank-mine" v-if="selfRank.uid">
      <div class="rank-no">{{ selfRank.index || "99+" }}</div>
      <div class="user">
        <div class="avatar-wrap">
          <img :src="selfRank.avatar" class="avatar" alt="" />
        </div>
        <div class="user-name">
          <span>{{ selfRank.username || "Username" }}</span>
        </div>
      </div>
      <!-- 中间爱心数字徽章 -->
      <div class="self-badge">
        <span class="badge-heart"></span>
        <span class="badge-num">{{ formatNum(selfRank.loveNum) }}</span>
      </div>
      <div class="user">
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

const { t } = useI18n();
const emit = defineEmits(["open-honor", "open-month-reward"]);

const store = useMainStore();

const rankList = ref([]);
const selfRank = ref({});
// 首屏加载状态（用于骨架屏）
const loading = ref(true);
// 入口徽章爱心数（取当前用户最高排名 CP 的爱心值）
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

// 字段映射：ActivityCpLeaderboardVO → 模板扁平字段
const mapItem = (item) => ({
  ...item,
  username: item.nick,
  reUsername: item.reNick,
  loveNum: item.integral ?? 0,
});

// GET /rank?type=2 月榜
const fetchRank = async () => {
  try {
    const res = await api.rank(store, 2);
    if (res?.code === 200) {
      const data = res.data || {};
      // 月榜只展示前 50 名
      rankList.value = (data.cpList || []).slice(0, 50).map(mapItem);
      selfRank.value = data.cpSelf ? mapItem(data.cpSelf) : {};
      rewardLoveNum.value = selfRank.value.loveNum ?? 0;
    } else {
      console.error("monthRank error:", res?.message);
    }
  } catch (e) {
    console.error("monthRank error", e);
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
.month {
  position: relative;
  width: 100%;
  min-height: 1061px;
  box-sizing: border-box;

  // 骨架屏微光动画
  @keyframes sk-shimmer {
    100% {
      transform: translateX(100%);
    }
  }

  background: url("@/assets/activity/newCp/bg3.png") no-repeat top center;
  background-size: 100% 100%;
  .reward-icon {
    position: absolute;
    z-index: 5;
    top: 39px;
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
    top: 19px;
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
  // ===== TOP1-3 舞台区 =====
  .stage {
    position: relative;
    width: 100%;
    height: 672px;
    background: url("@/assets/activity/newCp/monthTopBg.png") no-repeat top center;
    background-size: 100% 100%;

    // 骨架屏台阶（复用 podium 的绝对定位，尺寸与双人框一致）
    .sk-podium {
      position: absolute;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: center;
      gap: 18px;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.08);
      overflow: hidden;

      &::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transform: translateX(-100%);
        animation: sk-shimmer 1.4s infinite;
      }

      .sk-round {
        width: 66px;
        height: 66px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.16);
      }

      &.podium-1,
      &.podium-2,
      &.podium-3 {
        flex-direction: row;
        align-items: center;
      }
      &.podium-1 {
        width: 217px;
        height: 129px;
        .sk-round {
          width: 80px;
          height: 80px;
        }
      }
      &.podium-2 {
        width: 177px;
        height: 110px;
      }
      &.podium-3 {
        width: 187px;
        height: 117px;
      }
    }

    // TOP1：居中最高（粉框）
    .podium-1 {
      position: absolute;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      top: 103px;
      right: -5px;

      // 双人头像框：框图作为覆盖层，层级 头像1 < 头像框2 < 名称3
      .user-pair {
        position: relative;
        width: 217px;
        height: 129px;

        // 头像框整图：盖在头像之上、名称之下，中间透明区透出头像
        &::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 2;
          background-repeat: no-repeat;
          background-position: center;
          background-size: 100% 100%;
          pointer-events: none;
          background-image: url("@/assets/activity/newCp/monthTop1.png");
        }

        .avatar-wrap-left,
        .avatar-wrap-right {
          position: absolute;
          z-index: 1;
          top: 25px;
          width: 82px;
          height: 82px;
          border-radius: 50%;
          object-fit: cover;
        }
        .avatar-wrap-left {
          left: 20px;
        }
        .avatar-wrap-right {
          right: 18px;
        }

        .user-name-left,
        .user-name-right {
          position: absolute;
          z-index: 3;
          top: 125px;
          width: 75px;
          // 省略号由外层绘制，取渐变主色，避免与内层渐变文字不同色
          color: #e4be6e;
          height: 25px;
          background: url("@/assets/activity/newCp/monthTopName.png") center center no-repeat;
          background-size: 100% 100%;
          font-family: Inter, sans-serif;
          font-size: 11px;
          font-weight: bold;
          line-height: 25px;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          > span {
            background: linear-gradient(180deg, #e4be6e 19.05%, #ecb25f 85.71%);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
          }
        }
        .user-name-left {
          left: 23px;
        }
        .user-name-right {
          right: 23px;
        }
      }

      // 爱心值胶囊：monthTopCpNumber 自带左侧爱心，数字右移避让
      .podium-love {
        margin-top: 50px;
        width: 134px;
        height: 30px;
        padding-left: 32px;
        box-sizing: border-box;
        background: url("@/assets/activity/newCp/monthTopCpNumber.png") center center no-repeat;
        background-size: 100% 100%;
        display: flex;
        align-items: center;
        justify-content: center;

        .love-num {
          font-family: Inter, sans-serif;
          font-weight: bold;
          font-size: 22px;
          background: linear-gradient(180deg, #ff007b 0%, #e3006d 27.94%, #e3006d 27.94%, #99004a 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }
    }

    // TOP2：左下（粉框）
    .podium-2 {
      position: absolute;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      top: 318px;
      left: 12px;

      // 双人头像框：框图作为覆盖层，层级 头像1 < 头像框2 < 名称3
      .user-pair {
        position: relative;
        width: 177px;
        height: 110px;

        // 头像框整图：盖在头像之上、名称之下，中间透明区透出头像
        &::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 2;
          background-repeat: no-repeat;
          background-position: center;
          background-size: 100% 100%;
          pointer-events: none;
          background-image: url("@/assets/activity/newCp/monthTop2.png");
        }

        .avatar-wrap-left,
        .avatar-wrap-right {
          position: absolute;
          z-index: 1;
          top: 22px;
          width: 67px;
          height: 67px;
          border-radius: 50%;
          object-fit: cover;
        }
        .avatar-wrap-left {
          left: 17px;
        }
        .avatar-wrap-right {
          right: 15px;
        }

        .user-name-left,
        .user-name-right {
          position: absolute;
          z-index: 3;
          top: 100px;
          width: 75px;
          height: 25px;
          // 省略号由外层绘制，取渐变主色，避免与内层渐变文字不同色
          color: #e4be6e;
          background: url("@/assets/activity/newCp/monthTopName.png") center center no-repeat;
          background-size: 100% 100%;
          font-family: Inter, sans-serif;
          font-size: 11px;
          font-weight: bold;
          line-height: 25px;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          > span {
            background: linear-gradient(180deg, #e4be6e 19.05%, #ecb25f 85.71%);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
          }
        }
        .user-name-left {
          left: 10px;
        }
        .user-name-right {
          right: 10px;
        }
      }

      // 爱心值胶囊：monthTopCpNumber 自带左侧爱心，数字右移避让
      .podium-love {
        margin-top: 15px;
        width: 134px;
        height: 30px;
        padding-left: 32px;
        box-sizing: border-box;
        background: url("@/assets/activity/newCp/monthTopCpNumber.png") center center no-repeat;
        background-size: 100% 100%;
        display: flex;
        align-items: center;
        justify-content: center;

        .love-num {
          font-family: Inter, sans-serif;
          font-weight: bold;
          font-size: 22px;
          background: linear-gradient(180deg, #ff007b 0%, #e3006d 27.94%, #e3006d 27.94%, #99004a 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }
    }

    // TOP3：右下（紫框，尺寸略大）
    .podium-3 {
      position: absolute;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      top: 390px;
      right: 14px;

      // 双人头像框：框图作为覆盖层，层级 头像1 < 头像框2 < 名称3
      .user-pair {
        position: relative;
        width: 187px;
        height: 117px;

        // 头像框整图：盖在头像之上、名称之下，中间透明区透出头像
        &::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 2;
          background-repeat: no-repeat;
          background-position: center;
          background-size: 100% 100%;
          pointer-events: none;
          background-image: url("@/assets/activity/newCp/monthTop3.png");
        }

        .avatar-wrap-left,
        .avatar-wrap-right {
          position: absolute;
          z-index: 1;
          top: 22px;
          width: 66px;
          height: 66px;
          border-radius: 50%;
          object-fit: cover;
        }
        .avatar-wrap-left {
          left: 18px;
        }
        .avatar-wrap-right {
          right: 19px;
        }

        .user-name-left,
        .user-name-right {
          position: absolute;
          z-index: 3;
          top: 100px;
          width: 75px;
          height: 25px;
          padding: 0 6px;
          box-sizing: border-box;
          // 省略号由外层绘制，取渐变主色，避免与内层渐变文字不同色
          color: #e4be6e;
          background: url("@/assets/activity/newCp/monthTopName.png") center center no-repeat;
          background-size: 100% 100%;
          font-family: Inter, sans-serif;
          font-size: 11px;
          font-weight: bold;
          line-height: 25px;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          > span {
            background: linear-gradient(180deg, #e4be6e 19.05%, #ecb25f 85.71%);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
          }
        }
        .user-name-left {
          left: 13px;
        }
        .user-name-right {
          right: 14px;
        }
      }

      // 爱心值胶囊：monthTopCpNumber 自带左侧爱心，数字右移避让
      .podium-love {
        margin-top: 15px;
        width: 134px;
        height: 30px;
        padding-left: 32px;
        box-sizing: border-box;
        background: url("@/assets/activity/newCp/monthTopCpNumber.png") center center no-repeat;
        background-size: 100% 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        .love-num {
          font-family: Inter, sans-serif;
          font-weight: bold;
          font-size: 22px;
          background: linear-gradient(180deg, #ff007b 0%, #e3006d 27.94%, #e3006d 27.94%, #99004a 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }
    }
  }

  // 可滚动榜单区域（高度为 3 行，其余名次滚动查看）
  .rank-scroll {
    width: 100%;
    height: 290px;
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
  }

  // ===== TOP4 起的横条列表 =====
  .rank-list {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;

    // 骨架屏行（与 rank-item 结构对应）
    .sk-item {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      max-width: 365px;
      height: 93px;
      padding: 0 10px;
      box-sizing: border-box;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.08);
      overflow: hidden;

      &::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transform: translateX(-100%);
        animation: sk-shimmer 1.4s infinite;
      }

      .sk-no {
        flex-shrink: 0;
        width: 40px;
        height: 30px;
        margin: 0 9px;
        border-radius: 8px;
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
      .sk-heart {
        flex-shrink: 0;
        width: 24px;
        height: 24px;
        margin: 0 8px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.16);
      }
      .sk-pill {
        flex-shrink: 0;
        width: 70px;
        height: 28px;
        margin-left: auto;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.16);
      }
    }

    .rank-item {
      position: relative;
      width: 100%;
      max-width: 365px;
      height: 93px;
      background: url("@/assets/activity/newCp/weeklyItem4.png") center center no-repeat;
      background-size: 100% 100%;
      display: flex;
      justify-content: flex-start;
      align-items: center;
      // 右侧排名数字（浅金渐变）
      .rank-no {
        width: 58px;
        font-family: Inter, sans-serif;
        font-weight: bold;
        font-size: 33px;
        line-height: 65px;
        background: linear-gradient(
          90.99deg,
          #fcdeae 8.22%,
          #fff3db 26.02%,
          #e5c28a 47.62%,
          #9d7449 69.41%,
          #daae79 95.87%
        );
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        text-align: start;
        margin-inline-start: 26px;
        margin-inline-end: 30px;
      }

      // 头像 + 用户名
      .user {
        width: 60px;
        height: 68px;
        .avatar-wrap {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          overflow: hidden;
          background: linear-gradient(36.61deg, #cb6777 4.75%, #ffbed8 95.25%);
          display: flex;
          justify-content: center;
          align-items: center;
          .avatar {
            width: 54px;
            height: 54px;
            object-fit: cover;
            border-radius: 50%;
            display: block;
          }
        }
        .user-name {
          margin-top: 2px;
          // 与头像同宽，靠 text-align 居中；不用 left:50% + translateX，RTL 下静态起点在右侧会偏位
          width: 100%;
          text-align: center;
          font-family: Inter, sans-serif;
          font-size: 12px;
          font-weight: bold;
          // 省略号由外层绘制，取渐变主色，避免与内层渐变文字不同色
          color: #ffd663;
          line-height: 15px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          > span {
            background: linear-gradient(89.97deg, #ffd663 2.43%, #fffba2 50.3%, #ffc01e 98.17%);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
          }
        }
      }

      // 中间宝石爱心
      .pair-heart {
        width: 27px;
        height: 23px;
        background: url("@/assets/activity/newCp/loveIcon1.png") center center no-repeat;
        background-size: 100% 100%;
        margin-top: -9px;
      }
      // 左侧浅粉爱心值胶囊
      .love-pill {
        position: relative;
        width: 61px;
        height: 16px;
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 0 15px;
        box-sizing: border-box;
        border-radius: 10px;
        background: url("@/assets/activity/newCp/monthItemNumber.png") center center no-repeat;
        background-size: 100% 100%;
        margin-inline-start: 20px;
        &::after {
          position: absolute;
          z-index: 1;
          content: "";
          left: -5px;
          top: 0;
          width: 18px;
          height: 16px;
          background: url("@/assets/activity/newCp/monthItemIcon.png") center center no-repeat;
          background-size: 100% 100%;
        }
        .pill-num {
          font-family: Inter, sans-serif;
          font-weight: bold;
          font-size: 11px;
          line-height: 1;
          color: #e6008f;
          white-space: nowrap;
          text-align: start;
        }
      }
    }
  }

  // ===== 我的排名（紫色高亮） =====
  .rank-mine {
    position: relative;
    width: 100%;
    height: 113px;
    margin: 0 auto;
    background: url("@/assets/activity/newCp/weekSelf.png") center center no-repeat;
    background-size: 100% 100%;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    // 右侧排名数字（窄体效果，接近设计稿的紧凑数字）
    .rank-no {
      width: 60px;
      text-align: center;
      font-family: Inter, sans-serif;
      font-weight: bold;
      font-size: 33px;
      line-height: 40px;
      background: linear-gradient(180deg, #fff8ec 0%, #f3d3a0 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-inline-start: 12px;
      margin-inline-end: 15px;
    }
    .user {
      position: relative;
      z-index: 1;
      width: 70px;
      height: 85px;
      .avatar-wrap {
        width: 70px;
        height: 70px;
        border-radius: 50%;
        box-sizing: border-box;
        overflow: hidden;
        background: linear-gradient(36.61deg, #cb6777 4.75%, #ffbed8 95.25%);
        display: flex;
        justify-content: center;
        align-items: center;
        .avatar {
          width: 66px;
          height: 66px;
          border-radius: 50%;
          object-fit: cover;
          display: block;
        }
      }
      .user-name {
        margin-top: -3px;
        width: 70px;
        text-align: center;
        font-family: Inter, sans-serif;
        font-size: 12px;
        font-weight: bold;
        // 省略号由外层绘制，取渐变主色，避免与内层渐变文字不同色
        color: #ffd663;
        line-height: 18px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        > span {
          background: linear-gradient(89.97deg, #ffd663 2.43%, #fffba2 50.3%, #ffc01e 98.17%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }
    }

    // 中间爱心数字徽章
    .self-badge {
      width: 160px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      margin-inline-start: -16px;
      margin-inline-end: -20px;
      background: url("@/assets/activity/newCp/monthSelfCenter.png") center center no-repeat;
      background-size: 100% 100%;
      gap: 4px;
      direction: ltr;
      .badge-heart {
        width: 32px;
        height: 27px;
        background: url("@/assets/activity/newCp/monthItemIcon.png") center center no-repeat;
        background-size: 100% 100%;
      }
      .badge-num {
        font-family: Inter, sans-serif;
        font-weight: bold;
        font-size: 20px;
        line-height: 20px;
        white-space: nowrap;
        background: linear-gradient(90deg, #dd9b6c 0%, #fffcac 46.63%, #e69e71 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
      }
    }
  }

  // 无 cpSelf：self 模块为空，把它的高度让给榜单列表
  &.no-self .rank-scroll {
    height: 403px; // 290（列表）+ 113（self）
  }

  // ===== 阿拉伯语（RTL）适配 =====
  &.is-ar {
    // 列表行 / 我的排名行保持 RTL 排版（序号靠右、爱心值胶囊靠左），
    // 但每对 CP 内部让「自己」在左：把 CP 的 order 排到自己前面（RTL 下先排的在右）
    .rank-item,
    .rank-mine {
      > .user:nth-child(2) {
        order: 3;
      }
      > .user:nth-child(4) {
        order: 1;
      }
    }
    .rank-item {
      > .rank-no {
        order: 0;
      }
      > .pair-heart {
        order: 2;
      }
      > .love-pill {
        order: 4;
      }
      // 胶囊上的小爱心装饰随 RTL 移到右侧
      .love-pill::after {
        left: auto;
        right: -5px;
      }
    }
    .rank-mine {
      > .rank-no {
        order: 0;
      }
      > .self-badge {
        order: 2;
      }
    }
    .reward-icon {
      left: auto;
      right: 5px;
    }
    .honour-icon {
      right: auto;
      left: 6px;
    }
  }
}
</style>
