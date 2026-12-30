<script setup lang="ts">
import { ElButton, ElInput, ElMessage } from "element-plus";
import { reactive, ref, useTemplateRef } from "vue";
import { useRouter } from "vue-router";
import Captcha from "@/components/login/captcha.vue";
import { startSession } from "@/session";
import { login } from "@/api";
import logo from "@/assets/imgs/logo.svg";

const title = import.meta.env.PUBLIC_TITLE;
const year = new Date().getFullYear();
const router = useRouter();
const form = reactive({ username: "", password: "", captcha: "" });
const submitting = ref(false);
const code = ref("");
const captchaInput = useTemplateRef("captchaInput");
const demoUsers = [
  { name: "超级管理员", username: "admin" },
  { name: "普通管理员", username: "common" },
  { name: "普通用户", username: "user" },
];

function fillDemoUser(username: string) {
  form.username = username;
  form.password = "123456";
  captchaInput.value?.focus();
}

function changeCaptcha(value: string) {
  if (code.value) captchaInput.value?.focus();
  code.value = value;
  form.captcha = "";
}

function validationMessage() {
  if (!form.username) return "请输入账号";
  if (!form.password) return "请输入密码";
  if (!form.captcha) return "请输入验证码";
  if (form.captcha !== code.value) return "验证码错误";
}

async function submit() {
  if (submitting.value) return;
  const message = validationMessage();
  if (message) return ElMessage.error(message);
  submitting.value = true;
  try {
    const res = await login({
      username: form.username,
      password: form.password,
    }).catch(() => null);
    if (!res) return;
    if (res.code !== 200 || !res.data)
      return ElMessage.error(res.msg || "登录失败");
    startSession(res.data);
    await router.push("/");
    ElMessage.success("登录成功");
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <main class="login">
    <div class="login-panel">
      <section class="access">
        <div class="identity">
          <img :src="logo" alt="" width="30" height="30" />{{ title }}
        </div>
        <h1>账号登录</h1>
        <form class="login-form" @submit.prevent="submit">
          <label for="login-username">账号</label>
          <el-input
            id="login-username"
            v-model="form.username"
            name="username"
            autocomplete="username"
            placeholder="请输入账号"
            clearable
          />
          <label for="login-password">密码</label>
          <el-input
            id="login-password"
            v-model="form.password"
            name="password"
            type="password"
            autocomplete="current-password"
            placeholder="请输入密码"
            show-password
          />
          <label for="login-captcha">验证码</label>
          <div class="captcha">
            <el-input
              id="login-captcha"
              ref="captchaInput"
              v-model="form.captcha"
              name="captcha"
              inputmode="numeric"
              maxlength="4"
              autocomplete="off"
              placeholder="请输入图中数字"
            />
            <Captcha @change="changeCaptcha" />
          </div>
          <el-button
            class="submit"
            type="primary"
            native-type="submit"
            :loading="submitting"
            >登录</el-button
          >
          <div class="demo" role="group">
            <span>演示账号</span>
            <button
              v-for="user in demoUsers"
              :key="user.username"
              type="button"
              :title="'填充 ' + user.username"
              @click="fillDemoUser(user.username)"
            >
              {{ user.name }}
            </button>
          </div>
        </form>
      </section>
    </div>
    <footer>© {{ year }} {{ title }} <span>京ICP备2025125905号</span></footer>
  </main>
</template>

<style scoped>
.login {
  display: grid;
  grid-template-rows: 1fr auto;
  justify-items: center;
  gap: var(--space-5);
  min-height: 100dvh;
  padding: clamp(24px, 6vh, 64px) 16px var(--space-5);
  color: var(--text);
  background:
    radial-gradient(ellipse at 50% 30%, var(--surface), transparent 65%),
    var(--background);
}
.login-panel {
  align-self: center;
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
  width: min(100%, 1024px);
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  box-shadow: 0 14px 50px -24px #23345233;
}
.login-panel::before {
  content: "";
  background: #dce8f3 url("@/assets/imgs/login-workspace.jpg") 12% center /
    cover no-repeat;
}
.access {
  padding: clamp(32px, 4.5vw, 64px);
}
.identity {
  overflow-wrap: anywhere;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 17px;
  font-weight: 600;
}
h1 {
  margin: var(--space-6) 0 var(--space-5);
  font-size: 26px;
  font-weight: 650;
  line-height: 1.25;
}
.login-form {
  display: grid;
}
label {
  margin-bottom: var(--space-2);
  font-size: var(--font-size-sm);
  font-weight: 550;
}
label:not(:first-of-type) {
  margin-top: var(--space-4);
}
.login-form :deep(.el-input__wrapper) {
  height: 42px;
  border-radius: var(--radius-md);
}
.captcha {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: var(--space-2);
}
.submit.el-button {
  height: 42px;
  margin-top: var(--space-5);
  border-radius: var(--radius-md);
  font-weight: 600;
}
.demo {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  margin-top: var(--space-5);
  padding-top: var(--space-4);
  border-top: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: var(--font-size-xs);
}
.demo span {
  margin-right: auto;
}
.demo button {
  padding: 4px 2px;
  background: transparent;
  border: 0;
  color: var(--primary-text);
  font: inherit;
  cursor: pointer;
}
.demo button:hover {
  text-decoration: underline;
}
footer {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 4px 12px;
  color: var(--text-secondary);
  font-size: var(--font-size-xs);
}
@media (max-width: 740px) {
  .login-panel {
    grid-template-columns: minmax(0, 1fr);
    max-width: 424px;
  }
  .login-panel::before {
    display: none;
  }
  .access {
    padding: clamp(22px, 6vw, 36px);
  }
}
</style>
