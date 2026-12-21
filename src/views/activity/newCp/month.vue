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
          <div class="user-name-left">{{ rankList[0].username || "Username" }}</div>
          <img class="avatar-wrap-right" :src="rankList[0].reAvatar" alt="" />
          <div class="user-name-right">{{ rankList[0].reUsername || "Username" }}</div>
        </div>
        <div class="podium-love">
          <span class="love-num">{{ rankList[0].loveNum || 0 }}</span>
        </div>
      </div>

      <!-- TOP2：左下方台阶 -->
      <div class="podium-2" v-if="rankList[1]">
        <div class="user-pair">
          <img class="avatar-wrap-left" :src="rankList[1].avatar" alt="" />
          <div class="user-name-left">{{ rankList[1].username || "Username" }}</div>
          <img class="avatar-wrap-right" :src="rankList[1].reAvatar" alt="" />
          <div class="user-name-right">{{ rankList[1].reUsername || "Username" }}</div>
        </div>
        <div class="podium-love">
          <span class="love-num">{{ rankList[1].loveNum || 0 }}</span>
        </div>
      </div>

      <!-- TOP3：右下方台阶 -->
      <div class="podium-3" v-if="rankList[2]">
        <div class="user-pair">
          <img class="avatar-wrap-left" :src="rankList[2].avatar" alt="" />
          <div class="user-name-left">{{ rankList[2].username || "Username" }}</div>
          <img class="avatar-wrap-right" :src="rankList[2].reAvatar" alt="" />
          <div class="user-name-right">{{ rankList[2].reUsername || "Username" }}</div>
        </div>
        <div class="podium-love">
          <span class="love-num">{{ rankList[2].loveNum || 0 }}</span>
        </div>
      </div>
    </div>

    <!-- TOP4 起的横条列表（内部滚动） -->
    <div class="rank-scroll">
      <div class="rank-list">
        <div class="rank-item" v-for="(item, index) in rankList.slice(3)" :key="index">
          <!-- 左侧浅粉爱心值胶囊 -->
          <div class="love-pill">
            <span class="pill-heart"></span>
            <span class="pill-num">{{ formatLove(item.loveNum) }}</span>
          </div>
          <!-- 左头像 + 用户名 -->
          <div class="user user-left">
            <div class="avatar-wrap">
              <img :src="item.avatar" class="avatar" alt="" />
            </div>
            <div class="user-name">{{ item.username || "Username" }}</div>
          </div>
          <!-- 中间宝石爱心 -->
          <span class="pair-heart"></span>
          <!-- 右头像 + 用户名 -->
          <div class="user user-right">
            <div class="avatar-wrap">
              <img :src="item.reAvatar" class="avatar" alt="" />
            </div>
            <div class="user-name">{{ item.reUsername || "Username" }}</div>
          </div>
          <!-- 右侧排名数字 -->
          <div class="rank-no">{{ index + 4 }}</div>
        </div>
      </div>
    </div>

    <!-- 我的排名（紫色高亮） -->
    <div class="rank-mine" v-if="selfRank.uid">
      <div class="user user-left">
        <div class="avatar-wrap">
          <img :src="selfRank.avatar" class="avatar" alt="" />
        </div>
        <div class="user-name">{{ selfRank.username || "Username" }}</div>
      </div>
      <!-- 中间爱心数字徽章 -->
      <div class="self-badge">
        <span class="badge-heart"></span>
        <span class="badge-num">{{ formatLove(selfRank.loveNum) }}</span>
      </div>
      <div class="user user-right">
        <div class="avatar-wrap">
          <img :src="selfRank.reAvatar" class="avatar" alt="" />
        </div>
        <div class="user-name">{{ selfRank.reUsername || "Username" }}</div>
      </div>
      <div class="rank-no">{{ selfRank.index || "99+" }}</div>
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

// 爱心值缩写展示：≥1000 显示为 k（如 128640 → 128k）
const formatLove = (num) => {
  const n = Number(num) || 0;
  return n >= 1000 ? `${Math.floor(n / 1000)}k` : `${n}`;
};

// ===== 月榜模拟数据（接入接口后改为 false） =====
const useMock = true;
const MOCK_BASE_LIST = [
  {
    uid: 2001,
    nick: "Luna",
    reNick: "Kai",
    avatar: "https://i.pravatar.cc/150?img=5",
    reAvatar: "https://i.pravatar.cc/150?img=12",
    integral: 9999000,
  },
  {
    uid: 2002,
    nick: "Mia",
    reNick: "Leo",
    avatar: "https://i.pravatar.cc/150?img=9",
    reAvatar: "https://i.pravatar.cc/150?img=15",
    integral: 8799000,
  },
  {
    uid: 2003,
    nick: "Aria",
    reNick: "Noah",
    avatar: "https://i.pravatar.cc/150?img=20",
    reAvatar: "https://i.pravatar.cc/150?img=33",
    integral: 7599000,
  },
  {
    uid: 2004,
    nick: "Zoe",
    reNick: "Ethan",
    avatar: "https://i.pravatar.cc/150?img=25",
    reAvatar: "https://i.pravatar.cc/150?img=51",
    integral: 6399000,
  },
  {
    uid: 2005,
    nick: "Ivy",
    reNick: "Ryan",
    avatar: "https://i.pravatar.cc/150?img=44",
    reAvatar: "https://i.pravatar.cc/150?img=68",
    integral: 5199000,
  },
  {
    uid: 2006,
    nick: "Nora",
    reNick: "Owen",
    avatar: "https://i.pravatar.cc/150?img=47",
    reAvatar: "https://i.pravatar.cc/150?img=60",
    integral: 3999000,
  },
].map(mapItem);

// 第 7 名之后的补充模拟数据（共 54 条，用于验证列表滚动）
const MOCK_MORE_LIST = Array.from({ length: 54 }, (_, i) => {
  const rank = i + 7;
  return {
    uid: 2000 + rank,
    username: `User${rank}A`,
    reUsername: `User${rank}B`,
    avatar: `https://i.pravatar.cc/150?img=${(i % 60) + 1}`,
    reAvatar: `https://i.pravatar.cc/150?img=${((i + 25) % 60) + 1}`,
    loveNum: Math.max(120000, 3500000 - i * 62000),
  };
});

const MOCK_RANK_LIST = [...MOCK_BASE_LIST, ...MOCK_MORE_LIST];

const MOCK_SELF_RANK = mapItem({
  uid: 9001,
  index: "99+",
  nick: "Me",
  reNick: "MyLove",
  avatar: "https://i.pravatar.cc/150?img=30",
  reAvatar: "https://i.pravatar.cc/150?img=31",
  integral: 111111000,
});

// GET /rank?type=2 月榜
const fetchRank = async () => {
  if (useMock) {
    rankList.value = MOCK_RANK_LIST;
    selfRank.value = MOCK_SELF_RANK;
    rewardLoveNum.value = selfRank.value.loveNum ?? 0;
    return;
  }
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
  padding-bottom: 8px;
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
    background: url("@/assets/activity/newCp/reward.png") no-repeat center center;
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
    background: url("@/assets/activity/newCp/honour.png") no-repeat center center;
    background-size: 100% 100%;
    cursor: pointer;
  }
  // ===== TOP1-3 舞台区 =====
  .stage {
    position: relative;
    width: 100%;
    height: 672px;
    margin-bottom: 18px;
    background: url("@/assets/activity/newCp/monthTopBg.png") no-repeat top center;
    background-size: 100% 100%;
    // 领奖台通用（TOP1/2/3 共用）
    .podium-1,
    .podium-2,
    .podium-3 {
      position: absolute;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;

      // 双人头像框：框图作为覆盖层，层级 头像1 < 头像框2 < 名称3
      .user-pair {
        position: relative;
        width: 178px;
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
        }

        .avatar-wrap-left,
        .avatar-wrap-right {
          position: absolute;
          z-index: 1;
          top: 43%;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          object-fit: cover;
          transform: translate(-50%, -50%);
        }
        .avatar-wrap-left {
          left: 27%;
        }
        .avatar-wrap-right {
          left: 73%;
        }

        .user-name-left,
        .user-name-right {
          position: absolute;
          z-index: 3;
          top: 82%;
          width: 75px;
          height: 25px;
          padding: 0 6px;
          box-sizing: border-box;
          transform: translate(-50%, -50%);
          background: url("@/assets/activity/newCp/monthTopName.png") center center no-repeat;
          background-size: 100% 100%;
          font-family: Inter, sans-serif;
          font-size: 12px;
          font-weight: bold;
          line-height: 25px;
          color: #fff;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .user-name-left {
          left: 27%;
        }
        .user-name-right {
          left: 73%;
        }
      }

      // 爱心值胶囊：monthTopCpNumber 自带左侧爱心，数字右移避让
      .podium-love {
        margin-top: 6px;
        width: 134px;
        height: 30px;
        padding-left: 22px;
        box-sizing: border-box;
        background: url("@/assets/activity/newCp/monthTopCpNumber.png") center center no-repeat;
        background-size: 100% 100%;
        display: flex;
        align-items: center;
        justify-content: center;

        .love-num {
          font-family: Inter, sans-serif;
          font-weight: bold;
          font-size: 16px;
          color: #fff;
        }
      }
    }

    // TOP1：居中最高（粉框）
    .podium-1 {
      top: 90px;
      left: 50%;
      transform: translateX(-50%);
      .user-pair::after {
        background-image: url("@/assets/activity/newCp/monthTop1.png");
      }
    }
    // TOP2：左下（粉框）
    .podium-2 {
      bottom: 60px;
      left: 12px;
      .user-pair::after {
        background-image: url("@/assets/activity/newCp/monthTop2.png");
      }
    }
    // TOP3：右下（紫框，尺寸略大）
    .podium-3 {
      bottom: 60px;
      right: 12px;
      .user-pair {
        width: 187px;
        height: 117px;
      }
      .user-pair::after {
        background-image: url("@/assets/activity/newCp/monthTop3.png");
      }
    }
  }

  // 可滚动榜单区域（高度为 3 行，其余名次滚动查看）
  .rank-scroll {
    width: 100%;
    height: 299px;
    margin-bottom: 8px;
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
  }

  // ===== TOP4 起的横条列表 =====
  .rank-list {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;

    .rank-item {
      position: relative;
      width: 100%;
      max-width: 365px;
      height: 93px;
      background: url("@/assets/activity/newCp/weeklyItem4.png") center center no-repeat;
      background-size: 100% 100%;

      // 左侧浅粉爱心值胶囊
      .love-pill {
        position: absolute;
        z-index: 3;
        left: 24px;
        top: 28px;
        display: flex;
        align-items: center;
        height: 20px;
        padding: 0 8px 0 22px;
        box-sizing: border-box;
        border-radius: 10px;
        background: linear-gradient(180deg, #ffe6fa 0%, #ffc3e9 100%);
        box-shadow:
          0 1px 2px rgba(180, 0, 90, 0.25),
          inset 0 1px 1px rgba(255, 255, 255, 0.85);

        .pill-heart {
          position: absolute;
          left: -5px;
          top: 50%;
          transform: translateY(-50%);
          width: 26px;
          height: 22px;
          background: url("@/assets/activity/newCp/loveIcon1.png") center center no-repeat;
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

      // 头像 + 用户名
      .user {
        position: absolute;
        z-index: 2;
        top: 13px;
        width: 70px;
        height: 76px;
        .avatar-wrap {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 62px;
          height: 62px;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.55);
          box-sizing: border-box;
          overflow: hidden;
          background: #6c5c78;
          .avatar {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
          }
        }
        .user-name {
          position: absolute;
          top: 64px;
          left: 50%;
          transform: translateX(-50%);
          width: 84px;
          text-align: center;
          font-family: Inter, sans-serif;
          font-size: 14px;
          font-weight: bold;
          line-height: 16px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          background: linear-gradient(89.97deg, #ffd663 2.43%, #fffba2 50.3%, #ffc01e 98.17%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }
      .user-left {
        left: 93px;
      }
      .user-right {
        left: 183px;
      }

      // 中间宝石爱心
      .pair-heart {
        position: absolute;
        z-index: 3;
        left: 155px;
        top: 33px;
        width: 32px;
        height: 27px;
        background: url("@/assets/activity/newCp/loveIcon1.png") center center no-repeat;
        background-size: 100% 100%;
      }

      // 右侧排名数字（浅金渐变）
      .rank-no {
        position: absolute;
        z-index: 2;
        right: 22px;
        top: 50%;
        transform: translateY(-50%);
        font-family: Inter, sans-serif;
        font-weight: 900;
        font-size: 42px;
        line-height: 1;
        background: linear-gradient(180deg, #fff6df 0%, #f0d0a0 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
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

    .user {
      position: absolute;
      z-index: 2;
      top: 15px;
      width: 90px;
      height: 90px;
      .avatar-wrap {
        position: absolute;
        top: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 82px;
        height: 82px;
        border-radius: 50%;
        border: 2px solid #ff9ad6;
        box-sizing: border-box;
        overflow: hidden;
        background: #6c5c78;
        .avatar {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
      }
      .user-name {
        position: absolute;
        top: 66px;
        left: 50%;
        transform: translateX(-50%);
        width: 96px;
        text-align: center;
        font-family: Inter, sans-serif;
        font-size: 14px;
        font-weight: bold;
        line-height: 16px;
        color: #f6efe2;
        text-shadow: 0 1px 2px rgba(60, 0, 120, 0.45);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
    .user-left {
      left: 43px;
    }
    .user-right {
      left: 225px;
    }

    // 中间爱心数字徽章
    .self-badge {
      position: absolute;
      z-index: 3;
      left: 126px;
      top: 30px;
      width: 110px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding-left: 28px;
      box-sizing: border-box;
      background: url("@/assets/activity/newCp/weekNumberBg.png") center center no-repeat;
      background-size: 100% 100%;
      .badge-heart {
        position: absolute;
        left: -8px;
        top: 50%;
        transform: translateY(-50%);
        width: 38px;
        height: 32px;
        background: url("@/assets/activity/newCp/loveIcon1.png") center center no-repeat;
        background-size: 100% 100%;
      }
      .badge-num {
        font-family: Inter, sans-serif;
        font-weight: bold;
        font-size: 18px;
        line-height: 1;
        color: #fdeab0;
        white-space: nowrap;
      }
    }

    // 右侧排名数字（窄体效果，接近设计稿的紧凑数字）
    .rank-no {
      position: absolute;
      z-index: 2;
      right: 8px;
      top: 50%;
      transform: translateY(-50%) scaleX(0.76);
      transform-origin: right center;
      font-family: Inter, sans-serif;
      font-weight: 900;
      font-size: 40px;
      line-height: 1;
      letter-spacing: -1px;
      background: linear-gradient(180deg, #fff8ec 0%, #f3d3a0 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
    }
  }

  .no-rank {
    text-align: center;
    color: #fff;
    padding: 40px 0;
  }
}
</style>
