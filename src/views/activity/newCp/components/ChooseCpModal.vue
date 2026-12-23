<!-- 选择 CP 弹窗（设计稿：choose User 列表） -->
<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <div class="choose-modal">
      <!-- 标题：choose User -->
      <div class="title">{{ t("cp.chooseUser") }}</div>

      <!-- CP 列表：双头像重叠 + 心 + 两行昵称 + choose 按钮 -->
      <div class="cp-list">
        <!-- 骨架屏：数据未返回前按真实行结构占位 -->
        <template v-if="loading">
          <div class="cp-item cp-skeleton" v-for="n in 4" :key="'sk' + n">
            <div class="avatars">
              <div class="sk-block sk-avatar sk-avatar-left"></div>
              <div class="sk-block sk-avatar sk-avatar-right"></div>
            </div>
            <div class="names">
              <div class="sk-block sk-name"></div>
              <div class="sk-block sk-name"></div>
            </div>
            <div class="sk-block sk-btn"></div>
          </div>
        </template>

        <template v-else>
          <div
            class="cp-item"
            :class="{ 'cp-item-selected': item.selected }"
            v-for="(item, index) in cpList"
            :key="index"
          >
            <div class="avatars">
              <!-- 左：我（取 /rank 的 cpSelf 头像，缺失时用默认头像占位） -->
              <div class="avatar avatar-left">
                <img v-if="selfInfo.avatar" :src="selfInfo.avatar" alt="" />
              </div>
              <!-- 右：CP 真实头像，缺失时回退默认头像 -->
              <div class="avatar avatar-right">
                <img :src="item.avatar" alt="" />
              </div>
              <span class="heart"></span>
            </div>

            <div class="names">
              <div class="name">{{ selfInfo.nick || t("cp.me") }}</div>
              <div class="name">{{ item.nick || "Username" }}</div>
            </div>

            <div class="choose-btn" @click="onChoose(item)">
              <span>{{ item.selected ? t("cp.selected") : t("cp.choose") }}</span>
            </div>
          </div>

          <div class="cp-empty" v-if="cpList.length === 0">
            {{ t("cp.noCp") }}
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import { showToast } from "vant";
import "vant/es/toast/style";
import * as api from "../api.js";
import chooseCpUser from "@/assets/activity/newCp/chooseCpUser.png";

const emit = defineEmits(["close", "selected"]);
const { t } = useI18n();
const store = useMainStore();

// 父组件透传的 CP 列表（/page 返回的 cpList，ActivityCp2026CpVO: uid/nick/avatar/intimacy/loveValue/selected）
defineProps({
  cpList: {
    type: Array,
    default: () => [],
  },
  // 我自己的信息（取 /rank 的 cpSelf：nick/avatar）
  selfInfo: {
    type: Object,
    default: () => ({}),
  },
  // 列表加载中：显示骨架屏
  loading: {
    type: Boolean,
    default: false,
  },
});

const selecting = ref(false);

// 选择 CP（POST /select）
const onChoose = async (item) => {
  if (selecting.value) return;
  selecting.value = true;
  try {
    const res = await api.select(store, item.uid);
    if (res?.code === 200) {
      showToast(t("cp.selected"));
      emit("selected", item);
    } else {
      showToast(res?.message || t("cp.selectFail"));
    }
  } catch (e) {
    console.error("select error", e);
  } finally {
    selecting.value = false;
  }
};
</script>

<style lang="scss" scoped>
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;

  .choose-modal {
    width: 365px;
    height: 469px;
    padding: 19px 9px;
    box-sizing: border-box;
    -webkit-overflow-scrolling: touch;
    background: url("@/assets/activity/newCp/chooseCpBg.png") center center
      no-repeat;
    background-size: 100% 100%;

    // 标题
    .title {
      height: 30px;
      line-height: 30px;
      margin-bottom: 18px;
      text-align: center;
      font-family: Inter, sans-serif;
      font-size: 22px;
      font-weight: bold;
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

    .cp-list {
      width: 100%;
      height: 383px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 2px 0;
      position: relative;
      .cp-item {
        display: flex;
        align-items: center;

        // 双头像重叠 + 心
        .avatars {
          position: relative;
          flex: none;
          width: 168px;
          height: 86px;

          .avatar {
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            width: 86px;
            height: 86px;
            border-radius: 50%;
            object-fit: cover;
            background: url("@/assets/activity/newCp/chooseCpUser.png") center
              center no-repeat;
            background-size: 100% 100%;
            display: flex;
            justify-content: center;
            align-items: center;
            > img {
              width: 82px;
              height: 82px;
              border-radius: 50%;
            }
          }
          .avatar-left {
            left: 0;
            z-index: 1;
          }
          .avatar-right {
            right: 0;
            z-index: 2;
          }

          // 中间心形：chooseCpIcon 切图，压在两个头像交界处
          .heart {
            position: absolute;
            left: 50%;
            top: 50%;
            z-index: 3;
            width: 27px;
            height: 23px;
            transform: translate(-50%, -50%);
            background: url("@/assets/activity/newCp/chooseCpIcon.png") center
              center no-repeat;
            background-size: 100% 100%;
          }
        }

        // 两行昵称
        .names {
          width: 75px;
          margin: 0 5px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          gap: 8px;
          .name {
            width: 100%;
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

        // choose 按钮：chooseCpBtn 切图
        .choose-btn {
          width: 96px;
          height: 26px;
          line-height: 26px;
          text-align: center;
          background: url("@/assets/activity/newCp/chooseCpBtn.png") center
            center no-repeat;
          background-size: 100% 100%;
          font-family: Inter, sans-serif;
          font-size: 16px;
          font-weight: bold;
          > span {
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
            text-shadow: 0px 2px 2px 0px #00000040;
          }
        }

        // 已选中：按钮置灰不可重复点
        &.cp-item-selected .choose-btn {
          filter: grayscale(0.35);
          opacity: 0.75;
          cursor: default;
        }
      }

      .cp-empty {
        position: absolute;
        top: 150px;
        left: 0;
        right: 0;
        height: 30px;
        line-height: 30px;
        text-align: center;
        font-size: 13px;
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

      // 骨架屏：与 cp-item 结构一致（双头像 + 两行昵称 + choose 按钮）
      .cp-skeleton {
        .sk-block {
          background: linear-gradient(90deg, #edd3e1 25%, #fbeaf2 37%, #edd3e1 63%);
          background-size: 400% 100%;
          animation: skShimmer 1.4s ease infinite;
        }

        .avatars {
          .sk-avatar {
            position: absolute;
            top: 50%;
            width: 86px;
            height: 86px;
            border-radius: 50%;
            transform: translateY(-50%);
          }
          .sk-avatar-left {
            left: 0;
          }
          .sk-avatar-right {
            right: 0;
          }
        }

        .names {
          .sk-name {
            width: 64px;
            height: 15px;
            border-radius: 6px;
          }
        }

        .sk-btn {
          width: 96px;
          height: 26px;
          border-radius: 13px;
        }
      }
    }
  }
}

@keyframes skShimmer {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}
</style>
