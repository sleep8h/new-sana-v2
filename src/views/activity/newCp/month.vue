<!-- 月榜 tab（按设计稿重构） -->
<template>
  <div class="month">
    <!-- TOP1-3 星空舞台区（金色雕花边框 + 紫色星空） -->
    <div class="stage">
      <!-- 顶部左右入口：左=荣耀殿堂(奖杯)，右=月榜奖励(礼盒) -->
      <div class="stage-entry">
        <div class="entry entry-left" @click="$emit('open-honor')">
          <div class="honour-icon"></div>
        </div>
        <div class="entry entry-right" @click="$emit('open-month-reward')">
          <div class="gift-icon"></div>
          <div class="heart-badge">
            <span class="heart-icon"></span>
            <span class="heart-num">{{ rewardLoveNum || 0 }}</span>
          </div>
        </div>
      </div>

      <!-- 舞台主体（CSS 渐变占位，等切图后换 background-image） -->
      <div class="stage-body">
        <!-- TOP1：居中最高的宝座（右侧） -->
        <div class="podium podium-1" v-if="rankList[0]">
          <div class="podium-tag">TOP1</div>
          <div class="couch">
            <div class="user-pair">
              <div class="user">
                <div class="avatar-wrap">
                  <img :src="rankList[0].avatar" class="avatar" alt="" />
                </div>
                <div class="user-name">
                  {{ rankList[0].username || "Username" }}
                </div>
              </div>
              <div class="user">
                <div class="avatar-wrap">
                  <img :src="rankList[0].reAvatar" class="avatar" alt="" />
                </div>
                <div class="user-name">
                  {{ rankList[0].reUsername || "Username" }}
                </div>
              </div>
            </div>
          </div>
          <div class="podium-love">
            <span class="heart-icon"></span>
            <span class="love-num">{{ rankList[0].loveNum || 0 }}</span>
          </div>
        </div>

        <!-- TOP2：左下方台阶 -->
        <div class="podium podium-2" v-if="rankList[1]">
          <div class="podium-tag">TOP2</div>
          <div class="user-pair small">
            <div class="user">
              <div class="avatar-wrap">
                <img :src="rankList[1].avatar" class="avatar" alt="" />
              </div>
              <div class="user-name">
                {{ rankList[1].username || "Username" }}
              </div>
            </div>
            <div class="user">
              <div class="avatar-wrap">
                <img :src="rankList[1].reAvatar" class="avatar" alt="" />
              </div>
              <div class="user-name">
                {{ rankList[1].reUsername || "Username" }}
              </div>
            </div>
          </div>
          <div class="podium-love">
            <span class="heart-icon"></span>
            <span class="love-num">{{ rankList[1].loveNum || 0 }}</span>
          </div>
        </div>

        <!-- TOP3：右下方台阶 -->
        <div class="podium podium-3" v-if="rankList[2]">
          <div class="podium-tag">TOP3</div>
          <div class="user-pair small">
            <div class="user">
              <div class="avatar-wrap">
                <img :src="rankList[2].avatar" class="avatar" alt="" />
              </div>
              <div class="user-name">
                {{ rankList[2].username || "Username" }}
              </div>
            </div>
            <div class="user">
              <div class="avatar-wrap">
                <img :src="rankList[2].reAvatar" class="avatar" alt="" />
              </div>
              <div class="user-name">
                {{ rankList[2].reUsername || "Username" }}
              </div>
            </div>
          </div>
          <div class="podium-love">
            <span class="heart-icon"></span>
            <span class="love-num">{{ rankList[2].loveNum || 0 }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- TOP4/5/6 横条列表 -->
    <div class="rank-list">
      <div
        class="rank-item"
        v-for="(item, index) in rankList.slice(3, 6)"
        :key="index"
      >
        <div class="user user-left">
          <div class="avatar-wrap">
            <img :src="item.avatar" class="avatar" alt="" />
          </div>
          <div class="user-name">{{ item.username || "Username" }}</div>
        </div>
        <div class="love-block">
          <span class="heart-icon"></span>
          <span class="love-num">{{ item.loveNum || 0 }}</span>
        </div>
        <div class="user user-right">
          <div class="avatar-wrap">
            <img :src="item.reAvatar" class="avatar" alt="" />
          </div>
          <div class="user-name">{{ item.reUsername || "Username" }}</div>
        </div>
        <div class="rank-no">{{ index + 4 }}</div>
      </div>
    </div>

    <!-- 我的排名（紫色高亮） -->
    <div class="rank-item rank-mine" v-if="selfRank.uid">
      <div class="user user-left">
        <div class="avatar-wrap">
          <img :src="selfRank.avatar" class="avatar" alt="" />
        </div>
        <div class="user-name">{{ selfRank.username || "Username" }}</div>
      </div>
      <div class="love-block">
        <span class="heart-icon"></span>
        <span class="love-num">{{ selfRank.loveNum || 0 }}</span>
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

defineEmits(["open-honor", "open-month-reward"]);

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
  width: 100%;
  min-height: 600px;
  padding: 16px;
  box-sizing: border-box;
  background: url("@/assets/activity/newCp/bg3.png") no-repeat top center;
  background-size: 100% auto;

  // ===== TOP1-3 舞台区 =====
  .stage {
    position: relative;
    width: 100%;
    height: 520px;
    border-radius: 12px;
    // 金色雕花边框占位（等切舞台整图后删）
    border: 3px solid #ffd700;
    overflow: hidden;
    margin-bottom: 18px;

    // 顶部左右入口
    .stage-entry {
      position: absolute;
      top: 12px;
      left: 12px;
      right: 12px;
      z-index: 3;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;

      .entry {
        display: flex;
        flex-direction: column;
        align-items: center;

        &.entry-left .honour-icon {
          width: 70px;
          height: 84px;
          background: url("@/assets/activity/newCp/honour.png") center center
            no-repeat;
          background-size: 100% 100%;
        }

        &.entry-right {
          .gift-icon {
            width: 60px;
            height: 60px;
            background: url("@/assets/activity/newCp/giftUnLock.png") center
              center no-repeat;
            background-size: 100% 100%;
          }
          .heart-badge {
            margin-top: 2px;
            display: flex;
            align-items: center;
            gap: 4px;
            height: 22px;
            padding: 0 8px;
            border-radius: 11px;
            background: linear-gradient(180deg, #ffe27a, #ffb300);
            .heart-icon {
              width: 12px;
              height: 11px;
              background: url("@/assets/activity/newCp/loveIcon.png") center
                center no-repeat;
              background-size: 100% 100%;
            }
            .heart-num {
              font-family: Inter, sans-serif;
              font-weight: bold;
              font-size: 13px;
              color: #c70060;
              line-height: 1;
            }
          }
        }
      }
    }

    // 舞台主体（CSS 紫色星空占位）
    .stage-body {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: radial-gradient(
        ellipse at center top,
        #6b21c9 0%,
        #3a0d7a 50%,
        #1a0b3d 100%
      );
    }

    // 领奖台通用
    .podium {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
      z-index: 2;

      .podium-tag {
        font-family: Inter, sans-serif;
        font-weight: 900;
        font-size: 36px;
        color: #ffd700;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 0.6);
        line-height: 1;
      }

      .user-pair {
        display: flex;
        gap: 4px;
        margin-top: 8px;
        .user {
          display: flex;
          flex-direction: column;
          align-items: center;
          .avatar-wrap {
            width: 80px;
            height: 80px;
            background: url("@/assets/activity/newCp/avatarBottom.png") center
              center no-repeat;
            background-size: 100% 100%;
            display: flex;
            justify-content: center;
            align-items: center;
            .avatar {
              width: 72px;
              height: 72px;
              border-radius: 50%;
              object-fit: cover;
            }
          }
          .user-name {
            margin-top: 4px;
            font-family: Inter, sans-serif;
            font-size: 13px;
            font-weight: bold;
            color: #fff;
            max-width: 80px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
        &.small .user .avatar-wrap {
          width: 60px;
          height: 60px;
          .avatar {
            width: 54px;
            height: 54px;
          }
        }
      }

      .podium-love {
        margin-top: 8px;
        display: flex;
        align-items: center;
        gap: 6px;
        height: 32px;
        padding: 0 16px;
        border-radius: 16px;
        background: linear-gradient(180deg, #ffd6e8, #ff9ec7);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
        .heart-icon {
          width: 16px;
          height: 14px;
          background: url("@/assets/activity/newCp/loveIcon.png") center center
            no-repeat;
          background-size: 100% 100%;
        }
        .love-num {
          font-family: Inter, sans-serif;
          font-weight: bold;
          font-size: 18px;
          color: #c70060;
        }
      }

      // TOP1：居中最高
      &.podium-1 {
        top: 120px;
        left: 50%;
        transform: translateX(-50%);
      }
      // TOP2：左下方台阶
      &.podium-2 {
        bottom: 40px;
        left: 20px;
      }
      // TOP3：右下方台阶
      &.podium-3 {
        bottom: 40px;
        right: 20px;
      }
    }
  }

  // ===== TOP4/5/6 横条列表 =====
  .rank-list {
    display: flex;
    flex-direction: column;
    gap: 14px;
    margin-bottom: 18px;

    .rank-item {
      position: relative;
      width: 100%;
      height: 90px;
      background: url("@/assets/activity/newCp/weeklyItem4.png") center center
        no-repeat;
      background-size: 100% 100%;
      display: flex;
      align-items: center;
      padding: 0 20px;
      box-sizing: border-box;

      .user {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 28%;
        .avatar-wrap {
          width: 50px;
          height: 50px;
          background: url("@/assets/activity/newCp/avatarBottom.png") center
            center no-repeat;
          background-size: 100% 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          .avatar {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            object-fit: cover;
          }
        }
        .user-name {
          margin-top: 2px;
          font-family: Inter, sans-serif;
          font-size: 12px;
          font-weight: bold;
          color: #fff;
          max-width: 70px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }

      .love-block {
        flex: 1;
        margin: 0 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        height: 30px;
        border-radius: 6px;
        background: linear-gradient(180deg, #a8004a, #c70060);
        .heart-icon {
          width: 16px;
          height: 14px;
          background: url("@/assets/activity/newCp/loveIcon.png") center center
            no-repeat;
          background-size: 100% 100%;
        }
        .love-num {
          font-family: Inter, sans-serif;
          font-weight: bold;
          font-size: 16px;
          color: #fff;
        }
      }

      // 右侧金色排名数字
      .rank-no {
        position: absolute;
        right: 20px;
        top: 50%;
        transform: translateY(-50%);
        font-family: Inter, sans-serif;
        font-weight: 900;
        font-size: 28px;
        color: #ffd700;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
      }
    }
  }

  // ===== 我的排名（紫色高亮） =====
  .rank-mine {
    position: relative;
    width: 100%;
    height: 90px;
    border-radius: 12px;
    background: linear-gradient(180deg, #9b6bff, #6b21c9);
    border: 2px solid #ffd700;
    display: flex;
    align-items: center;
    padding: 0 20px;
    box-sizing: border-box;

    .user {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 28%;
      .avatar-wrap {
        width: 50px;
        height: 50px;
        background: url("@/assets/activity/newCp/avatarBottom.png") center
          center no-repeat;
        background-size: 100% 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        .avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          object-fit: cover;
        }
      }
      .user-name {
        margin-top: 2px;
        font-family: Inter, sans-serif;
        font-size: 12px;
        font-weight: bold;
        color: #fff;
      }
    }
    .love-block {
      flex: 1;
      margin: 0 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 30px;
      border-radius: 6px;
      background: linear-gradient(180deg, #a8004a, #c70060);
      .heart-icon {
        width: 16px;
        height: 14px;
        background: url("@/assets/activity/newCp/loveIcon.png") center center
          no-repeat;
        background-size: 100% 100%;
      }
      .love-num {
        font-family: Inter, sans-serif;
        font-weight: bold;
        font-size: 16px;
        color: #fff;
      }
    }
    .rank-no {
      position: absolute;
      right: 20px;
      top: 50%;
      transform: translateY(-50%);
      font-family: Inter, sans-serif;
      font-weight: 900;
      font-size: 24px;
      color: #ffd700;
    }
  }

  .no-rank {
    text-align: center;
    color: #fff;
    padding: 40px 0;
  }
}
</style>
