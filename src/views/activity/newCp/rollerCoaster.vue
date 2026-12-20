<!-- 心动过山车 tab -->
<template>
  <div class="roller">
    <!-- 城堡/过山车背景 + 滚动头像 -->
    <div class="castle-wrap">
      <div class="castle-inner">
        <div class="castle-bg"></div>
        <div class="avatar-marquee">
          <div class="marquee-item" v-for="(item, index) in avatarList" :key="index">
            <img :src="item.avatar" alt="" />
            <img :src="item.reAvatar" alt="" />
          </div>
        </div>
      </div>
    </div>

    <!-- 粉色小火车 + 爱心进度条 -->
    <div class="train-wrap">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
        <div class="train" :style="{ left: progressPercent + '%' }">🚂</div>
      </div>
      <div class="milestones">
        <div class="milestone" v-for="(m, i) in milestones" :key="i">
          <div class="milestone-num">{{ m }}</div>
          <div class="milestone-gift">🎁</div>
        </div>
      </div>
    </div>

    <!-- 当前 CP 爱心数 + 选择CP按钮 -->
    <div class="self-bar">
      <div class="self-info">
        <img :src="selfCp.avatar" class="avatar" alt="" />
        <img :src="selfCp.reAvatar" class="avatar" alt="" />
        <div class="love-num">💗 {{ selfCp.loveNum || 0 }}</div>
      </div>
      <div class="choose-btn" @click="onChoose">{{ t("cp.chooseCp") }}</div>
    </div>

    <!-- 奖励按钮（弹奖励弹窗） -->
    <div class="reward-btn" @click="$emit('open-reward')">
      {{ t("cp.reward") }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import { get } from "@/utils/http.js";

const { t } = useI18n();
const store = useMainStore();

const emit = defineEmits(["open-choose", "open-reward"]);

const avatarList = ref([]); // 滚动头像列表
const selfCp = ref({});
const milestones = ref([50000, 70000, 100000]); // 50k/70k/100k 档位

// 进度百分比（按 100k 为满）
const progressPercent = computed(() => {
  const cur = selfCp.value.loveNum || 0;
  return Math.min(100, (cur / 100000) * 100);
});

const onChoose = () => {
  emit("open-choose");
};

// TODO: 替换为真实接口
const fetchData = async () => {
  try {
    const res = await get("/h5doings/activity/newCp/roller", {
      uid: store.uid,
      ticket: store.ticket,
      language: store.language,
    });
    if (res?.code === 200) {
      avatarList.value = res.data.avatarList || [];
      selfCp.value = res.data.selfCp || {};
    }
  } catch (e) {
    console.error("roller error", e);
  }
};

onMounted(fetchData);
</script>

<style lang="scss" scoped>
.roller {
  width: 100%;
  height: 899px;
  background: url("@/assets/activity/newCp/bg1.png") no-repeat top center;
  background-size: 100% auto;

  .castle-wrap {
    position: relative;
    width: 360px; // 708÷2 + 边框宽度（3px×2）
    height: 295px; // 578÷2 + 边框宽度（3px×2）
    margin: 16.5px auto 0;
    border-radius: 10px; // 15px÷2 + padding
    // 渐变边框：外层背景是渐变，通过 padding 露出来
    background: linear-gradient(180deg, #ffcece 0%, #ff6b6b 100%);
    margin-bottom: 16px;
    padding: 4px;

    .castle-inner {
      position: relative;
      // width: 744px;
      // height: 320px;
      width: 686px;
      height: 295px;
      border-radius: 7px; // 15px÷2 - padding
      overflow: hidden;
      background: url("@/assets/images/rollerCoaster/rollerCoaster.png");
      background-size: cover;

      .castle-bg {
        width: 100%;
        height: 100%;
        // background: url("@/assets/images/rollerCoaster/rollerCoaster.png");
        // background-size: cover;
      }
      // 头像行：内容超出可左右滑动
      .avatar-marquee {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 50px;
        display: flex;
        gap: 8px;
        padding: 0 8px;
        overflow-x: auto;
        overflow-y: hidden;
        -webkit-overflow-scrolling: touch;
        .marquee-item {
          display: flex;
          flex-shrink: 0;
          .avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            border: 2px solid #ff69b4;
          }
        }
      }
    }
  }

  .train-wrap {
    width: 100%;
    padding: 0 16px;
    box-sizing: border-box;
    margin-bottom: 16px;
    .progress-bar {
      position: relative;
      width: 100%;
      height: 20px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 10px;
      .progress-fill {
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        background: linear-gradient(90deg, #ff69b4, #ff1493);
        border-radius: 10px;
      }
      .train {
        position: absolute;
        top: -15px;
        font-size: 24px;
        transform: translateX(-50%);
      }
    }
    .milestones {
      display: flex;
      justify-content: space-between;
      margin-top: 8px;
      .milestone {
        text-align: center;
        .milestone-num {
          color: #ffd700;
          font-size: 12px;
          font-weight: bold;
        }
        .milestone-gift {
          font-size: 20px;
        }
      }
    }
  }

  .self-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    margin-bottom: 12px;
    .self-info {
      display: flex;
      align-items: center;
      .avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 2px solid #ff69b4;
        margin-right: 4px;
      }
      .love-num {
        color: #ff69b4;
        font-weight: bold;
        margin-left: 8px;
      }
    }
    .choose-btn {
      padding: 6px 16px;
      background: linear-gradient(180deg, #ff69b4, #ff1493);
      border-radius: 16px;
      color: #fff;
      font-size: 14px;
    }
  }

  .reward-btn {
    width: 100%;
    height: 40px;
    line-height: 40px;
    text-align: center;
    background: linear-gradient(180deg, #ffd700, #ffaa00);
    border-radius: 20px;
    color: #fff;
    font-weight: bold;
    font-size: 16px;
  }
}
</style>
