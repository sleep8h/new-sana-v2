<!-- 月榜 tab（按设计稿重构） -->
<template>
  <div class="month">
    <!-- 月榜奖励 -->
    <div class="reward-icon" @click="emit('open-month-reward')"></div>
    <!-- 荣耀殿堂 -->
    <div class="honour-icon" @click="emit('open-honor')"></div>
    <!-- TOP1-3 星空舞台区（金色雕花边框 + 紫色星空） -->
    <div class="stage">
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
        <div
          class="rank-item"
          v-for="(item, index) in rankList.slice(3)"
          :key="index"
        >
          <div class="rank-no">{{ index + 4 }}</div>
          <!-- 左头像 + 用户名 -->
          <div class="user">
            <div class="avatar-wrap">
              <img :src="item.avatar" class="avatar" alt="" />
            </div>
            <div class="user-name">{{ item.username || "Username" }}</div>
          </div>
          <!-- 中间宝石爱心 -->
          <span class="pair-heart"></span>
          <!-- 右头像 + 用户名 -->
          <div class="user">
            <div class="avatar-wrap">
              <img :src="item.reAvatar" class="avatar" alt="" />
            </div>
            <div class="user-name">{{ item.reUsername || "Username" }}</div>
          </div>
          <div class="love-pill">
            <span class="pill-num">{{ formatNum(item.loveNum) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 我的排名（紫色高亮） -->
    <div class="rank-mine" v-if="selfRank.uid">
      <div class="rank-no">{{ selfRank.index || "99+" }}</div>
      <div class="user">
        <div class="avatar-wrap">
          <img :src="selfRank.avatar" class="avatar" alt="" />
        </div>
        <div class="user-name">{{ selfRank.username || "Username" }}</div>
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
        <div class="user-name">{{ selfRank.reUsername || "Username" }}</div>
      </div>
    </div>
    <div class="no-rank" v-else>
      {{ t("cp.noCp") }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import * as api from "./api.js";
import { formatNum } from "./utils.js";

const emit = defineEmits(["open-honor", "open-month-reward"]);

const { t } = useI18n();
const store = useMainStore();

const rankList = ref([]);
const selfRank = ref({});
// 入口徽章爱心数（取当前用户最高排名 CP 的爱心值）
const rewardLoveNum = ref(0);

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
      rankList.value = (data.cpList || []).map(mapItem);
      selfRank.value = data.cpSelf ? mapItem(data.cpSelf) : {};
      rewardLoveNum.value = selfRank.value.loveNum ?? 0;
    } else {
      console.error("monthRank error:", res?.message);
    }
  } catch (e) {
    console.error("monthRank error", e);
  }
};

onMounted(fetchRank);
</script>

<style lang="scss" scoped>
.month {
  position: relative;
  width: 100%;
  min-height: 1061px;
  box-sizing: border-box;
  background: url("@/assets/activity/newCp/bg3.png") no-repeat top center;
  background-size: 100% 100%;
  .reward-icon {
    position: absolute;
    z-index: 2;
    top: 39px;
    left: 5px;
    width: 58px;
    height: 66px;
    background: url("@/assets/activity/newCp/reward.png") no-repeat center
      center;
    background-size: 100% 100%;
    cursor: pointer;
  }
  .honour-icon {
    position: absolute;
    z-index: 2;
    top: 19px;
    right: 6px;
    width: 62px;
    height: 88px;
    background: url("@/assets/activity/newCp/honour.png") no-repeat center
      center;
    background-size: 100% 100%;
    cursor: pointer;
  }
  // ===== TOP1-3 舞台区 =====
  .stage {
    position: relative;
    width: 100%;
    height: 672px;
    background: url("@/assets/activity/newCp/monthTopBg.png") no-repeat top
      center;
    background-size: 100% 100%;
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
          top: 26px;
          width: 83px;
          height: 82px;
          border-radius: 50%;
          object-fit: cover;
        }
        .avatar-wrap-left {
          left: 19px;
        }
        .avatar-wrap-right {
          right: 16px;
        }

        .user-name-left,
        .user-name-right {
          position: absolute;
          z-index: 3;
          top: 125px;
          width: 75px;
          height: 25px;
          background: url("@/assets/activity/newCp/monthTopName.png") center
            center no-repeat;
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
        background: url("@/assets/activity/newCp/monthTopCpNumber.png") center
          center no-repeat;
        background-size: 100% 100%;
        display: flex;
        align-items: center;
        justify-content: center;

        .love-num {
          font-family: Inter, sans-serif;
          font-weight: bold;
          font-size: 22px;
          background: linear-gradient(
            180deg,
            #ff007b 0%,
            #e3006d 27.94%,
            #e3006d 27.94%,
            #99004a 100%
          );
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
          top: 21px;
          width: 67px;
          height: 67px;
          border-radius: 50%;
          object-fit: cover;
        }
        .avatar-wrap-left {
          left: 16px;
        }
        .avatar-wrap-right {
          right: 14px;
        }

        .user-name-left,
        .user-name-right {
          position: absolute;
          z-index: 3;
          top: 100px;
          width: 75px;
          height: 25px;
          background: url("@/assets/activity/newCp/monthTopName.png") center
            center no-repeat;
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
        background: url("@/assets/activity/newCp/monthTopCpNumber.png") center
          center no-repeat;
        background-size: 100% 100%;
        display: flex;
        align-items: center;
        justify-content: center;

        .love-num {
          font-family: Inter, sans-serif;
          font-weight: bold;
          font-size: 22px;
          background: linear-gradient(
            180deg,
            #ff007b 0%,
            #e3006d 27.94%,
            #e3006d 27.94%,
            #99004a 100%
          );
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
          width: 68px;
          height: 68px;
          border-radius: 50%;
          object-fit: cover;
        }
        .avatar-wrap-left {
          left: 17px;
        }
        .avatar-wrap-right {
          right: 17px;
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
          background: url("@/assets/activity/newCp/monthTopName.png") center
            center no-repeat;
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
        background: url("@/assets/activity/newCp/monthTopCpNumber.png") center
          center no-repeat;
        background-size: 100% 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        .love-num {
          font-family: Inter, sans-serif;
          font-weight: bold;
          font-size: 22px;
          background: linear-gradient(
            180deg,
            #ff007b 0%,
            #e3006d 27.94%,
            #e3006d 27.94%,
            #99004a 100%
          );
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

    .rank-item {
      position: relative;
      width: 100%;
      max-width: 365px;
      height: 93px;
      background: url("@/assets/activity/newCp/weeklyItem4.png") center center
        no-repeat;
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
          margin-top: -6px;
          width: 60px;
          text-align: center;
          font-family: Inter, sans-serif;
          font-size: 12px;
          font-weight: bold;
          line-height: 15px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          background: linear-gradient(
            89.97deg,
            #ffd663 2.43%,
            #fffba2 50.3%,
            #ffc01e 98.17%
          );
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }

      // 中间宝石爱心
      .pair-heart {
        width: 27px;
        height: 23px;
        background: url("@/assets/activity/newCp/loveIcon1.png") center center
          no-repeat;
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
        padding: 0 13px;
        box-sizing: border-box;
        border-radius: 10px;
        background: url("@/assets/activity/newCp/monthItemNumber.png") center
          center no-repeat;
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
          background: url("@/assets/activity/newCp/monthItemIcon.png") center
            center no-repeat;
          background-size: 100% 100%;
        }
        .pill-num {
          font-family: Inter, sans-serif;
          font-weight: 800;
          font-size: 11px;
          line-height: 1;
          color: #e6008f;
          white-space: nowrap;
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
    background: url("@/assets/activity/newCp/weekSelf.png") center center
      no-repeat;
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
        line-height: 18px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        background: linear-gradient(
          89.97deg,
          #ffd663 2.43%,
          #fffba2 50.3%,
          #ffc01e 98.17%
        );
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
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
      background: url("@/assets/activity/newCp/monthSelfCenter.png") center
        center no-repeat;
      background-size: 100% 100%;
      gap: 4px;
      .badge-heart {
        width: 32px;
        height: 27px;
        background: url("@/assets/activity/newCp/monthItemIcon.png") center
          center no-repeat;
        background-size: 100% 100%;
      }
      .badge-num {
        font-family: Inter, sans-serif;
        font-weight: bold;
        font-size: 20px;
        line-height: 20px;
        white-space: nowrap;
        background: linear-gradient(
          90deg,
          #dd9b6c 0%,
          #fffcac 46.63%,
          #e69e71 100%
        );
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
      }
    }
  }

  .no-rank {
    text-align: center;
    color: #fff;
    padding: 40px 0;
  }
}
</style>
